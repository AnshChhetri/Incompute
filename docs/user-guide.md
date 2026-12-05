# User Guide

## Visitors

- Use the navigation to browse the club, team, events, notices, and contact information.
- Open an event to follow its external registration link or gallery link when available.
- Use **Suggest an event** to open the official Google Form.
- Vote on ideas shown on the home page. Voting is stored in Supabase; sign-in is not required.
- The meetings page is restricted. Visitors must not be able to read meeting records or PDF files.

## Site administrators

### Sign in

Open `/admin` or `/meetings` and sign in with the Supabase Auth administrator account. A signed-in account not listed in `private.site_admins` is not granted administrator controls.

### Manage events and notices

In `/admin`, admins can create, update, publish/unpublish, and delete event records; set registration and gallery URLs; create notices; and moderate their approval status. Admins can also update public idea status.

### Manage meetings

In `/meetings`, admins can:

- Add, edit, and delete meeting records.
- Enter the meeting date, display date, time, venue, type, title, purpose, decisions, and action items.
- Update the next meeting date and note.
- Upload or replace a PDF summary (PDF only, up to 10 MB).
- Open an uploaded PDF using a short-lived signed link.
- Download a generated text summary for legacy records that have no uploaded PDF.

Sign out when finished. The database and private Storage policies enforce access in addition to the page's sign-in flow.
