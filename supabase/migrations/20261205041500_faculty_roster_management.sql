create table if not exists public.faculty_profiles (
  id text primary key,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  role text not null check (char_length(btrim(role)) between 1 and 120),
  course text check (course is null or char_length(course) <= 160),
  bio text check (bio is null or char_length(bio) <= 2000),
  photo_url text check (photo_url is null or char_length(photo_url) <= 500),
  sort_order integer not null default 0
);

alter table public.faculty_profiles enable row level security;
revoke all on public.faculty_profiles from public, anon, authenticated;
grant select on public.faculty_profiles to anon, authenticated;
grant insert, update, delete on public.faculty_profiles to authenticated;

drop policy if exists "Anyone can view faculty profiles" on public.faculty_profiles;
create policy "Anyone can view faculty profiles"
  on public.faculty_profiles for select to anon, authenticated
  using (true);

drop policy if exists "Site admins manage faculty profiles" on public.faculty_profiles;
create policy "Site admins manage faculty profiles"
  on public.faculty_profiles for all to authenticated
  using ((select private.is_site_admin()))
  with check ((select private.is_site_admin()));

insert into public.faculty_profiles
  (id, name, role, course, bio, photo_url, sort_order)
values
  (
    'tm-hod',
    'Dr. Partha Sarathi Chakraborty',
    'Faculty Advisor · Head of School',
    'School of Computer Science & Application',
    'Ph.D. CSE (IIT Patna), 17+ years teaching experience. Specialises in Cybersecurity, AI/ML, and NLP. Guides club charter alignment, academic scheduling, and official university approvals.',
    '/team/dr-partha.jpg',
    0
  ),
  (
    'tm-faculty-1',
    'Mr. Jyotirmoi Biswakarma',
    'Faculty Advisor · Assistant Professor',
    'School of Computer Application',
    'M.Sc. Computational Science (Data Science, BHU). Expertise in Python, Java, Web Development, and Data Analysis. Reviews technical event plans and lab allocations.',
    '/team/mr-jyotirmoi.jpg',
    1
  ),
  (
    'tm-aritra',
    'Mr. Aritra Dey',
    'Faculty Advisor · Assistant Professor',
    'School of Computer Science',
    'M.Tech/B.Tech Computer Science. Supports responsibility allocation, semester action plans, and student leadership reviews.',
    '/team/mr-aritra.jpg',
    2
  ),
  (
    'tm-observer',
    'Mrityunjay Kumar',
    'Faculty Observer',
    null,
    null,
    null,
    3
  )
on conflict (id) do nothing;

notify pgrst, 'reload schema';
