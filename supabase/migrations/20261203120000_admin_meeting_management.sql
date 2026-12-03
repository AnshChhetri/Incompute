alter table public.meeting_minutes add column if not exists minutes_pdf_path text;
grant insert, update, delete on public.meeting_minutes to authenticated;
drop policy if exists "Only site admins can view meeting minutes" on public.meeting_minutes;
create policy "Only site admins can view meeting minutes" on public.meeting_minutes for select to authenticated using ((select private.is_site_admin()));
drop policy if exists "Site admins can create meeting minutes" on public.meeting_minutes;
create policy "Site admins can create meeting minutes" on public.meeting_minutes for insert to authenticated with check ((select private.is_site_admin()));
drop policy if exists "Site admins can edit meeting minutes" on public.meeting_minutes;
create policy "Site admins can edit meeting minutes" on public.meeting_minutes for update to authenticated using ((select private.is_site_admin())) with check ((select private.is_site_admin()));
drop policy if exists "Site admins can delete meeting minutes" on public.meeting_minutes;
create policy "Site admins can delete meeting minutes" on public.meeting_minutes for delete to authenticated using ((select private.is_site_admin()));

create table if not exists public.meeting_page_settings (
  singleton boolean primary key default true check (singleton),
  next_meeting_date date,
  note text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.meeting_page_settings enable row level security;
grant select, insert, update on public.meeting_page_settings to authenticated;
drop policy if exists "Site admins manage meeting page settings" on public.meeting_page_settings;
create policy "Site admins manage meeting page settings" on public.meeting_page_settings for all to authenticated using ((select private.is_site_admin())) with check ((select private.is_site_admin()));
insert into public.meeting_page_settings (singleton, next_meeting_date, note) values (true, null, 'Charter requires the Executive Committee to meet at least once a month.') on conflict (singleton) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('meeting-minutes', 'meeting-minutes', false, 10485760, array['application/pdf']) on conflict (id) do update set public = false, file_size_limit = 10485760, allowed_mime_types = array['application/pdf'];
drop policy if exists "Site admins read meeting PDFs" on storage.objects;
create policy "Site admins read meeting PDFs" on storage.objects for select to authenticated using (bucket_id = 'meeting-minutes' and (select private.is_site_admin()));
drop policy if exists "Site admins upload meeting PDFs" on storage.objects;
create policy "Site admins upload meeting PDFs" on storage.objects for insert to authenticated with check (bucket_id = 'meeting-minutes' and (select private.is_site_admin()));
drop policy if exists "Site admins update meeting PDFs" on storage.objects;
create policy "Site admins update meeting PDFs" on storage.objects for update to authenticated using (bucket_id = 'meeting-minutes' and (select private.is_site_admin())) with check (bucket_id = 'meeting-minutes' and (select private.is_site_admin()));
drop policy if exists "Site admins delete meeting PDFs" on storage.objects;
create policy "Site admins delete meeting PDFs" on storage.objects for delete to authenticated using (bucket_id = 'meeting-minutes' and (select private.is_site_admin()));
