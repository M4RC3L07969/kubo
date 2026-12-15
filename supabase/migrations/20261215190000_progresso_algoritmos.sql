-- kubo: progresso nos algoritmos (F2L, OLL, PLL), uma linha por caso e por pessoa.
--
-- Mesmas regras das sessões e dos tempos:
-- * O dono (user_id) é preenchido pelo próprio banco a partir do login.
-- * Só usuários logados acessam, e só as próprias linhas: ler, criar e alterar.
-- * Nada é apagado pelo app: voltar para "não sei" grava level = 'none'.
-- * updated_at vem do relógio do servidor, e o dono não muda (kubo_touch_row).
-- * Formato conferido no banco e limite de 1.000 casos por pessoa.

create table public.alg_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  case_key text not null check (case_key ~ '^(f2l|oll|oll2|pll):[A-Za-z0-9]{1,8}$'),
  level text not null check (level in ('none', 'learning', 'known')),
  alg text check (alg ~ '^[A-Za-z0-9'' ]{1,300}$'),
  updated_at timestamptz not null default now(),
  primary key (user_id, case_key)
);

create index alg_progress_user_updated_idx on public.alg_progress (user_id, updated_at);

create trigger alg_progress_touch before insert or update on public.alg_progress
  for each row execute function public.kubo_touch_row();

create or replace function public.kubo_enforce_limits()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  over_limit uuid;
begin
  if tg_table_name = 'sessions' then
    select s.user_id into over_limit
      from public.sessions s
      where s.user_id in (select distinct n.user_id from new_rows n)
      group by s.user_id
      having count(*) > 200
      limit 1;
  elsif tg_table_name = 'solves' then
    select s.user_id into over_limit
      from public.solves s
      where s.user_id in (select distinct n.user_id from new_rows n)
      group by s.user_id
      having count(*) > 100000
      limit 1;
  else
    select a.user_id into over_limit
      from public.alg_progress a
      where a.user_id in (select distinct n.user_id from new_rows n)
      group by a.user_id
      having count(*) > 1000
      limit 1;
  end if;
  if over_limit is not null then
    raise exception 'limite de % atingido', tg_table_name;
  end if;
  return null;
end;
$$;

revoke all on function public.kubo_enforce_limits() from public, anon, authenticated;

create trigger alg_progress_limit after insert on public.alg_progress
  referencing new table as new_rows
  for each statement execute function public.kubo_enforce_limits();

revoke all on table public.alg_progress from anon, authenticated, public;
grant select, insert, update on table public.alg_progress to authenticated;

alter table public.alg_progress enable row level security;

create policy "dono lê o próprio progresso" on public.alg_progress
  for select to authenticated using (user_id = (select auth.uid()));
create policy "dono cria o próprio progresso" on public.alg_progress
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "dono altera o próprio progresso" on public.alg_progress
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
