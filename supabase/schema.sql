-- Ormon-ov CMS: dedicated tables and public media bucket.
-- Run once against the intended Supabase project. Existing unrelated tables are untouched.
begin;
create table if not exists public.ormon_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.ormon_admins enable row level security;
revoke all on public.ormon_admins from public, anon, authenticated;
grant select on public.ormon_admins to authenticated;
create policy ormon_admin_read_self on public.ormon_admins for select to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.ormon_content (
  id text primary key check (id in ('draft','published')),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 2000000),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table public.ormon_content enable row level security;
revoke all on public.ormon_content from public, anon, authenticated;
grant select on public.ormon_content to anon, authenticated;
grant update (data,revision,updated_at) on public.ormon_content to authenticated;
create policy ormon_public_read on public.ormon_content for select to anon, authenticated
  using (id = 'published');
create policy ormon_admin_read on public.ormon_content for select to authenticated
  using (exists(select 1 from public.ormon_admins a where a.user_id=(select auth.uid())));
create policy ormon_admin_update on public.ormon_content for update to authenticated
  using (exists(select 1 from public.ormon_admins a where a.user_id=(select auth.uid())))
  with check (exists(select 1 from public.ormon_admins a where a.user_id=(select auth.uid())));
insert into public.ormon_content (id) values ('draft'), ('published') on conflict (id) do nothing;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('ormon-media','ormon-media',true,8388608,array['image/png','image/jpeg','image/webp','image/avif'])
on conflict (id) do nothing;
create policy ormon_media_admin_list on storage.objects for select to authenticated
  using (bucket_id='ormon-media' and exists(select 1 from public.ormon_admins a where a.user_id=(select auth.uid())));
create policy ormon_media_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id='ormon-media' and exists(select 1 from public.ormon_admins a where a.user_id=(select auth.uid())) and name ~ '^[a-f0-9-]+\.(png|jpg|webp|avif)$');
commit;
