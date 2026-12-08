-- Verve Vayun uses its poster as the run image, like every other run.
-- (The page still recognises it as the festive run by its id.)
update public.runs
   set image = '/events/verve-vayun.jpg'
 where id = 'christmas-run';
