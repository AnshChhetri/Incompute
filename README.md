# InCompute

InCompute is a React and Vite website for the computing club at Inspiria Knowledge Campus. It uses Supabase for event, notice, idea-voting, and admin-only meeting data.

## Documentation

Start with the [documentation index](docs/README.md) for guides to the project overview, frontend, backend, database, installation, architecture, and user workflows.

## Quick start

Requires Node.js 20 or newer.

```sh
npm ci
npm run dev
```

Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in a local `.env.local` file. Never use a Supabase service-role key in frontend configuration. See [Installation and Setup](docs/installation-and-setup.md).

## Build

```sh
npm run build
npm run preview
```

The GitHub Actions workflow builds and deploys to GitHub Pages when changes are pushed to `main`. Review the deployment workflow and security findings before pushing.
