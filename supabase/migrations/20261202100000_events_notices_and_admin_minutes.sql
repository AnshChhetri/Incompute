
alter table public.events add column if not exists source_key text;
create unique index if not exists events_source_key_uidx on public.events(source_key);

create table if not exists public.notices (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  posted_on date not null default current_date,
  category text not null default 'General',
  body text not null,
  attachment_label text,
  pinned boolean not null default false,
  expires_on date,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  author text,
  approver text,
  created_at timestamptz not null default now()
);
alter table public.notices enable row level security;
grant select on public.notices to anon, authenticated;
grant insert, update, delete on public.notices to authenticated;
create policy "Anyone can read active approved notices" on public.notices
  for select to anon, authenticated
  using (status = 'Approved' and (expires_on is null or expires_on >= current_date));
create policy "Site admins can view all notices" on public.notices
  for select to authenticated using ((select private.is_site_admin()));
create policy "Site admins can create notices" on public.notices
  for insert to authenticated with check ((select private.is_site_admin()));
create policy "Site admins can edit notices" on public.notices
  for update to authenticated
  using ((select private.is_site_admin()))
  with check ((select private.is_site_admin()));
create policy "Site admins can delete notices" on public.notices
  for delete to authenticated using ((select private.is_site_admin()));

create table if not exists public.meeting_minutes (
  id text primary key,
  meeting_date date not null,
  display_date text not null,
  meeting_time text not null,
  venue text not null,
  meeting_type text not null,
  title text not null,
  purpose text not null,
  decisions jsonb not null default '[]'::jsonb,
  action_items jsonb not null default '[]'::jsonb,
  minutes_pdf_label text,
  reviewed_by_advisor boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.meeting_minutes enable row level security;
grant select on public.meeting_minutes to authenticated;
create policy "Only site admins can view meeting minutes" on public.meeting_minutes
  for select to authenticated using ((select private.is_site_admin()));

create or replace function public.current_user_is_site_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $function$
  select private.is_site_admin();
$function$;
revoke all on function public.current_user_is_site_admin() from public, anon;
grant execute on function public.current_user_is_site_admin() to authenticated;

insert into public.events
(source_key, starts_at, is_published, title, description, location, end_date, display_date, event_type, category, status, audience, date_note, document_label, seats_total, seats_left, deadline, needs_team, registration_url)
values ('evt-exec-announcement', '2026-09-24T12:00:00Z', true, 'Executive Committee Announcement', 'Formal announcement of the newly appointed InCompute Executive Committee and committees for the academic year.', 'Inspiria Knowledge Campus', '2026-09-24', '24 Sep 2026', 'Club announcement', 'Technical', 'Held', 'All Computing Students', null, 'Pictures linked in Gallery', 120, 0, '2026-09-23', false, 'https://inspiria.edu.in'),
('evt-sfd-merge-to-main', '2026-09-24T12:00:00Z', true, 'Software Freedom Day Celebration ("Merge to Main")', 'Celebrating open-source culture, Git workflows, and collaborative software development.', 'Seminar Hall, Inspiria', '2026-09-24', '24 Sep 2026', 'Seminar, Web Development', 'Web Development', 'Held', 'BCA, Data Science, AI/ML, Cyber Security', null, 'Slides linked', 100, 0, '2026-09-23', false, 'https://inspiria.edu.in'),
('evt-alumni-talk-oct', '2026-10-28T12:00:00Z', true, 'Alumni Talk (October Session)', 'Interactive career & industry readiness talk with Inspiria computing alumni. Speaker details shown after Faculty Advisor clearance.', 'Seminar Hall / Hybrid', '2026-10-28', 'Late Oct 2026 (Date per availability)', 'Alumni Talk', 'Alumni Talk', 'Proposed', 'All Years', 'Confirm whether it took place', null, 80, 32, '2026-10-26', false, 'https://inspiria.edu.in'),
('evt-webel-lecture', '2026-12-03T12:00:00Z', true, 'Webel IT Expert Lecture', 'Expert lecture on industry data analytics workflows. Outside speaker names appear only after Faculty Advisor clearance.', 'Auditorium, Inspiria', '2026-12-03', '1st Week of Dec 2026 (TBC)', 'Guest lecture, Data Analytics', 'Data Analytics', 'Proposed', 'BCA & BSc Data Science', 'Date being confirmed for Dec 2026', null, 100, 45, '2026-12-01', false, 'https://inspiria.edu.in'),
('evt-webel-visit', '2026-12-05T12:00:00Z', true, 'Webel IT Industry Visit', 'Guided industry exposure visit to understand live IT infrastructure and analytics teams.', 'Webel IT Park, Siliguri', '2026-12-05', '1st Week of Dec 2026 (TBC)', 'Industry visit, Data Analytics', 'Data Analytics', 'Proposed', 'Selected Computing Batches', 'Confirm date', null, 40, 18, '2026-12-02', false, 'https://inspiria.edu.in'),
('evt-school-hackathon', '2026-12-12T12:00:00Z', true, 'School Hackathon for Classes 11 & 12', 'Two-day beginner-friendly hackathon and problem-solving workshop for visiting Class 11 & 12 school students.', 'Computer Labs 1–3, Inspiria', '2026-12-13', '12–13 Dec 2026', 'Workshop, Gaming/Testing', 'Gaming/Testing', 'In progress', 'School Students (Classes 11 & 12)', 'Inside university theory exam window (4–19 Dec); rooms & staff check', null, 60, 24, '2026-12-09', true, 'https://inspiria.edu.in'),
('evt-incode-2027', '2027-01-28T12:00:00Z', true, 'InCode 2027', 'Flagship two-day coding & problem-solving event kicking off the new semester.', 'Main Labs & Auditorium, Inspiria', '2027-01-29', '28–29 Jan 2027', 'Technical', 'Technical', 'In progress', 'All Computing Students (Years 1–4)', 'Semester starts 27 Jan; clear of holidays', null, 150, 94, '2027-01-25', true, 'https://inspiria.edu.in'),
('evt-coding-challenge-feb', '2027-02-10T12:00:00Z', true, 'Coding Challenge (Title TBA)', 'Fast-paced coding challenge combining logic puzzles and team sprints.', 'Lab 2, Inspiria', '2027-02-10', '10 Feb 2027', 'Fun event, coding challenge', 'Technical', 'In progress', 'BCA, Data Science, AI/ML, Cyber Security', 'Expected day before Saraswati Puja (11 Feb); confirm', null, 80, 50, '2027-02-08', true, 'https://inspiria.edu.in'),
('evt-tech-workshop-mar', '2027-03-05T12:00:00Z', true, 'Technical Workshop with Outside Speakers', 'Two-day hands-on technical workshop. Outside speaker names will be published once cleared by a Faculty Advisor.', 'Seminar Hall, Inspiria', '2027-03-06', '5–6 Mar 2027', 'Workshop', 'AI & ML', 'Proposed', 'All Years', 'Clear; Eid expected about 10 Mar', null, 90, 90, '2027-03-03', false, 'https://inspiria.edu.in'),
('evt-alumni-bca-mar', '2027-03-18T12:00:00Z', true, 'Alumni Talk — BCA Track', 'BCA alumnus shares real-world software engineering and placement preparation insights.', 'Seminar Hall, Inspiria', '2027-03-18', '18 Mar 2027', 'Guest talk from BCA alumni', 'Alumni Talk', 'Proposed', 'BCA Students', null, null, 100, 100, '2027-03-16', false, 'https://inspiria.edu.in'),
('evt-game-dev-mar', '2027-03-29T12:00:00Z', true, 'Game Development Session (First-Year Suggested)', 'Introductory game design and engine fundamentals requested by first-year students.', 'Lab 3, Inspiria', '2027-04-02', '29 Mar – 2 Apr 2027', 'Technical', 'Gaming/Testing', 'Proposed', 'First-Year & Interested Students', 'Overlaps CA2 window (29 Mar – 2 Apr); confirm schedule', null, 60, 60, '2027-03-26', false, 'https://inspiria.edu.in'),
('evt-alumni-ds-apr', '2027-04-15T12:00:00Z', true, 'Alumni Talk — Data Science Track', 'Data Science alumnus discusses analytics portfolios, internships, and ML projects.', 'Seminar Hall, Inspiria', '2027-04-15', '15 Apr 2027', 'Guest talk from Data Science alumni', 'Alumni Talk', 'Proposed', 'BSc Data Science & AI/ML', null, null, 100, 100, '2027-04-13', false, 'https://inspiria.edu.in'),
('evt-crime-branch-may', '2027-05-17T12:00:00Z', true, 'Guest Lecture by the Crime Branch', 'Cyber forensics and digital safety awareness session. Speaker details cleared by Faculty Advisor prior to announcement.', 'Auditorium, Inspiria', '2027-05-21', '17–21 May 2027', 'Guest lecture', 'Technical', 'Proposed', 'Cyber Security & All Computing Batches', 'Overlaps practical exams (17–20 May); confirm date', null, 150, 150, '2027-05-14', false, 'https://inspiria.edu.in'),
('evt-dev-tools-jun', '2027-06-01T12:00:00Z', true, 'Developer Tools Workshop', 'Practical 4-day bootcamp covering Git, VS Code, browser DevTools, and modern deployment.', 'Computer Labs, Inspiria', '2027-06-04', '1–4 Jun 2027', 'Workshop, Web Development', 'Web Development', 'Proposed', 'All Computing Students', 'After exams; check student availability', null, 70, 70, '2027-05-29', false, 'https://inspiria.edu.in'),
('evt-technical-hunt', '2027-02-20T12:00:00Z', true, 'Technical Hunt', 'Campus-wide tech treasure hunt combining debugging clues, QR puzzles, and CS trivia.', 'Inspiria Campus', '2027-02-20', 'Feb 2027 (Proposed)', 'Fun event, Technical', 'Technical', 'Proposed', 'All Years', null, null, 80, 80, '2027-02-18', true, 'https://inspiria.edu.in'),
('evt-styled-css', '2027-01-18T12:00:00Z', true, 'Styled CSS Workshop', 'Hands-on CSS Flexbox, Grid, and responsive UI styling session for beginners.', 'Lab 1, Inspiria', '2027-01-18', 'Jan 2027 (Proposed)', 'Workshop, Web Development', 'Web Development', 'Proposed', 'Years 1 & 2', null, null, 60, 60, '2027-01-16', false, 'https://inspiria.edu.in')
on conflict (source_key) do nothing;

insert into public.notices
(id, title, posted_on, category, body, attachment_label, pinned, expires_on, status, author, approver)
values ('not-school-hackathon', 'School Hackathon (Classes 11 & 12) — Registration Open', '2026-11-24', 'Deadline', 'Registrations for the 12–13 December School Hackathon are open via the official Inspiria portal. Visiting school teams must complete registration by 10 December 2026.', 'School_Hackathon_Guidelines.pdf', true, '2026-12-14', 'Approved', 'Publicity Committee', 'Faculty Advisor'),
('not-incode-save-date', 'InCode 2027 Annual Tech Fest Dates Confirmed', '2026-11-22', 'Event', 'Mark your calendars: InCode 2027 will take place on 28–29 January 2027 at Inspiria Knowledge Campus. Track details and volunteer sign-ups will open in early January.', null, false, '2027-01-30', 'Approved', 'Secretary', 'Club Chair'),
('not-ideas-call', 'Bring One Idea — Spring 2027 Workshop Proposals', '2026-11-21', 'General', 'Students from BCA, Data Science, AI & ML, and Cyber Security can now submit workshop and challenge proposals for the Spring 2027 calendar using our Google Form.', null, false, '2027-02-15', 'Approved', 'Program Committee', 'Faculty Advisor'),
('not-sfd-recap', 'Software Freedom Day ("Merge to Main") Photos Published', '2026-10-02', 'Result', 'Consent-verified photos from the 24 September Software Freedom Day session are now live in the Event Gallery.', null, false, '2027-03-01', 'Approved', 'Publicity Committee', 'Faculty Advisor'),
('not-draft-webel', 'Webel IT Expert Lecture — Room & Speaker Confirmation', '2026-11-26', 'Event', 'Pending Faculty Advisor clearance for outside speaker details and auditorium slot in the 1st week of December.', null, false, '2026-12-10', 'Pending', 'Program Committee', null),
('not-expired-sample', 'September Investiture Ceremony Call', '2026-09-18', 'General', 'Archived notice from September 2026.', null, false, '2026-09-25', 'Approved', 'Secretary', 'Faculty Advisor')
on conflict (id) do nothing;

