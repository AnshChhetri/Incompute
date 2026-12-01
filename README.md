# InCompute — Computing Club Website

InCompute is a React single-page website for the computing community at Inspiria Knowledge Campus in Siliguri, West Bengal. Formerly known as the Computing Club, the club brings together students from BCA, BSc Data Science, AI & ML, and Cyber Security under the tagline **“Code. Lead. Grow.”**

The site presents club information, a semester event calendar, notices, team profiles, a consent-aware gallery, student ideas, and a preview admin/member experience. It is built with React 18, React Router, Vite, and plain CSS.

> **Project status:** This repository currently contains a frontend prototype backed primarily by static JavaScript data and browser `localStorage`. It is not connected to a shared database or production authentication service. The sign-in credentials and content-management controls are demonstrations only; do not use them to protect real or confidential data.

## Contents

- [Features](#features)
- [Technology](#technology)
- [Getting started](#getting-started)
- [Available commands](#available-commands)
- [Application routes](#application-routes)
- [Project structure](#project-structure)
- [Content and persistence](#content-and-persistence)
- [Demo sign-in](#demo-sign-in)
- [Deployment](#deployment)
- [Accessibility and privacy notes](#accessibility-and-privacy-notes)
- [Current limitations](#current-limitations)
- [Contributing](#contributing)
- [Contact](#contact)

## Features

- **Home:** Club introduction, next-event countdown, event highlights, approved notices, and consent-verified gallery highlights.
- **About and team:** Club purpose and structure, computing streams, and profiles grouped by faculty, executive committee, working committees, and year advisors.
- **Events and galleries:** Filter events by category and status, switch between list and month views, and open event details. Admins can mark events as held and set an external folder URL; held event cards offer a gallery link when configured.
- **Event details:** Official registration link plus a local backup registration form with duplicate-email checks and a local waitlist calculation.
- **Notices:** Publicly show approved, unexpired notices with category filtering, pinned items, and recent labels.
- **Home-page ideas wall:** Submit ideas via the club’s Google Form and vote on public ideas from the home page.
- **Meetings:** Preview member sign-in, display seeded minutes/decisions/action items, and download a text summary.
- **Officer admin preview:** Create and moderate notice drafts, moderate ideas, manage event status and gallery folder links, export locally stored backup registrations to CSV, and inspect a local audit log.
- **Responsive and accessible foundations:** Mobile navigation, semantic page structure, skip link, labelled controls, keyboard-operable buttons, and reduced-motion styling.

## Technology

- Node.js and npm
- React 18 and React DOM
- React Router DOM 6
- Vite 5 with the React plugin
- `lucide-react` icons
- CSS (no CSS framework)

The repository does not define a test or lint script. `package-lock.json` pins the dependency graph for reproducible npm installs.

## Getting started

### Requirements

- Node.js 20 or newer is recommended (the GitHub Actions workflow uses Node.js 20).
- npm, included with Node.js.

### Install and run locally

From the repository root:

```bash
npm ci
npm run dev
```

Vite prints the local development URL (normally `http://localhost:5173`). Open it in a browser. The development server supports hot module replacement.

To create and serve a production build locally:

```bash
npm run build
npm run preview
```

The production files are written to `dist/`. The preview command serves that build; it is not a production web server.

There are no required environment variables for the current frontend. `.env.example` is empty, and the checked-in API files are placeholders rather than active API integrations.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite’s development server. |
| `npm run build` | Build the static site into `dist/`. |
| `npm run preview` | Preview the production build locally. |

## Application routes

| Path | Page |
| --- | --- |
| `/` | Home |
| `/about` | About the club |
| `/team` | Team and advisors |
| `/events` | Event calendar (list and month views) |
| `/events/:id` | Event detail and backup registration |
| `/notices` | Approved notice board |
| `/#public-ideas` | Home-page public ideas wall and submission link |
| `/meetings` | Demo members-only meetings/minutes |
| `/contact` | Contact details and FAQs |
| `/admin` | Demo officer/admin dashboard |

The routes are declared in `src/App.jsx` and share a common header/footer via `src/components/Layout.jsx`. Unknown routes currently do not have a dedicated not-found route.

## Project structure

```text
.
├── api/                         # Empty serverless-function placeholders
├── public/                      # Favicon, campus logo, and team photos
├── src/
│   ├── components/              # Shared layout, navbar, footer, logo, route helper
│   ├── config/                  # Reserved route config (currently empty)
│   ├── data/clubData.js         # Seed content: events, team, notices, meetings, etc.
│   ├── lib/clubStore.js         # localStorage-backed prototype data and demo auth
│   ├── lib/                     # Additional empty integration placeholders
│   ├── pages/                   # Route-level React pages
│   ├── App.jsx                  # BrowserRouter and route declarations
│   ├── index.css                # Global styles, theme tokens, responsive styling
│   └── main.jsx                 # React application entry point
├── demo frontend/demo.html      # Standalone static UI mock-up, separate from the React app
├── .github/workflows/deploy.yml # Build and deploy GitHub Pages workflow
├── index.html                   # Vite HTML shell
├── package.json                 # Dependencies and npm scripts
└── vite.config.js                # Vite React plugin configuration
```

The main source of editable club information is `src/data/clubData.js`. Page components consume that data directly; user-created prototype content is handled by `src/lib/clubStore.js`.

## Content and persistence

### Seed content

Events, team profiles, charter rules, meeting summaries, gallery albums, initial ideas, notices, FAQs, and campus information are defined in `src/data/clubData.js`. Update that file to revise the baseline content used by the site. Event and notice dates are sample/project data and should be reviewed before being treated as current official information.

### Browser-local data

The prototype store uses `localStorage` keys prefixed with `incompute_` for notices, ideas, membership applications, registrations, event status/gallery URL overrides, gallery state, audit entries, and the current demo auth session. This has several consequences:

- Data is kept only in the current browser profile and origin; other users and devices cannot see it.
- Clearing site data removes the locally created records and returns most views to their seeded defaults.
- A user can edit browser storage directly, so it is not a secure or authoritative data store.
- CSV export includes records available in that browser only.

The event backup form and admin dashboard operate on these local records. After an event, an admin can mark it Held and save the public URL of its photos/videos folder. The event list then offers a **View Gallery** link for that event; the folder is hosted externally, not uploaded to this site. Configure appropriate sharing permissions and obtain photo/video consent before making a folder public. Official event registration should be verified and completed through the official Inspiria facility as indicated on event pages. The idea-submission link opens the Google Form configured in `CLUB_INFO.googleFormUrl`.

## Demo sign-in

For local preview, the sign-in implementation in `src/lib/clubStore.js` accepts the passcode `incompute2026` with any non-empty email. Four emails are mapped to demo roles:

| Email | Demo role |
| --- | --- |
| `admin@inspiria.edu.in` | Admin |
| `faculty@inspiria.edu.in` | Faculty Reviewer |
| `editor@inspiria.edu.in` | Editor |
| Any other email | Member |

Use one of the first three roles to explore `/admin`; the Member role can preview `/meetings`. These values and checks are implemented in client-side JavaScript and are visible to every site visitor. They are **not real credentials** and provide no actual access control. Do not deploy this prototype with sensitive minutes, personal data, or real administrative content.

## Deployment

The repository includes `.github/workflows/deploy.yml`, which builds and deploys the site to GitHub Pages on pushes to the `main` branch or when manually started. The workflow:

1. Installs dependencies with `npm ci` on Node.js 20.
2. Runs `npm run build -- --base=/Incompute/` for the repository subpath.
3. Copies `dist/index.html` to `dist/404.html` to support client-side routes on Pages.
4. Publishes `dist/` through GitHub Pages.

To use this workflow, enable GitHub Pages for the repository with **GitHub Actions** as the build/deployment source, and ensure the workflow is allowed to deploy. If the repository name or hosting path differs from `/Incompute/`, update the `--base` value in `.github/workflows/deploy.yml` to match. The default Vite development/build base is `/`; the workflow overrides it for GitHub Pages.

The separate `demo frontend/demo.html` file is a standalone visual mock-up and is not the deployed React entry point. GitHub Pages deploys the Vite build of `index.html` and `src/main.jsx`.

## Accessibility and privacy notes

- The shared layout provides a skip-to-main-content link, and the navigation includes a mobile menu.
- Interactive controls use native buttons, form labels, and ARIA state where appropriate; the stylesheet includes reduced-motion handling.
- Team content intentionally omits personal emails and phone numbers. The gallery filters out albums without a recorded consent flag.
- These are frontend conventions, not a replacement for server-side privacy controls, consent processes, or access management.

## Current limitations

- **No production backend:** `api/approvals.js`, `api/export-csv.js`, and `api/health.js` are empty files. The related `src/config/routes.js` and `src/lib/api.js`, `auth.js`, and `redirects.js` are also empty. There are no active serverless endpoints or API calls in the UI.
- **No shared persistence:** Dynamic prototype data is stored in browser `localStorage`, not synchronized to a server.
- **No real authentication/authorization:** Demo roles and passcode checks happen in the browser and must not be used for security.
- **No automated tests or linting configured:** `package.json` currently exposes only `dev`, `build`, and `preview` scripts.
- **Gallery hosting is external:** Event folder links point to externally hosted photos/videos. The site does not upload, store, or permission-check those files.
- **No dedicated not-found page:** Unmatched React Router paths do not render a custom 404 screen in the application.

Before using this as a live club service, implement and deploy a trusted backend, real authentication and server-enforced roles, shared data storage, server-side validation, and suitable handling of personal/registration data. Replace demo credentials and placeholder API files, review seeded dates/content, and validate all external links and official registration workflows.

## Contributing

1. Create a branch for your change.
2. Install dependencies with `npm ci`.
3. Run `npm run dev` to check the UI and `npm run build` before submitting a pull request.
4. Keep club content, photo consent, and public names aligned with the club’s approval and privacy requirements.

## Contact

- **InCompute:** [incompute@inspiria.edu.in](mailto:incompute@inspiria.edu.in)
- **Campus:** Inspiria Knowledge Campus, Himachal Vihar, Phase II, Matigara, Siliguri, West Bengal.
- **Official website:** [inspiria.edu.in](https://inspiria.edu.in)
