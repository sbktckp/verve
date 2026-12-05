-- Shake Out Run: free 5 km run on 6 Dec 2026, Campus 3, 7:30 AM.
-- spots_total 1000 = uncapped in the app (>= 500 never shows a seat count).
insert into public.runs (
  id, title, date, time, location, distance_km, fee_inr, spots_total,
  description, pace, image, price_tiers, starts_at
) values (
  'shake-out-run',
  'Shake Out Run',
  '2026-12-06',
  '7:30 AM',
  'Campus 3',
  5,
  0,
  1000,
  'An easy 5 km shake out run. Meet at Campus 3, flag-off 7:30 AM. Free to join, just lock in your spot.',
  'Easy',
  'sunrise',
  '[]'::jsonb,
  '2026-12-06 07:30:00+05:30'
);
