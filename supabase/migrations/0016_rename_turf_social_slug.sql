update public.registrations
set run_id = 'verve-turf-social'
where run_id = 'verve-turf-reborn';

update public.runs
set id = 'verve-turf-social'
where id = 'verve-turf-reborn';
