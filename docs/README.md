# InCompute Project Documentation

Use this page as the documentation index. The guides below describe the current React, Vite, and Supabase implementation.

## Guides

1. [Project overview](project-overview.md) - purpose, features, routes, and current scope.
2. [Frontend](frontend.md) - React pages, shared layout, styling, and browser behavior.
3. [Backend](backend.md) - Supabase client integration, authentication, and data flows.
4. [Database](database.md) - tables, migrations, RLS policies, and private PDF storage.
5. [Installation and setup](installation-and-setup.md) - local development and Supabase configuration.
6. [System architecture](system-architecture.md) - how the browser, Supabase, and GitHub Pages fit together.
7. [User guide](user-guide.md) - public visitor and site administrator workflows.

## Important security notes

- Vite client variables prefixed with `VITE_` are included in browser code. Only use the Supabase project URL and publishable key there.
- Never put a Supabase service-role key or other private credentials in frontend code or `.env.local`.
- Meeting rows and uploaded minutes PDFs are restricted by Supabase policies. Keep those controls enabled.
- The GitHub Pages workflow builds and deploys when changes are pushed to `main`; review the workflow and GitHub Pages settings before pushing.
