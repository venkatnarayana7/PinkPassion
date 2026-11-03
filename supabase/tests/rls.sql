-- Run after migration + seed in Supabase SQL Editor. All changes roll back.
begin;
insert into public.services(id,title,category,active) values('00000000-0000-4000-8000-000000000099','RLS hidden test','Special Treatments',false);
set local role anon;
do $$ begin
if public.is_admin() then raise exception 'FAIL: anon is admin';end if;
if exists(select 1 from public.services where id='00000000-0000-4000-8000-000000000099') then raise exception 'FAIL: anon can read inactive content';end if;
begin
insert into public.services(title,category) values('Unauthorized','Special Treatments');
raise exception 'FAIL: anon write allowed';
exception when insufficient_privilege then null;end;
end $$;
reset role;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000098","role":"authenticated"}',true);
set local role authenticated;
do $$ begin
if public.is_admin() then raise exception 'FAIL: unlisted account is admin';end if;
if exists(select 1 from public.services where id='00000000-0000-4000-8000-000000000099') then raise exception 'FAIL: non-admin reads inactive content';end if;
begin
insert into public.services(title,category) values('Unauthorized','Special Treatments');
raise exception 'FAIL: non-admin write allowed';
exception when insufficient_privilege then null;end;
end $$;
reset role;
rollback;
-- Success = no FAIL exceptions. Also manually test storage access with anon/non-admin keys.
