# Database and Storage

Schema changes are kept in `supabase/migrations/`. Apply migrations in timestamp order to a new Supabase project. The current connected project has these migrations applied.

## Main tables

| Table | Purpose | Access |
| --- | --- | --- |
| `events` | Club event listings, registration/gallery URLs, and publication state | Public can read published events; admins can manage records |
| `notices` | Notice text, status, dates, and approval details | Public can read approved, unexpired notices; admins can manage all |
| `event_ideas` | Idea status and vote counts | Public can read active ideas and vote; admins can review/moderate |
| `meeting_minutes` | Meeting details, decisions, action items, advisor review, and PDF metadata/path | Authenticated site admins only |
| `meeting_page_settings` | Single next-meeting date and note | Authenticated site admins only |
| `private.site_admins` | Auth UUIDs allowed to use admin features | Private schema; manage only through trusted Supabase administration |

## Migrations

- `20261202100000_events_notices_and_admin_minutes.sql`: notices and initial meeting-minutes schema/policies plus the site-admin check RPC.
- `20261202110000_shared_event_ideas_and_voting.sql`: event-ideas table, public voting RPC, and update guard.
- `20261203120000_admin_meeting_management.sql`: meeting CRUD policies, PDF path, next-meeting settings, and private Storage bucket policies.

## Meeting PDF Storage

The `meeting-minutes` bucket is private and accepts PDF files up to 10 MB. Storage object policies restrict read, upload, replacement, and deletion to site admins. The client requests a signed link with a short expiry; do not make this bucket public.

## Safety checks

Keep RLS enabled. Review grants and policies whenever adding a table or column. Do not use a service-role key in the browser. When setting up another project, apply the migrations and then verify the resulting schema, policies, and private bucket before adding real meeting content.
