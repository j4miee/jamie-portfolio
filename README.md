# Jamie Gough Portfolio

React + Vite portfolio rebuild with a Puck drag-and-drop editor and Supabase CMS.

## Stack
- React + TypeScript + Vite
- Puck visual page builder
- Supabase Postgres, Auth and Storage-ready media URLs

## Routes
- Public homepage: `/`
- About: `/about`
- Works index: `/works`
- Project details: `/works/:slug`
- CMS-created pages: `/:slug`
- Admin dashboard: `/admin`
- Visual page builder: `/admin/editor`
- CMS collections: `/admin/cms`

## CMS collections
- Pages: create and publish pages, then edit their layouts in the visual builder.
- Navigation: add, reorder, hide and configure internal or external navigation links.
- Projects: manage titles, slugs, categories, years, cover image URLs, descriptions, ordering and publication.
- Experience: manage roles, organisations, dates and ordering.

The homepage and Works index read the Projects collection. The homepage reads Experience. The header reads Navigation. Puck's Project Collection and Experience Timeline blocks also read from the CMS.

## Database setup
Apply all SQL migrations in `supabase/migrations` in filename order. Existing `page_layouts` migration must be applied before the CMS migrations.

## Environment
Create `.env` from `.env.example` and set:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Never expose a Supabase service-role key in browser code.

## Admin access
The Supabase Auth user must have app metadata `{ "role": "admin" }`. The database enforces this with row-level security.

## Development
```bash
npm install
npm run dev
npm run build
```

See [Original site migration](docs/original-site-migration.md) for the migrated responsive layouts, case studies, local media and non-destructive CMS rollout.
