# Jamie Gough Portfolio

A rebuild of [jamiegough.com](https://www.jamiegough.com/) with a React frontend and Supabase-powered private CMS.

## Project status

- [x] Repository created
- [x] Supabase database schema prepared
- [ ] Frontend implementation
- [ ] Asset migration
- [ ] CMS authentication and admin interface
- [ ] Supabase Storage setup
- [ ] Deployment and domain connection

## Design reference

The Framer export contains the Home, About and Works/navigation pages, original media assets, fonts and CMS export data. The rebuild should preserve the existing visual language, page structure, project URLs, typography, spacing and interactions as closely as possible.

## Stack

- React + Vite
- TypeScript
- Supabase (Postgres, Auth and Storage)
- Private admin area at `/admin`

## Environment variables

Create a local `.env` based on `.env.example`. Use only the Supabase publishable/anon key in browser code. Never expose a service-role key.

## Development

```bash
npm install
npm run dev
```
