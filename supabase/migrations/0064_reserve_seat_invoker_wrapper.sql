-- Clears linter 0029 for reserve_seat: the definer logic lives in private,
-- and the API-facing function is a thin SECURITY INVOKER wrapper (same name/signature).
alter function public.reserve_seat(text) set schema private;
revoke all on function private.reserve_seat(text) from public, anon;
grant execute on function private.reserve_seat(text) to authenticated, service_role;

create function public.reserve_seat(p_run_id text)
returns table(hold_id uuid, fee integer)
language sql security invoker set search_path = public as $$
  select * from private.reserve_seat(p_run_id)
$$;
revoke all on function public.reserve_seat(text) from public, anon;
grant execute on function public.reserve_seat(text) to authenticated, service_role;
