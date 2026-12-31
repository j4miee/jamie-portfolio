# Portfolio foundation v2

## Design first

The public portfolio now has a single responsive, typography-led design system, built around the original portfolio's blue grid, neutral paper, large Space Grotesk typography and actual project artwork. The former Puck layouts and CMS global style overrides no longer determine public output.

The second pass follows Jamie's screenshots of the original Framer site rather than interpreting the aesthetic:

- Home: full-viewport, two-line JAMIE / animated GOUGH wordmark, short introduction, the featured Kirb image, three-column experience rows, / WORKS statement, ten image-led project tiles, animated skills, outlined All Works link and oversized HIRE ME contact area.
- Work: oversized text-only, full-width ruled index in the reference order, with an arrow and floating image on desktop hover or keyboard focus. A mobile viewer can select any project without hovering.
- Projects: full-width ruled title, summary, pipe-separated disciplines and year, previous/next links, wide cover image and artwork galleries. The full image remains visible within a neutral-backed cover limited to the smaller of 75% of viewport height and 760px (65% and 540px on mobile). The Missguided sample uses three pairs of square desktop gallery tiles to match the reference; other case studies retain their wide-image flags and editorial sections. On phones every gallery image is presented uncropped.
- About: original two-column biography/qualification, animated discipline strip, left-aligned portrait and HIRE ME.
- Near-white background, electric blue one-pixel rules tied to the continuous outer rails, compact left-aligned navigation and responsive mobile layouts. The two desktop rails share one position on every page and continue across the header through non-interactive rules. Every desktop page has the same 24px top inset and top border. The homepage header is 72px tall on desktop; the mobile layout retains its compact 58px three-part header. The left down-arrow rotates towards the lower right on hover/focus and links to the text-based works index; the index arrow returns home.

Every migrated project remains accessible in the work index. The animated surname is the original locally stored GIF, with a live-text reduced-motion fallback; the marquee also stops when reduced motion is requested. The Framer editor overlay is intentionally not part of the public site. The supplied screenshots cover only part of the original portfolio, so unsampled project rows use the same design system.

## Motion polish

The hero GIF keeps its native 1162 × 313 ratio on every screen. Its artwork width is unchanged; adjusted vertical spacing allows the unwarped animation to sit against the JAMIE wordmark. The original four-frame asset remains intact. Public navigation, project previews, card hover states and arrow interactions use the same short easing scale. Following a route change scroll position is reset before paint, and project imagery and selected content below the fold get a restrained, one-time intersection reveal. Native smooth anchor scrolling remains enabled without intercepting wheel or touch input. One visibility-scoped, damped animation loop adds subtle parallax to artwork: cropped tiles use inner overscan, whereas uncropped gallery images and capped covers shift intact. The floating works preview layers above the header and page, and the oval hero scroll control gently bobs and inverts on hover/focus. Intrinsic image dimensions are bundled so artwork reserves space while loading.

The discipline marquee measures its own repeated group width to maintain a consistent apparent speed. Both repeated groups fill at least the viewport, and the strip can be paused persistently by clicking, tapping or pressing the keyboard control. Desktop hover pauses temporarily. With reduced motion the hero is static, the marquee becomes a wrapping list, and reveals, parallax, the arrow bob and smooth anchor scrolling are disabled.

## Architecture

`src/site/site.css` defines public tokens and layouts; the public route tree uses native React templates only. `src/site/content.ts` is the typed content entry point and reads the migrated manifest. Local artwork is retained in `public/assets/portfolio`. The public views do not fetch Puck layout JSON, CMS project lists or global styling from Supabase.

The administration route is lazy-loaded. Legacy styles are installed only while the admin route is mounted, then removed on exit. The existing Puck implementation, Supabase migrations and database records are retained; no migration is needed for this change.

## Deliberately paused

The old visual editor is not available through its former route while the public design is being reviewed. Authenticated visitors can still access the legacy CMS collections through the site-management dashboard. Their edits do not appear on the public website. Historic CMS-created custom routes are temporarily unavailable; established Home, Work, About, case study and Privacy URLs remain active. The old `/nav` route redirects to Work.

This separates design decisions from editor configuration. Once the design is approved, reconnect content field-by-field (not arbitrary published layout JSON), using controlled project, gallery, metadata, site copy and ordering fields. Add constrained visual components only where they are useful; preserve the native templates as the source of truth.

## Verification / rollback

Run `npm run test:content` and `npm run build`. Review Home, Work, About, and several case studies at desktop and phone widths. Test actual pointer clicks and keyboard activation of the homepage wordmark, Works, About, introduction and contact links at desktop and mobile widths (the oversized hero must never intercept header clicks). Test hover/focus preview, previous/next navigation, the moving discipline strip, reduced motion and the admin route. Confirm no archived CMS layout is rendering on the public site.

The deployment workflow is unchanged. The new version can be rolled back by reverting the redesign commit; it does not alter existing database contents.
