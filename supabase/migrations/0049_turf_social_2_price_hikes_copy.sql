-- Only the first 30 early birds get the special price; then it hikes.
update public.runs
set description = 'Verve Turf Social 2.0 is loading. Location drops soon, then it''s straight to AV Sports Arena for the real main event: football, pickleball, and cricket, no cap. Only the first 30 early birds get this special ₹99 price, then the price hikes. Miss it and you''re paying more to watch from the sidelines, so lock in before it''s not funny anymore.'
where id = 'verve-turf-social-2';
