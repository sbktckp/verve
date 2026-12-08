-- Festive duo run: details from the poster, and the real price split.
-- Seats are counted in runners (a duo takes 2):
--   first 50 runners (25 duo tickets) ₹199 for two, early bird
--   last 30 runners (15 duo tickets) ₹249 for two, hidden tier
-- 80 runners in all = 40 duo tickets.
-- 13 Dec 2026, 8:30 AM IST, Campus 25. A quick 5K, with Chaska and Vāyun.
update public.runs
   set price_tiers = '[
         {"upTo": 50, "fee": 199},
         {"upTo": 80, "fee": 249, "hidden": true}
       ]'::jsonb,
       spots_total = 80,
       "time" = '8:30 AM',
       starts_at = '2026-12-13 08:30:00+05:30',
       location = 'Campus 25',
       distance_km = 5,
       collaborator = 'Chaska × Vāyun',
       description = 'Bring your +1 for a quick 5K with Verve. One ticket covers you and your plus-one. You get exclusive Verve duo wristbands, free tiramisu for everyone, free Red Bull to give you wings, post-run games and prizes, and a social media contest. Only 40 duo tickets: the first 25 are ₹199 for two, then the price goes up. Sunday 13 December, 8:30 AM at Campus 25.'
 where id = 'christmas-run';
