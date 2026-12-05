-- Shake Out Run location: Campus 3, KIIT.
update public.runs
   set location = 'Campus 3, KIIT',
       description = replace(description, 'Meet at Campus 3,', 'Meet at Campus 3, KIIT,')
 where id = 'shake-out-run';
