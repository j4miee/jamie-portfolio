-- Expanded portfolio project content and editable profile.
alter table public.projects add column if not exists tags text[] not null default '{}';
alter table public.projects add column if not exists challenge text not null default '';
alter table public.projects add column if not exists deliverables text[] not null default '{}';
alter table public.projects add column if not exists content jsonb not null default '{"media":[],"sections":[]}'::jsonb;

create table if not exists public.site_profile (
  id uuid primary key default gen_random_uuid(),
  bio text not null default '',
  intro text not null default '',
  profile_text text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.site_profile enable row level security;
grant select on public.site_profile to anon, authenticated;
grant insert, update, delete on public.site_profile to authenticated;
drop policy if exists "Public can read profile" on public.site_profile;
create policy "Public can read profile" on public.site_profile for select to anon, authenticated using (true);
drop policy if exists "Admins manage profile" on public.site_profile;
create policy "Admins manage profile" on public.site_profile for all to authenticated using (((select auth.jwt())->'app_metadata'->>'role')='admin') with check (((select auth.jwt())->'app_metadata'->>'role')='admin');

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('portfolio-media','portfolio-media',true,52428800,array['image/jpeg','image/png','image/webp','image/gif','image/avif','video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public=true,file_size_limit=52428800,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media" on storage.objects for select using (bucket_id='portfolio-media');
drop policy if exists "Admins upload portfolio media" on storage.objects;
create policy "Admins upload portfolio media" on storage.objects for insert to authenticated with check (bucket_id='portfolio-media' and ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Admins update portfolio media" on storage.objects;
create policy "Admins update portfolio media" on storage.objects for update to authenticated using (bucket_id='portfolio-media' and ((select auth.jwt())->'app_metadata'->>'role')='admin') with check (bucket_id='portfolio-media' and ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Admins delete portfolio media" on storage.objects;
create policy "Admins delete portfolio media" on storage.objects for delete to authenticated using (bucket_id='portfolio-media' and ((select auth.jwt())->'app_metadata'->>'role')='admin');

create index if not exists projects_tags_idx on public.projects using gin(tags);
