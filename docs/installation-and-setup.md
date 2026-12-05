# Installation and Setup

## Requirements

- Node.js 20 or later.
- npm.
- Access to the Supabase project for environment configuration and administrator provisioning.

## Install and run

From the repository root:

```sh
npm ci
npm run dev
```

Vite prints the local URL, normally `http://localhost:5173/`.

Create a local `.env.local` file with the following variable names:

```dotenv
VITE_SUPABASE_URL=<your Supabase project URL>
VITE_SUPABASE_PUBLISHABLE_KEY=<your Supabase publishable key>
```

Use the project's publishable/anon key only. Never use a service-role key in frontend environment variables. Local `.env*` files are ignored by Git.

## Supabase setup

1. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
2. Apply the SQL migrations in `supabase/migrations/` in filename order if setting up a new project.
3. Create/invite administrator Auth users.
4. Add each administrator's Auth UUID to the private `site_admins` table through a trusted admin process.
5. Confirm the RLS policies and private `meeting-minutes` bucket exist.
6. Add the same two Vite variables to the deployment environment so they are available during the GitHub Actions build.

## Build and preview

```sh
npm run build
npm run preview
```

The build is written to `dist/`. The repository's GitHub Pages workflow overrides Vite's base path to `/Incompute/` and deploys on pushes to `main`. The current workflow must be configured to pass the two Vite variables to its build step; never add a service-role key there.
