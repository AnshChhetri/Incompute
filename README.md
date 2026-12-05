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

## E2E and regression tests

Install the Playwright browser once, then run both E2E and regression suites:

```sh
npx playwright install chromium
npm test
```

Run either suite independently with `npm run test:e2e` or `npm run test:regression`. Tests use a mocked Supabase API and do not write to the configured backend.

The GitHub Actions workflow builds and deploys to GitHub Pages when changes are pushed to `main`. Review the deployment workflow and security findings before pushing.

## Public Chair contact

The current Chair's email is managed from the authenticated `/admin` dashboard and is the only public club contact email. Faculty profiles, event lifecycle rules, member accounts, and member-only meeting access are managed from the same system. Apply all Supabase migrations in timestamp order, including `20261203130000_chair_contact_settings.sql`, `20261205041500_faculty_roster_management.sql`, and `20261205105000_member_accounts_and_event_lifecycle.sql`. Deploy `supabase/functions/admin-member-accounts` before creating, resetting, or removing member accounts. The Chair contact remains unpublished until an authorized site admin enters the current Chair's address.

Member passwords are generated as one-time temporary credentials by the protected Edge Function and shown once to an authenticated site admin. The app provides no member self-service password reset screen. Never expose the Supabase service-role key in frontend configuration.
