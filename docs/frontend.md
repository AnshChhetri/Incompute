# Frontend

## Application structure

- `src/main.jsx` mounts the React application.
- `src/App.jsx` declares routes with React Router.
- `src/components/` contains shared navigation, layout, and presentation components.
- `src/pages/` contains route-level pages.
- `src/index.css` contains global styles, design tokens, and responsive rules.
- `src/data/clubData.js` contains static club profile, team, and presentation content.
- `src/lib/api.js` contains Supabase read/write functions and row-to-UI mappings.
- `src/lib/supabaseClient.js` creates the browser Supabase client from Vite environment variables.

## Page data behavior

Events, notices, and public event ideas are fetched from Supabase. The admin page loads non-public content only after checking the signed-in user's admin status. Meetings and next-meeting settings are fetched only for a signed-in site admin. Meeting PDF links are created as short-lived signed URLs from the private Storage bucket.

Some informational text, team profiles, links, and static presentation content remain in `src/data/clubData.js`. Google Form registration/suggestion links and Drive gallery links point outside the website.

## Frontend security boundary

The admin-only React UI is for navigation and user experience. It is not the security boundary. Supabase Auth, grants, row-level security policies, and Storage policies enforce access at the data service.

Do not place a service-role key or other private credential in a `VITE_*` variable. Those values are bundled into client-side JavaScript.
