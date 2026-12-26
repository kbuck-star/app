-- Private journey app: one list of the things you did, seen only by you. Safe to run more than once.
-- It does not touch any family, HQ or money records.
begin;
create table if not exists public.me_log (
 id uuid primary key,
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 kind text not null check (kind in ('start','steps','walk','run','page','read','book','save','open','see','undo')),
 day date not null,
 payload jsonb not null default '{}'::jsonb check (length(payload::text) <= 4000),
 created_at timestamptz not null default now());
create index if not exists me_log_mine on public.me_log (user_id, created_at);
alter table public.me_log enable row level security;
revoke all on public.me_log from anon, authenticated;
grant select, insert on public.me_log to authenticated;
drop policy if exists "only me: read my journey" on public.me_log;
create policy "only me: read my journey" on public.me_log for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "only me: add to my journey" on public.me_log;
create policy "only me: add to my journey" on public.me_log for insert to authenticated with check (user_id = (select auth.uid()));
commit;
