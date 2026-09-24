-- Make Sunset On Track free. The site already treats fee_inr = 0 as a free
-- RSVP run (no payment step), so only the run row and its announcement change.
update public.runs
set fee_inr = 0, price_tiers = '[]'::jsonb
where id = 'sunset-on-track';

update public.announcements
set title = 'Sunset On Track is on 26 Sept, and it is free',
    body = 'Sunset On Track: evening run on 26 Sept, 5 PM, starting from Dutee Chand Athletics Stadium. It is free, just lock in your spot on the Runs page.'
where title = 'Sunset On Track is on 26 Sept, flat ₹49';
