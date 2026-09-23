-- Registration/payment stays gated until this timestamp, enforced both in
-- the UI (countdown + disabled button) and server-side in
-- /api/payments/create-order. Null = open immediately, so existing runs are
-- unaffected.
alter table public.runs
  add column registration_opens_at timestamptz;

update public.runs
set
  registration_opens_at = '2026-09-23 23:00:00+05:30',
  distance_km = 3,
  description = 'Full details drop soon. Early bird opens at 11 PM IST on 23 Sept: ₹99 for the first 30 seats, then ₹129 for the next 30, ₹149 for the next 10, and ₹149 for the final 10 (depending on how the crowd responds).'
where id = 'coming-soon-oct-2';
