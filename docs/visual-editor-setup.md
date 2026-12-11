# Visual editor setup

The portfolio visual editor is available at `/admin/editor`.

## Frontend environment

Set these build-time variables in the hosting provider:

- `VITE_SUPABASE_URL`: the Jamie Portfolio Supabase project URL.
- `VITE_SUPABASE_ANON_KEY`: the project's publishable key (or legacy anon key).

Never put a Supabase service-role or secret key in a `VITE_*` variable.

## Administrator access

The editor requires a Supabase Auth user whose **app metadata** contains:

```json
{ "role": "admin" }
```

This must be app metadata, not user-editable user metadata. The database checks this claim with Row Level Security. The frontend also checks it before showing the editor.

## Current editor scope

The first version provides a Puck-based visual editor for Home, About and Works layouts, with portfolio-specific blocks, desktop/tablet/mobile preview, draft saving and publishing to `public.page_layouts`.

The existing public React pages remain the fallback until the published-layout renderer and CMS collections are connected. Publishing a layout currently stores the published JSON; it does not yet replace the public page.

## Next implementation steps

1. Connect the published page renderer to `page_layouts.published_data`.
2. Connect Project Grid and Experience blocks to the existing CMS tables.
3. Add media upload/browsing through Supabase Storage.
4. Add revision history and restore.
5. Verify the complete build and deployment.
