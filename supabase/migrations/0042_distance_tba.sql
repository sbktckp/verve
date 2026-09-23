-- 0 = distance TBA, mirroring the existing fee_inr=0 "free" convention.
-- The app hides the distance badge/text whenever it's 0 (see RunCard,
-- RunDetail, opengraph-image).
update public.runs
set distance_km = 0
where id = 'verve-turf-social-2';
