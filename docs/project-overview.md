# Project Overview

InCompute is a responsive website for the computing club at Inspiria Knowledge Campus. It serves students in BCA, BSc Data Science, AI & ML, and Cyber Security.

## Main capabilities

- Club information, team profiles, contact details, and FAQs.
- Public event listings and event details, including registration and gallery links.
- Approved notices.
- A public event-ideas wall with voting; the official suggestion link opens a Google Form.
- Authenticated site-administrator tools for managing events, notices, and idea status.
- An administrator-only meetings area for minutes, decisions, action items, next-meeting details, and private PDF summaries.

## Routes

| Path | Purpose |
| --- | --- |
| `/` | Home, featured events, notices, and public event ideas |
| `/about` | Club information |
| `/team` | Team and advisor profiles |
| `/events` | Public events |
| `/events/:id` | Event detail and registration/gallery links |
| `/notices` | Approved notices |
| `/meetings` | Admin sign-in and protected minutes |
| `/admin` | Admin sign-in and content-management controls |
| `/contact` | Contact information and FAQs |

Routes are declared in `src/App.jsx`. The shared page layout is in `src/components/Layout.jsx`.

## Technology

- React 18 and React Router DOM 6.
- Vite 5 and the React plugin.
- Supabase JavaScript client for Auth, Postgres, RPC, and Storage.
- Plain CSS and Lucide icons.

## Current boundaries

The public idea-submission workflow uses the official Google Form. Event registration and event galleries link to external services. The site does not store those form responses, registrations, or gallery files in Supabase.

The root `README.md` contains older prototype notes. For the current Supabase-backed behavior, use this documentation set and the source code.
