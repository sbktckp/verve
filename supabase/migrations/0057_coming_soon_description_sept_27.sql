-- Fix the coming-soon run description: the run is on the evening of 27 Sept.
update public.runs
set description = 'Full details drop soon. The run starts from Dutee Chand Athletics Stadium on the evening of 27 Sept.'
where id = 'coming-soon-oct-27';
