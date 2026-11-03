begin;
update public.site_settings set content=jsonb_set(content,'{business}',coalesce(content->'business','{}'::jsonb) || '{"owner":"N Keerthi","phone":"9030232131","whatsapp":"919030232131"}'::jsonb) where id=1;
create or replace function public.is_published_asset(bucket text,path text) returns boolean language sql stable security definer set search_path = '' as $$
select exists(select 1 from public.gallery where active and image='storage:'||bucket||'/'||path)
or exists(select 1 from public.services where active and image='storage:'||bucket||'/'||path)
or exists(select 1 from public.site_settings where published and ('storage:'||bucket||'/'||path in (content->'hero'->>'image',content->'bridal'->>'image',content->'about'->>'image',content->'about'->>'image2',content->'about'->>'image3')));
$$;
revoke all on function public.is_published_asset(text,text) from public;
grant execute on function public.is_published_asset(text,text) to anon,authenticated;
commit;
