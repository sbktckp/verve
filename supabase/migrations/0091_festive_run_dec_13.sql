-- The festive duo run now has a date: 13 December. Time and place still TBA.
update public.runs
   set date = '2026-12-13',
       date_tba = false,
       description = 'Something festive is coming on 13 December, and it''s a duo thing: one ticket covers you and your plus-one. You get festive wristbands, the run itself, tiramisu at the finish and a whole lot of fun. Only 80 runners make it in. The first 60 early bird seats are ₹199 for two, then the price goes up. Registrations open at midnight tonight. Time and place drop soon.'
 where id = 'christmas-run';
