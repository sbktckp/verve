-- The Christmas run's name isn't decided yet: show it as "Coming Soon" and
-- move it off the jingle-run URL so the placeholder name doesn't leak.
-- Safe to re-key: no registrations or holds exist for it yet.
update public.runs
   set id = 'christmas-run',
       title = 'Coming Soon'
 where id = 'jingle-run'
   and not exists (select 1 from public.registrations where run_id = 'jingle-run')
   and not exists (select 1 from public.seat_holds where run_id = 'jingle-run');
