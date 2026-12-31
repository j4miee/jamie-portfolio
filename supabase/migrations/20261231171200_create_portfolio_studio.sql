-- Fresh versioned studio documents; original CMS and Puck records are untouched.
-- A published row contains only the public snapshot. Drafts are never selectable
-- by anon or non-admin authenticated visitors (including alongside a published row).
create table if not exists public.portfolio_studio_layouts (
  kind text primary key check (kind in ('draft','published')),
  document jsonb not null check (
    jsonb_typeof(document) = 'object' and document->>'version' = '1'
    and jsonb_typeof(document->'documents') = 'object'
    and octet_length(document::text) < 2097152
  ),
  revision bigint not null check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table public.portfolio_studio_layouts enable row level security;
revoke all on table public.portfolio_studio_layouts from anon, authenticated;
grant select on table public.portfolio_studio_layouts to anon, authenticated;
grant insert, update on table public.portfolio_studio_layouts to authenticated;
drop policy if exists "Visitors read published studio" on public.portfolio_studio_layouts;
create policy "Visitors read published studio" on public.portfolio_studio_layouts
for select to anon, authenticated using (kind = 'published');
drop policy if exists "Admins read studio" on public.portfolio_studio_layouts;
create policy "Admins read studio" on public.portfolio_studio_layouts
for select to authenticated using (((select auth.jwt())->'app_metadata'->>'role') = 'admin');
drop policy if exists "Admins insert studio" on public.portfolio_studio_layouts;
create policy "Admins insert studio" on public.portfolio_studio_layouts
for insert to authenticated with check (((select auth.jwt())->'app_metadata'->>'role') = 'admin');
drop policy if exists "Admins update studio" on public.portfolio_studio_layouts;
create policy "Admins update studio" on public.portfolio_studio_layouts
for update to authenticated using (((select auth.jwt())->'app_metadata'->>'role') = 'admin')
with check (((select auth.jwt())->'app_metadata'->>'role') = 'admin');

-- Serialize saves and publish both snapshots atomically. A stale editor tab
-- cannot silently overwrite another tab's saved draft.
create or replace function public.portfolio_studio_save(p_document jsonb, p_expected_revision bigint, p_publish boolean)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  current_revision bigint;
  next_revision bigint;
  saved_at timestamptz := now();
begin
  if coalesce((select auth.jwt())->'app_metadata'->>'role','') <> 'admin' then
    raise exception 'Administrator access is required' using errcode = '42501';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(746510231);
  select revision into current_revision from public.portfolio_studio_layouts where kind='draft';
  current_revision := coalesce(current_revision,0);
  if p_expected_revision is distinct from current_revision then
    raise exception 'A newer draft exists. Reload the editor before saving again.' using errcode = '40001';
  end if;
  next_revision := current_revision+1;
  insert into public.portfolio_studio_layouts(kind,document,revision,updated_at)
  values ('draft',p_document,next_revision,saved_at)
  on conflict(kind) do update set document=excluded.document,revision=excluded.revision,updated_at=excluded.updated_at;
  if p_publish then
    insert into public.portfolio_studio_layouts(kind,document,revision,updated_at)
    values ('published',p_document,next_revision,saved_at)
    on conflict(kind) do update set document=excluded.document,revision=excluded.revision,updated_at=excluded.updated_at;
  end if;
  return pg_catalog.jsonb_build_object('revision',next_revision,'updated_at',saved_at);
end
$$;
revoke all on function public.portfolio_studio_save(jsonb,bigint,boolean) from public, anon;
grant execute on function public.portfolio_studio_save(jsonb,bigint,boolean) to authenticated;
