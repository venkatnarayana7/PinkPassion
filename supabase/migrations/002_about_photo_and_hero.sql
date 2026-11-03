-- Safe upgrade for an existing v1 installation. Does not replace custom images or business content.
begin;
update public.site_settings set content=jsonb_set(content,'{business,mapEmbedUrl}',to_jsonb(coalesce(content->'business'->>'mapEmbedUrl',''))) where id=1;
update public.site_settings set content = jsonb_set(content, '{about}',
  coalesce(content->'about','{}'::jsonb) || jsonb_build_object(
    'image',coalesce(content->'about'->>'image',''),
    'imageAlt',coalesce(content->'about'->>'imageAlt','Pink Passion beauty parlour interior')))
where id=1;
update public.site_settings set content=jsonb_set(content,'{hero,image}','"/images/hero-floral.webp"'::jsonb)
where id=1 and content->'hero'->>'image'='/images/hero.webp';
create or replace function public.is_published_asset(bucket text,path text) returns boolean language sql stable security definer set search_path = '' as $$
select exists(select 1 from public.gallery where active and image='storage:'||bucket||'/'||path)
or exists(select 1 from public.services where active and image='storage:'||bucket||'/'||path)
or exists(select 1 from public.site_settings where published and ('storage:'||bucket||'/'||path in (content->'hero'->>'image',content->'bridal'->>'image',content->'about'->>'image')));
$$;
revoke all on function public.is_published_asset(text,text) from public;
grant execute on function public.is_published_asset(text,text) to anon,authenticated;
commit;
