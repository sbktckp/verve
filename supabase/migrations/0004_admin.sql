-- Admin allowlist + access for reviewing progress submissions and
-- entering verified Strava stats on a runner's behalf.

create table public.admins (
  email text primary key
);

alter table public.admins enable row level security;

create policy "Authenticated users can check the admin list"
  on public.admins for select
  to authenticated
  using (true);

-- Admin emails are not committed. Add each admin once in the Supabase SQL
-- editor:  insert into public.admins (email) values ('you@example.com');
-- and list the same addresses in the ADMIN_EMAILS environment variable.

create function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admins where email = auth.jwt() ->> 'email'
  );
$$;

-- Denormalized so the admin dashboard can show who submitted without
-- needing service-role access to auth.users.
alter table public.progress_submissions add column user_email text;

create policy "Admins can read every submission"
  on public.progress_submissions for select
  using (public.is_admin());

create policy "Admins can update submissions"
  on public.progress_submissions for update
  using (public.is_admin());

create policy "Admins can read every progress screenshot"
  on storage.objects for select
  using (bucket_id = 'progress-screenshots' and public.is_admin());

create policy "Admins can enter verified activities for any runner"
  on public.strava_activities for insert
  with check (public.is_admin());

create policy "Admins can edit verified activities"
  on public.strava_activities for update
  using (public.is_admin());
