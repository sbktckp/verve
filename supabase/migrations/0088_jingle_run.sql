-- The Jingle Run: Verve's Christmas run, duo tickets only.
-- 80 runners = 40 duos. Price is per duo:
--   first 60 seats (30 duos) ₹199 early bird,
--   last 20 seats (10 duos)  ₹249 — hidden tier, the site only hints at a hike.
-- Registration opens at midnight IST, 8 Dec 2026. Date/time/place drop later.
insert into public.runs (
  id, title, date, time, location, distance_km, fee_inr, spots_total,
  description, pace, image, price_tiers, registration_opens_at, pair_only
) values (
  'jingle-run',
  'The Jingle Run',
  '2026-12-25',
  'Time announced soon',
  'Location announced soon',
  0,
  199,
  80,
  'Verve''s Christmas run is here, and it''s a duo thing: one ticket covers you and your plus-one. You get festive wristbands, the run itself, tiramisu at the finish and a whole lot of fun. Only 80 runners make it in. The first 60 early bird seats are ₹199 for two, then the price goes up. Registrations open at midnight tonight.',
  'TBA',
  'christmas',
  '[
    {"upTo": 60, "fee": 199},
    {"upTo": 80, "fee": 249, "hidden": true}
  ]'::jsonb,
  '2026-12-08 00:00:00+05:30',
  true
);
