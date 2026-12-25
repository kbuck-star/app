-- Family wall, step 2. Safe to run more than once. It does not touch any family records.
begin;

-- a new kind of account, for the shared iPad only
alter table public.household_members drop constraint if exists household_members_role_check;
alter table public.household_members add constraint household_members_role_check check (role in ('owner','member','kid','family'));

create or replace function public.hq_is_family(hid uuid) returns boolean
 language sql stable security definer set search_path to 'public'
as $$ select exists (select 1 from household_members where household_id = hid and user_id = auth.uid() and role = 'family') $$;

-- the trimmed copy the iPad reads. settings holds the place for the weather.
create table if not exists public.family_views (
 household_id uuid primary key references public.households(id) on delete cascade,
 data jsonb not null default '{}'::jsonb,
 settings jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now(),
 updated_by uuid default auth.uid());

-- what is tapped on the iPad, until HQ picks it up
create table if not exists public.family_events (
 id uuid primary key,
 household_id uuid not null references public.households(id) on delete cascade,
 kind text not null check (kind in ('chore_done','chore_undo','shop_add','shop_tick','shop_clear','meal_set')),
 payload jsonb not null default '{}'::jsonb check (length(payload::text) <= 8000),
 created_at timestamptz not null default now(),
 created_by uuid not null default auth.uid(),
 processed_at timestamptz,
 processed_by uuid);
create index if not exists family_events_waiting on public.family_events (household_id, created_at) where processed_at is null;

alter table public.family_views enable row level security;
alter table public.family_events enable row level security;
revoke all on public.family_views, public.family_events from anon;
grant select, insert, update on public.family_views, public.family_events to authenticated;

drop policy if exists "family view: grown-ups or the iPad read" on public.family_views;
create policy "family view: grown-ups or the iPad read" on public.family_views for select to authenticated using (hq_is_adult(household_id) or hq_is_family(household_id));
drop policy if exists "family view: grown-ups add" on public.family_views;
create policy "family view: grown-ups add" on public.family_views for insert to authenticated with check (hq_is_adult(household_id));
drop policy if exists "family view: grown-ups change" on public.family_views;
create policy "family view: grown-ups change" on public.family_views for update to authenticated using (hq_is_adult(household_id)) with check (hq_is_adult(household_id));

drop policy if exists "family taps: grown-ups or the iPad read" on public.family_events;
create policy "family taps: grown-ups or the iPad read" on public.family_events for select to authenticated using (hq_is_adult(household_id) or hq_is_family(household_id));
drop policy if exists "family taps: the iPad adds" on public.family_events;
create policy "family taps: the iPad adds" on public.family_events for insert to authenticated with check (hq_is_family(household_id) and created_by = auth.uid() and processed_at is null);
drop policy if exists "family taps: grown-ups mark done" on public.family_events;
create policy "family taps: grown-ups mark done" on public.family_events for update to authenticated using (hq_is_adult(household_id)) with check (hq_is_adult(household_id));

-- bobblehead pictures: private, read by the household's grown-ups and iPad, changed by the owner
insert into storage.buckets (id, name, public) values ('family','family',false) on conflict (id) do nothing;
drop policy if exists "family pictures: read" on storage.objects;
create policy "family pictures: read" on storage.objects for select to authenticated using (bucket_id = 'family' and (hq_is_adult(((storage.foldername(name))[1])::uuid) or hq_is_family(((storage.foldername(name))[1])::uuid)));
drop policy if exists "family pictures: owner adds" on storage.objects;
create policy "family pictures: owner adds" on storage.objects for insert to authenticated with check (bucket_id = 'family' and hq_is_owner(((storage.foldername(name))[1])::uuid));
drop policy if exists "family pictures: owner replaces" on storage.objects;
create policy "family pictures: owner replaces" on storage.objects for update to authenticated using (bucket_id = 'family' and hq_is_owner(((storage.foldername(name))[1])::uuid));

-- keep the iPad account out of things meant for "anyone in the household"
drop policy if exists "camos family reads app" on storage.objects;
create policy "camos family reads app" on storage.objects for select to authenticated using (bucket_id = 'camos' and hq_is_member(((storage.foldername(name))[1])::uuid) and not hq_is_family(((storage.foldername(name))[1])::uuid));
drop policy if exists "hq kids read kids app" on storage.objects;
create policy "hq kids read kids app" on storage.objects for select to authenticated using (bucket_id = 'hq' and storage.filename(name) = 'hq-kid.html' and hq_is_member(((storage.foldername(name))[1])::uuid) and not hq_is_family(((storage.foldername(name))[1])::uuid));

-- only real grown-ups can set a child's password. Before, any account that wasn't a child's could.
create or replace function public.hq_set_kid_password(p_user uuid, p_password text) returns text
 language plpgsql security definer set search_path to 'public','extensions','pg_temp'
as $function$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Sign in first'; end if;
  if p_password is null or length(p_password) < 6 then raise exception 'Use at least 6 characters'; end if;
  if not exists (
    select 1 from household_members g
    join household_members k on k.household_id = g.household_id
    where g.user_id = me and g.role in ('owner','member')
      and k.user_id = p_user and k.role = 'kid'
  ) then raise exception 'Only a grown-up in this family can set a child''s password'; end if;
  update auth.users
     set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')),
         updated_at = now()
   where id = p_user;
  return 'ok';
end $function$;

commit;
