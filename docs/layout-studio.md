# Portfolio layout studio

Open `/admin/editor` (or `/admin/studio`) after signing in as a site administrator. The editor is intended for a desktop browser. The original visual builder remains archived separately; its old records are not imported into this editor.

## Editing

- Choose Home, Works, About, Privacy or any of the twelve existing projects from the page switcher.
- Click a section on the canvas or its layer in the tree. Double-click to enter one level of nested frames/stacks; expand their tree rows to select individual elements.
- Inspect size (including min/max), padding, margin, display, stack direction, gap, alignment, background, border, type, text, links and media. Desktop edits apply to the base layout; tablet and phone edits override base values at 1024px and 700px respectively. Clear a responsive field to inherit its underlying value.
- Insert, reorder, nest, wrap, duplicate, hide or delete layers via the tree and toolbar. The assets tab contains the existing bundled portfolio artwork; media can also use a URL. Uploading new files and creating new page routes are not part of this version.
- Navigation and footer are shared across all pages. The canvas provides desktop, tablet and phone sizes, zoom and a preview mode with working links and interactions.
- Undo/redo records layout changes in the current editor session. Reset restores the bundled layout for the current page or shared section as applicable.

## Safe publishing

**Save draft** stores the editable workspace privately. **Publish** asks for confirmation and atomically writes the draft and public snapshot. The public website uses the existing bundled native templates until a snapshot is explicitly published, and falls back to those templates if the published data is unavailable or invalid. A revision check rejects competing stale saves rather than silently overwriting changes.

The studio storage migration creates a separate table and revision-checked RPC. Only authenticated site administrators may read drafts or save/publish; visitors may read the published row. Legacy CMS data is not changed. No new draft or published row is seeded by the migration. Changes to the old CMS are not automatically synchronised with the studio.

## Verification

Run `npm run test:content` and `npm run build`. Check the public header at phone, tablet and desktop widths and check the studio's selection, nested editing, breakpoint inheritance, undo/redo, insert/duplicate/delete, preview, draft reload and publishing flows. Verify the migration's row-level security and stale-revision rejection separately. Do not publish a test layout to the live site.
