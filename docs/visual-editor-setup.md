# Visual editor and portfolio CMS

## Admin routes
- `/admin`: dashboard
- `/admin/editor`: Puck visual page builder
- `/admin/cms`: CMS collections

## Environment
Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting environment. Never expose a service-role key in browser code.

## Admin access
The authenticated Supabase user must have app metadata `{ "role": "admin" }`. This is enforced by database row-level security.

## Database setup
Apply every SQL file in `supabase/migrations` in filename order:
1. `20261211120000_create_visual_page_layouts.sql`
2. `20261215100000_create_portfolio_cms.sql`
3. `20261215103000_create_site_pages.sql`

The migrations create:
- `page_layouts`: Puck draft and published page JSON.
- `site_pages`: page title, slug, URL, order and publication status.
- `site_navigation`: sortable, hideable internal and external links.
- `projects`: project metadata, cover image URLs, descriptions, ordering and publication state.
- `experience`: editable roles and timeline order.

The CMS migration seeds navigation, six existing projects and four experience entries. The page migration seeds Home, About and Works. Existing records are not overwritten.

## Editing and publishing pages
Create a page in **CMS → Pages**, then open **Visual Editor** and select it from the page selector. Compose it with the portfolio-specific blocks, save a draft, then publish. Public routes render published Puck data; pages without a published layout use the original React page fallback for Home, About and Works.

The editor supports desktop, tablet and mobile preview. The shared component configuration is used for both editing and public rendering.

## CMS-connected content
The homepage and Works index read published Projects. The homepage reads visible Experience entries. The header reads visible Navigation links. The Project Collection and Experience Timeline blocks in Puck are connected to the same CMS tables. Project detail pages use the project slug at `/works/:slug`.

## Grid and navigation
The public site uses one shared gutter token for the header, page sections, project tiles, footer and fixed vertical guides. The two guides form the outer edges of the central content column and continue from the navigation through the full scroll. Navigation is CMS-managed and collapses into an interactive menu on mobile.

## Media
Project cover images currently accept hosted image URLs. A dedicated Supabase Storage media browser can be added without changing the content model.
