-- Automatic tiered pricing: fee steps up as spots fill, computed from
-- spots_taken in the app layer (see currentFee in src/lib/mappers.ts).
-- Falls back to the flat fee_inr for any run with no tiers set.
alter table public.runs
  add column price_tiers jsonb not null default '[]'::jsonb;

-- New run: details (name, poster, time) still to be announced, so it's
-- listed as "Coming Soon" for now. Early bird pricing opens immediately.
insert into public.runs (
  id, title, date, time, location, distance_km, fee_inr, spots_total,
  description, pace, image, price_tiers
) values (
  'coming-soon-oct-2',
  'Coming Soon',
  '2026-10-02',
  'Time announced soon',
  'Location announced soon',
  5,
  99,
  80,
  'Full details drop soon. Early bird pricing is live now; grab a spot before it steps up.',
  'TBA',
  'sunrise',
  '[
    {"upTo": 30, "fee": 99},
    {"upTo": 60, "fee": 129},
    {"upTo": 70, "fee": 149},
    {"upTo": 80, "fee": 149}
  ]'::jsonb
);
