# Original site migration (30 December 2026)

**Source:** the public version of https://www.jamiegough.com/ served on 30 December 2026. This is an independent React/Puck rebuild rather than an export of Framer's runtime.

## What is included

- Homepage: oversized Space Grotesk + Syne wordmark, original animated surname GIF, introduction, social/CV links, featured project, experience, work statement, image tiles, animated skills, all-works link and contact.
- About: actual portrait, biography, qualifications, skills and contact.
- Works: original 12-project index with desktop hover previews and mobile thumbnails; `/nav` remains a compatible alias.
- All 12 project case studies: published project summaries, disciplines, available dates, challenges, deliverables, narrative sections, covers and galleries. Unspecified dates stay blank. Portfolio artwork is self-hosted as optimised WebP (maximum 1800px); original GIF is retained. The original Kitchen Sink embedded video is not imported; it can be uploaded/linked in Projects CMS if you have the source and rights.
- The existing privacy policy has a readable fallback, with its GA4 wording adjusted for this rebuild (no analytics added). Review before production deployment.
- Local open-source Space Grotesk, Syne and Kode Mono variable font packages. No external font service needed for migrated blocks.

## Rollout (existing Supabase installation)

1. Back up the database and existing Puck layouts.
2. Apply `supabase/migrations/20261230190000_import_original_portfolio.sql` after all earlier migrations. It inserts missing entries and fills empty media, sections, descriptions, tags, challenges and deliverables. Existing non-empty/custom content, published/draft flags, featured selection and project order are preserved; six known starter hotlinks are replaced with local covers. The project CMS can then manage every imported item. New entries are published in accordance with their public source.
3. In **Admin → CMS → Projects**, review the imported content. Select The Kirb as featured and reorder projects if you want the same ordering as the original homepage. The existing database's choices take precedence otherwise.
4. In **Admin → Visual editor**, open Homepage, About or Works. Click **Load original layout** to replace the current canvas with the migrated starter (confirmation required; does not persist until Save draft / Publish). Inspect Desktop, Tablet and Mobile, then publish when ready. Existing published and draft pages are not silently overwritten.
5. The project master remains editable. The new default template renders a hero, challenge, story and gallery; existing custom master and overrides take priority. Project details now update correctly on route changes.

Without Supabase environment variables, `npm run dev` previews the source defaults using the same Puck blocks and the bundled project manifest. A configured Supabase database is authoritative, including empty collections; imported content is not silently resurrected if unpublished.

The original site's project video, custom Framer interactions/analytics and private drafts are not migrated. This rebuild uses native responsive CSS and Puck rather than Framer-generated HTML/JS. The existing deployment workflow deploys main to hosting; review this branch before merging.
