-- Flag-off moved from 6:30 AM to 6:00 AM for the Mental Health Awareness Run.
update public.runs
   set time = '6:00 AM',
       starts_at = '2026-10-10 06:00:00+05:30',
       description = replace(description, 'flag-off 6:30 AM', 'flag-off 6:00 AM')
 where id = 'mental-health-awareness-run';
