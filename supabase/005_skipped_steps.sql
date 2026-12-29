-- Same list of ticks as 004, now also saying when a step was skipped. Safe to run more than once. No records change.
-- Gives the iPad what a kid ticked in CamOS, and gives a kid what was ticked for them on the iPad,
-- until HQ has written those ticks into the copy that screen reads.
-- Only the step's id and the day come back, never anything else.
begin;
create or replace function public.hq_ticks(hid uuid) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare kid text := hq_my_child(hid); v jsonb; seen timestamptz; jobs text[];
begin
  if kid is not null then
    select data, updated_at into v, seen from kid_views where household_id = hid and child = kid;
    select array_agg(j) into jobs from (
      select 'r-' || (x->>'id') j from jsonb_array_elements(coalesce(v->'routines','[]')) x
      union all select 'q-' || (x->>'id') from jsonb_array_elements(coalesce(v->'quests','[]')) x) s;
  elsif hq_is_family(hid) then
    select updated_at into seen from family_views where household_id = hid;
  else return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at) from (
    select e.id, 'chore_done' as kind, jsonb_build_object('job', 'r-' || (e.payload->>'step'), 'date', e.payload->>'date', 'skip', coalesce(e.payload->'skip' = 'true', false)) as payload, e.created_at
      from kid_events e where e.household_id = hid and e.kind = 'routine_step' and e.payload->>'step' is not null
       and (kid is null or e.child = kid) and (e.processed_at is null or e.processed_at > seen)
    union all
    select e.id, e.kind, jsonb_build_object('job', e.payload->>'job', 'date', e.payload->>'date', 'skip', coalesce(e.payload->'skip' = 'true', false)), e.created_at
      from family_events e where kid is not null and e.household_id = hid and e.kind in ('chore_done','chore_undo')
       and e.payload->>'job' = any(jobs) and (e.processed_at is null or e.processed_at > seen)
  ) t), '[]'::jsonb);
end $$;
revoke all on function public.hq_ticks(uuid) from public, anon;
grant execute on function public.hq_ticks(uuid) to authenticated;
commit;
