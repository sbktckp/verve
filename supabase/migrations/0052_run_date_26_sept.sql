-- Correction to 0051: the run is on 26 Sept, not 26 Oct.
update public.runs
set date = '2026-09-26',
    starts_at = '2026-09-26 17:00:00+05:30'
where id = 'coming-soon-oct-27';
