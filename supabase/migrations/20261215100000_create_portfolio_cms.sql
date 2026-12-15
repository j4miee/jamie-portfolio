-- Portfolio CMS collections: editable navigation, projects and experience.
create table if not exists public.site_navigation (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  href text not null,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  opens_new_tab boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null default '',
  year text not null default '',
  cover_image text not null default '',
  image_alt text not null default '',
  project_url text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  organisation text not null,
  date_label text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The project already has an earlier CMS schema. Add the fields used by this
-- portfolio editor without replacing or discarding the existing CMS columns.
alter table public.projects add column if not exists category text not null default '';
alter table public.projects add column if not exists year text not null default '';
alter table public.projects add column if not exists image_alt text not null default '';
alter table public.projects add column if not exists project_url text not null default '';
alter table public.projects add column if not exists description text not null default '';
alter table public.projects add column if not exists is_featured boolean not null default false;
alter table public.projects add column if not exists is_published boolean not null default true;

update public.projects
set category = coalesce(nullif(category,''), array_to_string(categories,' / '), ''),
    year = coalesce(nullif(year,''), year_label, ''),
    description = coalesce(nullif(description,''), summary, ''),
    is_featured = featured,
    is_published = published,
    project_url = coalesce(nullif(project_url,''), '/works/' || slug);

alter table public.experience add column if not exists date_label text not null default '';
alter table public.experience add column if not exists is_visible boolean not null default true;

update public.experience
set date_label = coalesce(nullif(date_label,''), case
      when start_date is not null and end_date is not null then start_date || ' — ' || end_date
      when start_date is not null then start_date || ' —'
      else '' end),
    is_visible = published;

alter table public.site_navigation enable row level security;
alter table public.projects enable row level security;
alter table public.experience enable row level security;

grant select on public.site_navigation, public.projects, public.experience to anon, authenticated;
grant insert, update, delete on public.site_navigation, public.projects, public.experience to authenticated;

drop policy if exists "Public can read visible navigation" on public.site_navigation;
create policy "Public can read visible navigation" on public.site_navigation for select to anon, authenticated using (is_visible or ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Admins manage navigation" on public.site_navigation;
create policy "Admins manage navigation" on public.site_navigation for all to authenticated using (((select auth.jwt())->'app_metadata'->>'role')='admin') with check (((select auth.jwt())->'app_metadata'->>'role')='admin');

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects" on public.projects for select to anon, authenticated using (is_published or ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects" on public.projects for all to authenticated using (((select auth.jwt())->'app_metadata'->>'role')='admin') with check (((select auth.jwt())->'app_metadata'->>'role')='admin');

drop policy if exists "Public can read visible experience" on public.experience;
create policy "Public can read visible experience" on public.experience for select to anon, authenticated using (is_visible or ((select auth.jwt())->'app_metadata'->>'role')='admin');
drop policy if exists "Admins manage experience" on public.experience;
create policy "Admins manage experience" on public.experience for all to authenticated using (((select auth.jwt())->'app_metadata'->>'role')='admin') with check (((select auth.jwt())->'app_metadata'->>'role')='admin');

create index if not exists projects_order_idx on public.projects(sort_order);
create index if not exists experience_order_idx on public.experience(sort_order);
create index if not exists site_navigation_order_idx on public.site_navigation(sort_order);

insert into public.site_navigation(label,href,sort_order,is_visible)
select 'works','/works',1,true where not exists(select 1 from public.site_navigation);
insert into public.site_navigation(label,href,sort_order,is_visible)
select 'about','/about',2,true where not exists(select 1 from public.site_navigation where href='/about');

insert into public.projects(title,slug,category,year,cover_image,project_url,sort_order,is_featured)
values
('Barbour Fragrances','barbour','Campaign / Art Direction','2026','https://framerusercontent.com/images/fsNPXmWwELemsnqv90yi0zdlqs_1.png','/works/barbour',1,true),
('Missguided','missguided','Campaign / Activations','2026','https://framerusercontent.com/images/jfw6i5EDbK7PBUI1fJzo2GQY4.png','/works/missguided',2,false),
('The Kirb','thekirb','Identity / Web','2025','https://framerusercontent.com/images/pfLv3yNyqFDdctyuftSNS62Q90.png','/works/thekirb',3,false),
('Campaign | TFS','tfs','Campaign','2025','https://framerusercontent.com/images/DMZ1RCvWQ63Gshdq6Fn5eyfs1GQ.jpg','/works/tfs',4,false),
('Run Riot','runriot','Identity / Editorial','2024','https://framerusercontent.com/images/Y2xd8UEpIg1Txy0Gn9ypTtVydhE.jpg','/works/runriot',5,false),
('Being','being','Brand Identity','2024','https://framerusercontent.com/images/KEYEJOcJr9h6uSjbgIqE84iqFI.jpg','/works/being',6,false)
on conflict(slug) do nothing;

-- Keep the original CMS publication flags and metadata in sync for existing tools.
update public.projects set published=is_published, featured=is_featured, year_label=year,
  categories=case when category<>'' then string_to_array(category,' / ') else '{}'::text[] end;

insert into public.experience(role,organisation,date_label,sort_order)
select v.role,v.organisation,v.date_label,v.sort_order
from (values
('Junior Designer','PerScent','2026 —',1),
('Junior Designer','TFS','2025 — 26',2),
('Designer / Videographer','Freelance','2025 —',3),
('Apprentice Web Developer','LazenbyBrown','2017 — 19',4)
) as v(role,organisation,date_label,sort_order)
where not exists(select 1 from public.experience);
