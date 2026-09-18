-- Private test runs for verifying the QR / manual bib check-in flow
-- end-to-end without exposing anything to the public community.

-- `visible_to_email`, when set, restricts a run to a single account: the
-- app filters it out of `getRuns`/`getRun` for everyone else (see
-- src/lib/supabase/queries.ts) while admins still see every run so they
-- can manage/scan it. Left null, a run behaves exactly as before.
alter table public.runs add column visible_to_email text;

-- Registrations are unique per (run_id, user_id), so "a few tickets to
-- test with" means a few small private runs rather than a few rows on one
-- run — each is its own bib/QR pair the tester can start and finish
-- independently.
insert into public.runs (
  id, title, date, time, location, distance_km, fee_inr, spots_total,
  description, pace, image, visible_to_email
) values
  (
    'scan-test-1',
    'Scan Test #1 (Private)',
    current_date + interval '2 days',
    '6:00 AM',
    'Verve HQ',
    5,
    0,
    5,
    'Internal test ticket for verifying QR/bib check-in. Not a real event.',
    'Any pace',
    'sunrise',
    'sbktckp@gmail.com'
  ),
  (
    'scan-test-2',
    'Scan Test #2 (Private)',
    current_date + interval '2 days',
    '6:00 AM',
    'Verve HQ',
    5,
    0,
    5,
    'Internal test ticket for verifying QR/bib check-in. Not a real event.',
    'Any pace',
    'sunrise',
    'sbktckp@gmail.com'
  ),
  (
    'scan-test-3',
    'Scan Test #3 (Private)',
    current_date + interval '2 days',
    '6:00 AM',
    'Verve HQ',
    5,
    0,
    5,
    'Internal test ticket for verifying QR/bib check-in. Not a real event.',
    'Any pace',
    'sunrise',
    'sbktckp@gmail.com'
  )
on conflict (id) do nothing;

-- Issue one ticket per test run to sbktckp@gmail.com, if that account has
-- already signed in at least once (auth.users only has a row once they
-- have). Safe no-op otherwise — rerun this block once they've signed up.
do $$
declare
  tester_id uuid;
begin
  select id into tester_id from auth.users where email = 'sbktckp@gmail.com';
  if tester_id is not null then
    insert into public.registrations (run_id, user_id, user_email, bib_number, paid)
    values
      ('scan-test-1', tester_id, 'sbktckp@gmail.com', 'T-101', true),
      ('scan-test-2', tester_id, 'sbktckp@gmail.com', 'T-102', true),
      ('scan-test-3', tester_id, 'sbktckp@gmail.com', 'T-103', true)
    on conflict (run_id, user_id) do nothing;
  end if;
end $$;
