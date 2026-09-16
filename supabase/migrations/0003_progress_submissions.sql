-- Manual progress verification: until Strava is actually integrated,
-- runners upload a screenshot of their Strava stats and the Verve team
-- verifies it, then enters the real numbers into strava_activities
-- (already-existing table) so the rest of the app (stats, leaderboard,
-- insights) picks it up automatically.

create table public.progress_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  image_path text not null,
  note text,
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

alter table public.progress_submissions enable row level security;

create policy "Users can read their own submissions"
  on public.progress_submissions for select
  using (auth.uid() = user_id);

create policy "Users can submit their own progress"
  on public.progress_submissions for insert
  with check (auth.uid() = user_id);

-- Storage bucket for the uploaded screenshots. Private: each user can
-- only write/read under their own user-id folder. The Verve team reviews
-- submissions and updates status/strava_activities via the Supabase
-- dashboard (service role bypasses these policies).
insert into storage.buckets (id, name, public)
values ('progress-screenshots', 'progress-screenshots', false)
on conflict (id) do nothing;

create policy "Users can upload their own progress screenshots"
  on storage.objects for insert
  with check (
    bucket_id = 'progress-screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can read their own progress screenshots"
  on storage.objects for select
  using (
    bucket_id = 'progress-screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
