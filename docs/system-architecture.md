# System Architecture

```mermaid
flowchart LR
  Visitor[Visitor browser] --> Vite[React and Vite site]
  Admin[Admin browser session] --> Vite
  Vite --> Auth[Supabase Auth]
  Vite --> Data[Supabase Postgres API]
  Vite --> Files[Supabase Storage]
  Data --> RLS[Grants and row-level security]
  Files --> Policies[Private bucket policies]
  Vite --> Forms[Google Forms]
  Vite --> Drive[External Drive galleries]
  GitHub[GitHub Actions] --> Build[Vite production build]
  Build --> Pages[GitHub Pages]
```

## Request flow

1. The browser loads the static React application.
2. The Supabase browser client is initialized from the two public Vite configuration values.
3. Public page queries request published events, approved notices, and active ideas. Supabase applies RLS to every database request.
4. Admin pages obtain an Auth session and check the user's admin membership. Admin operations still rely on database and Storage policies for enforcement.
5. Meeting PDFs are stored in a private bucket. Admins receive short-lived signed URLs after authorization.
6. Suggestion and registration flows may open external Google Forms; event gallery links may open Drive.

## Deployment flow

The workflow in `.github/workflows/deploy.yml` builds the static app and publishes it to GitHub Pages. It uses the `/Incompute/` base path and an SPA fallback file. Configure the Vite URL and publishable key as GitHub Actions variables/secrets before deploying. Never configure a service-role key in the frontend build.
