# Portfolio foundation v2

## Design first

The public portfolio now has a single responsive, typography-led design system, built around the original portfolio's blue grid, neutral paper, large Space Grotesk typography and actual project artwork. The former Puck layouts and CMS global style overrides no longer determine public output.

- Home: large typographic entrance, featured Kirb project, six curated project cards and a short practice section.
- Work: searchable text index, linked case studies, sticky desktop hover/focus preview.
- Projects: one consistent case-study template, project metadata, editorial text, gallery and next-project navigation.
- About: portrait, original career history and disciplines.
- Shared navigation, contact footer, privacy page and responsive layouts.

Every migrated project remains accessible in the work index. The homepage is curated instead of trying to show every project at once.

## Architecture

`src/site/site.css` defines public tokens and layouts; the public route tree uses native React templates only. `src/site/content.ts` is the typed content entry point and reads the migrated manifest. Local artwork is retained in `public/assets/portfolio`. The public views do not fetch Puck layout JSON, CMS project lists or global styling from Supabase.

The administration route is lazy-loaded. Legacy styles are installed only while the admin route is mounted, then removed on exit. The existing Puck implementation, Supabase migrations and database records are retained; no migration is needed for this change.

## Deliberately paused

The old visual editor is not available through its former route while the public design is being reviewed. Authenticated visitors can still access the legacy CMS collections through the site-management dashboard. Their edits do not appear on the public website. Historic CMS-created custom routes are temporarily unavailable; established Home, Work, About, case study and Privacy URLs remain active. The old `/nav` route redirects to Work.

This separates design decisions from editor configuration. Once the design is approved, reconnect content field-by-field (not arbitrary published layout JSON), using controlled project, gallery, metadata, site copy and ordering fields. Add constrained visual components only where they are useful; preserve the native templates as the source of truth.

## Verification / rollback

Run `npm run test:content` and `npm run build`. Review Home, Work, About, and several case studies at desktop and phone widths. Test search, preview, project navigation and the admin route. Confirm no archived CMS layout is rendering on the public site.

The deployment workflow is unchanged. The new version can be rolled back by reverting the redesign commit; it does not alter existing database contents.
