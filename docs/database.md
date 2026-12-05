# Database and Storage

Schema changes are kept in `supabase/migrations/`. Apply migrations in timestamp order to the Supabase project before using the associated application features.

## Main tables

| Table | Purpose | Access |
| --- | --- | --- |
| `events` | Club event listings, registration/gallery URLs, recap blog, and publication state | Public can read published events; admins can manage records |
| `notices` | Notice text, status, dates, and approval details | Public can read approved, unexpired notices; admins can manage all |
| `event_ideas` | Idea status and vote counts | Public can read active ideas and vote; admins can review/moderate |
| `meeting_minutes` | Meeting details, decisions, action items, advisor review, and PDF metadata/path | Authenticated active members and site admins can read; admins manage |
| `meeting_page_settings` | Single next-meeting date and note | Authenticated active members and site admins can read; admins manage |
| `faculty_profiles` | Public faculty roster fields | Public can read; site admins can manage |
| `club_members` | Active member profiles linked to Supabase Auth users | Members can read their own profile; site admins can read all |
| `private.site_admins` | Auth UUIDs allowed to use admin features | Private schema; manage only through trusted Supabase administration |

## Migrations

- `20261202100000_events_notices_and_admin_minutes.sql`: notices and initial meeting-minutes schema/policies plus the site-admin check RPC.
- `20261202110000_shared_event_ideas_and_voting.sql`: event-ideas table, public voting RPC, and update guard.
- `20261203120000_admin_meeting_management.sql`: meeting CRUD policies, PDF path, next-meeting settings, and private Storage bucket policies.
- `20261203130000_chair_contact_settings.sql`: public Chair contact with admin-only updates.
- `20261205041500_faculty_roster_management.sql`: public faculty roster and admin-only management.
- `20261205105000_member_accounts_and_event_lifecycle.sql`: member profiles, member-only minutes access, event visibility rules, and recap blog field.

Deploy `supabase/functions/admin-member-accounts` as well. It uses the project-provided service-role secret on the server to create, update, reset, and delete member accounts; the key must never be placed in frontend configuration.

For Edge Function editor diagnostics, install the Deno CLI and the recommended `denoland.vscode-deno` extension. The workspace enables Deno only for `supabase/functions`, leaving the React app on its existing language service.

## Meeting PDF Storage

The `meeting-minutes` bucket is private and accepts PDF files up to 10 MB. Storage object policies allow active members and site admins to read, while uploads, replacement, and deletion remain site-admin-only. The client requests a signed link with a short expiry; do not make this bucket public.

## Safety checks

Keep RLS enabled. Review grants and policies whenever adding a table or column. Do not use a service-role key in the browser. When setting up another project, apply the migrations and then verify the resulting schema, policies, and private bucket before adding real meeting content.
