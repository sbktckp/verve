-- Rename "AV Sports Club" to "AV Sports Arena" and flesh out the copy for
-- the Campus 25 run/sports day event.

update public.runs
set description = 'The run will begin at Campus 25 and conclude at AV Sports Arena. After the run, participants can choose to take part in one of three sports: Pickleball, Football, or Cricket. The event brings together running and recreational sports, giving the Verve community a chance to stay active, meet new people, and enjoy a fun session beyond the usual run. Blend Coffee is joining as the hydration partner, and Verve runners get access to a special discounted menu, available exclusively for participants after the run.'
where id = 'verve-turf-social';

update public.announcements
set
  body = 'The run begins at Campus 25 and concludes at AV Sports Arena. After the run, participants can choose to take part in one of three sports: Pickleball, Football, or Cricket. The event brings together running and recreational sports, giving the Verve community a chance to stay active, meet new people, and enjoy a fun session beyond the usual run.',
  meta = jsonb_set(meta, '{endPoint}', '"AV Sports Arena"')
where kind = 'event' and slug = 'campus-25-sports-day';

update public.announcements
set meta = jsonb_set(
  meta,
  '{sponsor,detail}',
  '"Blend Coffee is joining us as the hydration partner for the run. Verve runners will also get access to a special discounted menu, available exclusively for participants after the run."'
)
where kind = 'event' and slug = 'campus-25-sports-day';
