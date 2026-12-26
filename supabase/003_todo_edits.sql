-- Family wall: lets the iPad add, change and remove to-dos. Safe to run more than once. No records change.
begin;
alter table public.family_events drop constraint if exists family_events_kind_check;
alter table public.family_events add constraint family_events_kind_check check (kind in ('chore_done','chore_undo','shop_add','shop_tick','shop_clear','meal_set','todo_save','todo_remove'));
commit;
