-- Public directory of everyone who showed up at a run (checked in), with
-- their result if they finished. Not security_invoker, for the same reason
-- as runs_with_spots/leaderboard: registrations rows are RLS-private, so
-- this view is the only thing that exposes them, and it deliberately limits
-- itself to name, run and timing. No email, no payment.
-- Private test runs (visible_to_email) are excluded.
create view public.run_directory as
select
  reg.id as registration_id,
  reg.user_id,
  p.name,
  r.id as run_id,
  r.title as run_title,
  r.distance_km,
  reg.checked_in_at,
  case
    when reg.started_at is not null and reg.finished_at is not null
      then extract(epoch from (reg.finished_at - reg.started_at))::int
  end as elapsed_seconds
from public.registrations reg
join public.runs r on r.id = reg.run_id
join public.profiles p on p.id = reg.user_id
where reg.checked_in_at is not null
  and r.visible_to_email is null;

grant select on public.run_directory to anon, authenticated;
