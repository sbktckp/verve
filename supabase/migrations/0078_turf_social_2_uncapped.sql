-- Verve Turf Social 2.0: lift the 80-seat cap. The database still wants a
-- number, so spots_total becomes 1000 (the app treats >= 500 as "uncapped" and
-- never shows a seat count). The ₹149 tier now runs to the same ceiling, so
-- every seat after the first 60 stays at ₹149.
-- Registration still closes 2 hours after starts_at (2 Oct, 6:00 PM IST) via the
-- trigger from 0069.
update public.runs
set
  spots_total = 1000,
  price_tiers = '[
    {"upTo": 20, "fee": 99},
    {"upTo": 60, "fee": 129},
    {"upTo": 1000, "fee": 149}
  ]'::jsonb
where id = 'verve-turf-social-2';
