create or replace function public.kubo_ping()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) >= 0 from public.alg_progress
$$;

revoke all on function public.kubo_ping() from public;
grant execute on function public.kubo_ping() to anon, authenticated;
