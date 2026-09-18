-- Splits "scanned" from "race started": a scan now checks a runner in
-- (ready state) without starting their clock. The clock only starts once
-- an admin explicitly starts the run (or, for a late check-in after the
-- run has already started, immediately on that scan).
alter table public.runs
  add column started_at timestamptz;

alter table public.registrations
  add column checked_in_at timestamptz;

create policy "Admins can update runs for race timing"
  on public.runs for update
  using (public.is_admin());
