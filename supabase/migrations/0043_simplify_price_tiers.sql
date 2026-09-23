-- Simplify to exactly the 3 stated tiers (the earlier 4th tier duplicated
-- the 3rd's price and was redundant). Behavior is unchanged: 99 for the
-- first 30, 129 for the next 30, 149 for the rest up to the 80-spot cap.
update public.runs
set price_tiers = '[
  {"upTo": 30, "fee": 99},
  {"upTo": 60, "fee": 129},
  {"upTo": 80, "fee": 149}
]'::jsonb
where id = 'verve-turf-social-2';
