-- FOMO copy: only the first 30 get the early bird price; no mention of the
-- later tier prices.
update public.runs
set description = 'Verve Turf Social 2.0 is loading. Location drops soon, then it''s straight to AV Sports Arena for the real main event: football, pickleball, and cricket, no cap. Only the first 30 early birds lock in ₹99. Once those 30 seats are gone, this price is gone for good. Blink and you''re watching it from the sidelines, so don''t sleep on it.'
where id = 'verve-turf-social-2';
