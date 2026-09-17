alter table public.runs
  add column more_info_url text;

update public.runs
set
  description = 'The run will begin at Campus 25 and end at AV Sports Club, followed by a choice of Pickleball, Football, or Cricket for participants. The event is a chance to run, play, meet new people, and spend time with the Verve community. Blend Coffee, our hydration partner, will also be offering a special discounted menu exclusively for Verve runners after the run.'
where id = 'verve-turf-reborn';
