-- Keep fee details out of the 27 Oct run description until announced.
update public.runs
set description = 'Full details drop soon. The run starts from Dutee Chand Athletics Stadium on the evening of 27 Oct.'
where id = 'coming-soon-oct-27';
