-- Record what each runner actually paid.
--
-- Ticket prices step up as seats fill (see reserve_seat), and the price is
-- locked when a runner claims their seat, so two people who pay a minute apart
-- can legitimately pay different amounts. Until now the registration only kept
-- the Razorpay ids, so the receipt email printed the run's *current* price,
-- which is wrong whenever payments finish in a different order than seats were
-- claimed. Nullable on purpose: older registrations and free RSVPs have no
-- amount to record.
alter table public.registrations
  add column if not exists amount_paid_inr integer
  check (amount_paid_inr is null or amount_paid_inr >= 0);
