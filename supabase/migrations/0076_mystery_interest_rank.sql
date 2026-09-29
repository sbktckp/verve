-- Lets the caller see their own queue position ("you're #N in line")
-- without a select policy that would expose everyone else's rows.
create function public.mystery_interest_rank()
returns integer
language sql
security definer
set search_path = public
stable
as $$
  select ranked.rank::int
  from (
    select user_id, row_number() over (order by created_at asc) as rank
    from public.mystery_interest
  ) ranked
  where ranked.user_id = auth.uid();
$$;

grant execute on function public.mystery_interest_rank() to authenticated;
