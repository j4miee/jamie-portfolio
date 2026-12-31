# Jamie Gough Portfolio

A design-led React + Vite portfolio with a single responsive public design system. The existing Supabase CMS and visual-builder data are preserved but not used to render public pages during the redesign.

## Public website

- Home: `/`
- Work index: `/works`
- Project details: `/works/:slug`
- About: `/about`
- Privacy: `/privacy-policy`

The public templates live in `src/site`. Project content comes from `src/content/originalProjects.json`; the homepage, index and case-study navigation order are defined in `src/site/content.ts`. Artwork is in `public/assets/portfolio`. Shared design tokens and responsive styling live in `src/site/site.css`.

## Admin and CMS

- Site management: `/admin`
- Archived CMS collections: `/admin/cms`
- Visual builder: paused during the public design phase. The old `/admin/editor` URL opens the management dashboard instead.

Existing database records and editor components remain in the repository. Changes made to archived CMS records **do not** publish to the public design. Previously CMS-created custom routes are not served in this phase.

For Supabase Auth, configure `.env` from `.env.example` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never expose a service-role key. The administrator account must have app metadata `{ "role": "admin" }`. Existing row-level security remains unchanged.

## Development

```bash
npm install
npm run test:content
npm run dev
npm run build
```

See [Portfolio foundation v2](docs/portfolio-foundation-v2.md) for architecture and the design-first implementation plan. [Original site migration](docs/original-site-migration.md) documents the previous version; its instructions for publishing Puck layouts are not active during this redesign.
