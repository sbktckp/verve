-- New evening run on 27 Oct starting from Dutee Chand Athletics Stadium.
-- Other details (name, poster, time, distance) still to be announced.
-- Registration opens at midnight IST tonight (24 Sept 12:00 AM).
insert into public.runs (
  id, title, date, time, location, distance_km, fee_inr, spots_total,
  description, pace, image, price_tiers, registration_opens_at
) values (
  'coming-soon-oct-27',
  'Coming Soon',
  '2026-10-27',
  'Evening, time announced soon',
  'Dutee Chand Athletics Stadium',
  5,
  99,
  80,
  'Full details drop soon. The run starts from Dutee Chand Athletics Stadium on the evening of 27 Oct. Early bird is ₹99 for the first 30 seats, then ₹129, then ₹149.',
  'TBA',
  'sunrise',
  '[
    {"upTo": 30, "fee": 99},
    {"upTo": 60, "fee": 129},
    {"upTo": 80, "fee": 149}
  ]'::jsonb,
  '2026-09-24 00:00:00+05:30'
);
