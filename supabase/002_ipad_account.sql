-- Family wall, step 3. First make the iPad's user in Supabase: Authentication > Users > Add user.
-- Then put its email below, in place of IPAD-EMAIL, and run this. One row should come back, saying "family".
with added as (
 insert into public.household_members (household_id, user_id, role)
 select m.household_id, u.id, 'family'
 from auth.users u cross join (select household_id from public.household_members where role = 'owner' limit 1) m
 where lower(u.email) = lower('IPAD-EMAIL')
   and not exists (select 1 from public.household_members x where x.user_id = u.id)
 returning household_id, role)
select role from added;
