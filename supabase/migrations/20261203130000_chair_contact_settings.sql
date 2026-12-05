create table if not exists public.site_contact_settings (
  singleton boolean primary key default true check (singleton),
  chair_email text,
  updated_at timestamptz not null default now(),
  constraint site_contact_settings_chair_email_format
    check (
      chair_email is null
      or (
        char_length(chair_email) <= 254
        and
        chair_email = lower(btrim(chair_email))
        and chair_email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
      )
    )
);

alter table public.site_contact_settings enable row level security;
revoke all on public.site_contact_settings from public, anon, authenticated;
grant select on public.site_contact_settings to anon, authenticated;
grant update on public.site_contact_settings to authenticated;

drop policy if exists "Anyone can view public Chair contact" on public.site_contact_settings;
create policy "Anyone can view public Chair contact"
  on public.site_contact_settings for select to anon, authenticated
  using (true);

drop policy if exists "Site admins can update Chair contact" on public.site_contact_settings;
create policy "Site admins can update Chair contact"
  on public.site_contact_settings for update to authenticated
  using ((select private.is_site_admin()))
  with check ((select private.is_site_admin()));

insert into public.site_contact_settings (singleton, chair_email)
values (true, null)
on conflict (singleton) do nothing;

update public.events
set audience = 'BCA, Data Science, AI/ML'
where id in ('evt-sfd-merge-to-main', 'evt-coding-challenge-feb');

update public.events
set audience = 'All Computing Batches'
where id = 'evt-crime-branch-may';

update public.notices
set body = 'Students from BCA, Data Science, and AI & ML can now submit workshop and challenge proposals for the Spring 2027 calendar using our Google Form.'
where id = 'not-ideas-call';
