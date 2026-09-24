-- Link run announcements to their runs so the community feed can show a
-- "View run" button. meta.runId is the runs.id (the /runs/<id> slug).
update public.announcements
set meta = meta || '{"runId": "verve-turf-social-2"}'::jsonb
where title = 'Verve Turf Social 2.0 is on 2 Oct' and meta is not null;

update public.announcements
set meta = meta || '{"runId": "sunset-on-track"}'::jsonb
where title = 'Sunset On Track is on 26 Sept, flat ₹49' and meta is not null;

update public.announcements
set meta = meta || '{"runId": "verve-turf-social"}'::jsonb
where title = 'Run & Sports Day' and meta is not null;
