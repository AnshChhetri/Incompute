
create table if not exists public.event_ideas (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null default 'Technical',
  preferred_month text not null default 'Upcoming Semester',
  audience text not null default 'All Computing Students',
  description text not null,
  status text not null default 'New' check (status in ('New', 'Under review', 'Planned', 'Not now')),
  votes integer not null default 0 check (votes >= 0),
  wants_to_help boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.event_ideas enable row level security;
grant execute on function private.is_site_admin() to anon, authenticated;
grant select on public.event_ideas to anon, authenticated;
grant insert (title, type, preferred_month, audience, description, wants_to_help) on public.event_ideas to anon, authenticated;
grant update (votes, status) on public.event_ideas to anon, authenticated;
grant delete on public.event_ideas to authenticated;

create policy "Public can read active ideas" on public.event_ideas
  for select to anon, authenticated using (status in ('Under review', 'Planned'));
create policy "Site admins can read all ideas" on public.event_ideas
  for select to authenticated using ((select private.is_site_admin()));
create policy "Public can submit new ideas" on public.event_ideas
  for insert to anon, authenticated with check (status = 'New' and votes = 0);
create policy "Public can vote for active ideas" on public.event_ideas
  for update to anon, authenticated
  using (status in ('Under review', 'Planned'))
  with check (status in ('Under review', 'Planned'));
create policy "Site admins can moderate ideas" on public.event_ideas
  for update to authenticated
  using ((select private.is_site_admin()))
  with check ((select private.is_site_admin()));
create policy "Site admins can delete ideas" on public.event_ideas
  for delete to authenticated using ((select private.is_site_admin()));

create or replace function private.guard_event_idea_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if private.is_site_admin() then
    return new;
  end if;

  if new.title is distinct from old.title
    or new.type is distinct from old.type
    or new.preferred_month is distinct from old.preferred_month
    or new.audience is distinct from old.audience
    or new.description is distinct from old.description
    or new.status is distinct from old.status
    or new.wants_to_help is distinct from old.wants_to_help
    or new.created_at is distinct from old.created_at
    or new.votes <> old.votes + 1 then
    raise exception 'Public users may only add one vote to an active idea';
  end if;

  return new;
end;
$function$;
revoke all on function private.guard_event_idea_update() from public, anon, authenticated;
create trigger guard_event_idea_update
before update on public.event_ideas
for each row execute function private.guard_event_idea_update();

create or replace function public.vote_event_idea(p_idea_id uuid)
returns integer
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  updated_votes integer;
begin
  update public.event_ideas
  set votes = votes + 1
  where id = p_idea_id and status in ('Under review', 'Planned')
  returning votes into updated_votes;

  return updated_votes;
end;
$function$;
revoke all on function public.vote_event_idea(uuid) from public;
grant execute on function public.vote_event_idea(uuid) to anon, authenticated;

insert into public.event_ideas (title, type, preferred_month, audience, description, status, votes, wants_to_help)
values
('Technical Hunt', 'Technical', 'February 2027', 'All Computing Students (Years 1–4)', 'A campus-wide technical treasure hunt where teams solve coding riddles, debug snippets, and race across checkpoints.', 'Planned', 18, true),
('Styled CSS Workshop', 'Web Development', 'January 2027', '1st & 2nd Year Students', 'Beginner-friendly workshop on responsive layouts, Flexbox, CSS Grid, and clean dark/light mode theming.', 'Planned', 14, true)
on conflict do nothing;

