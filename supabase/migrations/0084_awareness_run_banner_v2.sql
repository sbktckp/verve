-- New banner for the Mental Health Awareness Run (spelling fixed on the poster).
-- New filename so cached copies of the old poster don't show.
update public.runs
   set image = '/events/mental-health-awareness-run-v2.jpg'
 where id = 'mental-health-awareness-run';
