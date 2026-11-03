begin;
alter table public.reviews_summary drop constraint if exists testimonials_shape;
alter table public.reviews_summary add constraint testimonials_shape check(jsonb_typeof(testimonials)='array' and jsonb_array_length(testimonials)<=5);
create or replace function public.is_published_asset(bucket text,path text) returns boolean language sql stable security definer set search_path = '' as $$
select exists(select 1 from public.gallery where active and image='storage:'||bucket||'/'||path)
or exists(select 1 from public.services where active and image='storage:'||bucket||'/'||path)
or exists(select 1 from public.site_settings s where s.published and (
 'storage:'||bucket||'/'||path in (content->'business'->>'logo',content->'hero'->>'image',content->'bridal'->>'image',content->'about'->>'image',content->'about'->>'image2',content->'about'->>'image3')
 or exists(select 1 from jsonb_each_text(coalesce(s.content->'media','{}'::jsonb)) m where m.value='storage:'||bucket||'/'||path)));
$$;
revoke all on function public.is_published_asset(text,text) from public;
grant execute on function public.is_published_asset(text,text) to anon,authenticated;
commit;
