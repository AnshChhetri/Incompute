alter table public.events
  add column if not exists event_blog text;

alter table public.events
  drop constraint if exists events_event_blog_length_check;
alter table public.events
  add constraint events_event_blog_length_check
  check (event_blog is null or char_length(event_blog) <= 10000);

create or replace function public.apply_event_visibility_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  normalized_status text := lower(btrim(coalesce(new.status, '')));
  validate_held_details boolean := false;
begin
  if tg_op = 'INSERT' then
    validate_held_details := true;
  else
    validate_held_details :=
      old.status is distinct from new.status
      or old.event_blog is distinct from new.event_blog
      or old.gallery_url is distinct from new.gallery_url;
  end if;

  if normalized_status = 'proposed' then
    new.is_published := true;
  elsif normalized_status = 'in progress' then
    new.is_published := false;
  elsif normalized_status = 'held' then
    if validate_held_details and (
      nullif(btrim(new.event_blog), '') is null
      or nullif(btrim(new.gallery_url), '') is null
    ) then
      raise exception using
        errcode = '23514',
        message = 'Held events require an event recap and a public photos-folder URL.';
    end if;
    new.is_published := true;
  end if;

  return new;
end;
$$;

drop trigger if exists events_apply_visibility_rules on public.events;
create trigger events_apply_visibility_rules
  before insert or update on public.events
  for each row execute function public.apply_event_visibility_rules();

update public.events
set is_published = case lower(btrim(status))
  when 'proposed' then true
  when 'in progress' then false
  when 'held' then true
  else is_published
end;

create table if not exists public.club_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique check (
    email = lower(btrim(email))
    and email ~ '^[^[:space:]@]+@inspiria[.]edu[.]in$'
  ),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  department text not null check (department in ('BCA', 'BSc Data Science', 'AI & ML')),
  created_at timestamptz not null default now()
);

alter table public.club_members enable row level security;
revoke all on public.club_members from public, anon, authenticated;
grant select on public.club_members to authenticated;

drop policy if exists "Members and site admins can view club members" on public.club_members;
create policy "Members and site admins can view club members"
  on public.club_members for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_site_admin()));

create or replace function private.is_club_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.club_members
    where user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_club_member() from public, anon;
grant execute on function private.is_club_member() to authenticated;

drop policy if exists "Only site admins can view meeting minutes" on public.meeting_minutes;
drop policy if exists "Members and site admins can view meeting minutes" on public.meeting_minutes;
create policy "Members and site admins can view meeting minutes"
  on public.meeting_minutes for select to authenticated
  using ((select private.is_site_admin()) or (select private.is_club_member()));

drop policy if exists "Members can view meeting page settings" on public.meeting_page_settings;
create policy "Members can view meeting page settings"
  on public.meeting_page_settings for select to authenticated
  using ((select private.is_site_admin()) or (select private.is_club_member()));

drop policy if exists "Site admins read meeting PDFs" on storage.objects;
drop policy if exists "Members and site admins read meeting PDFs" on storage.objects;
create policy "Members and site admins read meeting PDFs"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'meeting-minutes'
    and ((select private.is_site_admin()) or (select private.is_club_member()))
  );

notify pgrst, 'reload schema';
