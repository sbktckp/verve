-- ₹99 for the first 20, ₹129 for the next 40, ₹149 for the last 20.
-- Total cap stays 80.
update public.runs
set
  price_tiers = '[
    {"upTo": 20, "fee": 99},
    {"upTo": 60, "fee": 129},
    {"upTo": 80, "fee": 149}
  ]'::jsonb,
  description = 'Verve Turf Social 2.0 is loading. Location drops soon, then it''s straight to AV Sports Arena for the real main event: football, pickleball, and cricket, no cap. Only the first 20 early birds get this special ₹99 price, then the price hikes. Miss it and you''re paying more to watch from the sidelines, so lock in before it''s not funny anymore.'
where id = 'verve-turf-social-2';
