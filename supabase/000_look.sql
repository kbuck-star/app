-- Family wall, step 1: look only. This changes nothing and shows no family records.
-- It lists how HQ's tables are built and who is allowed to read them.
select jsonb_pretty(jsonb_build_object(
 'columns',(select jsonb_agg(concat_ws(' ',table_name,column_name,data_type,'null:'||is_nullable,'default:'||column_default) order by table_name,ordinal_position)
   from information_schema.columns where table_schema='public'),
 'constraints',(select jsonb_agg(conrelid::regclass||' '||conname||' '||pg_get_constraintdef(oid)) from pg_constraint where connamespace='public'::regnamespace),
 'row_security',(select jsonb_agg(relname||' '||relrowsecurity) from pg_class where relnamespace='public'::regnamespace and relkind='r'),
 'rules',(select jsonb_agg(to_jsonb(p)) from (select schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check from pg_policies where schemaname in ('public','storage')) p),
 'functions',(select jsonb_agg(pg_get_functiondef(oid)) from pg_proc where pronamespace='public'::regnamespace and prokind='f'),
 'file_stores',(select jsonb_agg(id||' public:'||public) from storage.buckets)
)) as copy_this;
