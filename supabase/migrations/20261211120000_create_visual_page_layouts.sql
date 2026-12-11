create table if not exists public.page_layouts (
  slug text primary key,
  draft_data jsonb not null default '{"content":[],"root":{"props":{}}}'::jsonb,
  published_data jsonb,
  published_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.page_layouts enable row level security;
grant select on public.page_layouts to anon, authenticated;
grant insert, update, delete on public.page_layouts to authenticated;

create policy "Public can read published page layouts"
on public.page_layouts for select to anon, authenticated
using (
  published_data is not null
  or (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
);

create policy "Admins can insert page layouts"
on public.page_layouts for insert to authenticated
with check ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

create policy "Admins can update page layouts"
on public.page_layouts for update to authenticated
using ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'))
with check ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

create policy "Admins can delete page layouts"
on public.page_layouts for delete to authenticated
using ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

create index if not exists page_layouts_published_at_idx
on public.page_layouts (published_at desc);
