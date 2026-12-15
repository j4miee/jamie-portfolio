# Visual editor and portfolio CMS

The portfolio editor is available at `/admin/editor`. It uses Puck for drag-and-drop page composition and Supabase for draft/published layouts and CMS collections.

## Environment
Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting environment. Never expose a service-role key in browser code.

## Admin access
The authenticated Supabase user must have app metadata `{ "role": "admin" }`. This is enforced by database row-level security.

## Database setup
Apply all SQL files in `supabase/migrations` in order. The new portfolio CMS migration creates:
- `site_navigation`: sortable, hideable links and external links.
- `projects`: editable project metadata, cover images, order and publish state.
- `experience`: editable roles and timeline order.
- `page_layouts`: page builder draft and published JSON.

The new migration seeds the navigation and six existing homepage projects. It does not overwrite existing project records.

## Publishing
The public routes read `page_layouts.published_data` and render published Puck layouts when present. Until a page has a published layout, the existing React page remains the fallback. Drafts remain private to admins under RLS.

## Media
Project cover images currently accept hosted image URLs. Supabase Storage upload and media library are the next media-specific enhancement; do not use a service-role key in the browser.

## Grid system
The site uses a single shared CSS grid token and two fixed vertical guides. The guides are viewport-fixed so they begin at the navigation and continue to the bottom of the page. Content sections use the same spacing tokens, preventing independent section gutters from drifting.
