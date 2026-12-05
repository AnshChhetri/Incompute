# Backend Integration

The website uses Supabase directly from the browser through `@supabase/supabase-js`. Client setup is in `src/lib/supabaseClient.js`; data-access methods are in `src/lib/api.js`.

## Authentication and authorization

Admin pages use Supabase Auth email/password sign-in. The client calls the `current_user_is_site_admin` RPC, which checks whether the authenticated user's UUID is listed in `private.site_admins`. UI checks control what controls are shown; database RLS remains authoritative.

To provision an administrator, create/invite the user in Supabase Auth, then add that user's Auth UUID to `private.site_admins.user_id` using a trusted administrator workflow. Do not expose this private table or its management process to public users.

## Data access

- Events: public reads are filtered to published rows; authenticated admins can manage them.
- Notices: the public sees approved, unexpired notices; admins can create, moderate, and delete notices.
- Event ideas: visitors can read active ideas, submit ideas through the external form, and vote through the `vote_event_idea` RPC. Admins can review and moderate records.
- Meeting minutes/settings: only authenticated site admins can read and manage them.
- PDFs: uploaded through the private `meeting-minutes` Storage bucket. The app creates a short-lived signed URL for an authorized administrator.

Supabase errors are returned to the relevant page and shown as user-facing messages. Avoid logging credentials, access tokens, or private record contents.
