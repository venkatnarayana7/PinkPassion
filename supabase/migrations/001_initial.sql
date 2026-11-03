-- Run once in Supabase SQL Editor, then run seed.sql.
begin;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.admin_users (user_id uuid primary key references auth.users(id) on delete cascade);
alter table private.admin_users enable row level security;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from private.admin_users where user_id = (select auth.uid())); $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon,authenticated;
create table public.site_settings(id integer primary key check(id=1),content jsonb not null check(jsonb_typeof(content)='object'),published boolean not null default true,updated_at timestamptz not null default now());
create table public.services(id uuid primary key default gen_random_uuid(),title text not null check(length(title) between 1 and 200),description text not null default '' check(length(description)<=5000),category text not null check(length(category) between 1 and 200),image text not null default '',price text not null default '' check(length(price)<=100),active boolean not null default true,sort_order integer not null default 0,updated_at timestamptz not null default now());
create table public.gallery(id uuid primary key default gen_random_uuid(),title text not null check(length(title) between 1 and 200),category text not null check(category in ('Bridal','Makeup','Hair','Facials','Salon Interior')),image text not null check(length(image)>0),active boolean not null default true,sort_order integer not null default 0,updated_at timestamptz not null default now());
create table public.reviews_summary(id integer primary key check(id=1),rating numeric(2,1) not null check(rating between 0 and 5),review_count integer not null check(review_count>=0),url text not null default '',published boolean not null default true,updated_at timestamptz not null default now());
create index on public.services(active,sort_order);
create index on public.gallery(active,sort_order);
create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at=now();return new;end; $$;
do $$ declare t text;begin foreach t in array array['site_settings','services','gallery','reviews_summary'] loop
execute format('alter table public.%I enable row level security',t);
execute format('revoke all on public.%I from anon, authenticated',t);
execute format('grant select on public.%I to anon, authenticated',t);
execute format('grant insert,update,delete on public.%I to authenticated',t);
execute format('create policy admin_all on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t);
execute format('create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()',t);
end loop;end $$;
create policy public_settings on public.site_settings for select to anon,authenticated using(published);
create policy public_services on public.services for select to anon,authenticated using(active);
create policy public_gallery on public.gallery for select to anon,authenticated using(active);
create policy public_reviews on public.reviews_summary for select to anon,authenticated using(published);
-- Atomic reorder; callers cannot supply SQL identifiers or update arbitrary tables.
create function public.reorder_content(table_name text,ordered_ids uuid[]) returns void language plpgsql security invoker set search_path = '' as $$
begin
if not public.is_admin() then raise exception 'Admin access required';end if;
if table_name='services' then update public.services s set sort_order=o.ordinality-1 from unnest(ordered_ids) with ordinality o(id,ordinality) where s.id=o.id;
elsif table_name='gallery' then update public.gallery g set sort_order=o.ordinality-1 from unnest(ordered_ids) with ordinality o(id,ordinality) where g.id=o.id;
else raise exception 'Invalid content table';end if;end;$$;
revoke all on function public.reorder_content(text,uuid[]) from public;
grant execute on function public.reorder_content(text,uuid[]) to authenticated;
-- Private buckets: only published references may receive a short-lived public signed URL.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
('gallery','gallery',false,5242880,array['image/webp']),('site-assets','site-assets',false,5242880,array['image/webp']) on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create function public.is_published_asset(bucket text,path text) returns boolean language sql stable security definer set search_path = '' as $$
select exists(select 1 from public.gallery where active and image='storage:'||bucket||'/'||path)
or exists(select 1 from public.services where active and image='storage:'||bucket||'/'||path)
or exists(select 1 from public.site_settings where published and ('storage:'||bucket||'/'||path in (content->'hero'->>'image',content->'bridal'->>'image',content->'about'->>'image')));
$$;
revoke all on function public.is_published_asset(text,text) from public;
grant execute on function public.is_published_asset(text,text) to anon,authenticated;
create policy published_asset_read on storage.objects for select to anon,authenticated using(bucket_id in ('gallery','site-assets') and ((select public.is_admin()) or public.is_published_asset(bucket_id,name)));
create policy admin_asset_insert on storage.objects for insert to authenticated with check(bucket_id in ('gallery','site-assets') and (select public.is_admin()) and (storage.foldername(name))[1]=(select auth.uid())::text and lower(storage.extension(name))='webp');
create policy admin_asset_update on storage.objects for update to authenticated using(bucket_id in ('gallery','site-assets') and (select public.is_admin())) with check(bucket_id in ('gallery','site-assets') and (select public.is_admin()) and lower(storage.extension(name))='webp');
create policy admin_asset_delete on storage.objects for delete to authenticated using(bucket_id in ('gallery','site-assets') and (select public.is_admin()));
commit;
