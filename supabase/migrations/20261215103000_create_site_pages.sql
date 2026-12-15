create table if not exists public.site_pages (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 slug text not null unique,
 route text not null unique,
 sort_order integer not null default 0,
 is_published boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.site_pages enable row level security;
grant select on public.site_pages to anon,authenticated;
grant insert,update,delete on public.site_pages to authenticated;
drop policy if exists "Public can read published pages" on public.site_pages;
create policy "Public can read published pages" on public.site_pages for select to anon,authenticated using (is_published or ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Admins manage pages" on public.site_pages;
create policy "Admins manage pages" on public.site_pages for all to authenticated using (((select auth.jwt())->'app_metadata'->>'role')='admin') with check (((select auth.jwt())->'app_metadata'->>'role')='admin');
insert into public.site_pages(title,slug,route,sort_order,is_published)
values ('Home','home','/',0,true),('About','about','/about',1,true),('Works','works','/works',2,true)
on conflict(slug) do nothing;
