-- Public, anonymous view of the optional mental health ratings for a run:
-- only a count per score, never who gave it. The definer logic lives in
-- private (same pattern as 0064); public is a thin SECURITY INVOKER wrapper.
create function private.run_rating_counts(p_run_id text)
returns table(rating integer, n integer)
language sql stable security definer set search_path = public as $$
  select mental_health_rating::integer, count(*)::integer
    from registrations
   where run_id = p_run_id
     and mental_health_rating is not null
     and not hidden
   group by mental_health_rating
$$;

revoke all on function private.run_rating_counts(text) from public;
grant execute on function private.run_rating_counts(text) to anon, authenticated, service_role;

create function public.run_rating_counts(p_run_id text)
returns table(rating integer, n integer)
language sql stable security invoker set search_path = public as $$
  select * from private.run_rating_counts(p_run_id)
$$;

revoke all on function public.run_rating_counts(text) from public;
grant execute on function public.run_rating_counts(text) to anon, authenticated, service_role;
