-- kubo: tabelas da sincronização (sessões e tempos), com segurança por linha (RLS).
--
-- Regras:
-- * Cada linha tem dono (user_id), preenchido pelo próprio banco a partir do login.
-- * Só usuários logados acessam, e só as próprias linhas: ler, criar e alterar.
-- * Não existe apagar de verdade pelo app: apagar marca `deleted = true`, para os
--   outros aparelhos ficarem sabendo. A conta apagada leva tudo junto (cascade).
-- * Limites no próprio banco, para ninguém encher o projeto de lixo.

create table public.sessions (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  event text not null check (event in ('222', '333', '444')),
  inspection boolean not null default true,
  source_fingerprint text check (char_length(source_fingerprint) <= 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  unique (id, user_id)
);

create table public.solves (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  session_id uuid not null,
  ms integer not null check (ms between 0 and 86400000),
  penalty text not null check (penalty in ('none', '+2', 'dnf')),
  scramble text not null default '' check (char_length(scramble) <= 1000),
  event text not null check (event in ('222', '333', '444')),
  solved_at timestamptz not null,
  inspection_ms integer check (inspection_ms between 0 and 600000),
  updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  foreign key (session_id, user_id) references public.sessions (id, user_id) on delete cascade
);

create index sessions_user_updated_idx on public.sessions (user_id, updated_at);
create index solves_user_updated_idx on public.solves (user_id, updated_at);
create index solves_session_idx on public.solves (session_id);

-- updated_at é sempre a hora do servidor (o aparelho não escolhe), e o dono não muda.
create function public.kubo_touch_row()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.user_id is distinct from old.user_id then
    raise exception 'não é permitido mudar o dono da linha';
  end if;
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

create trigger sessions_touch before insert or update on public.sessions
  for each row execute function public.kubo_touch_row();

create trigger solves_touch before insert or update on public.solves
  for each row execute function public.kubo_touch_row();

-- Limites por pessoa: 200 sessões e 100.000 tempos (contando os apagados).
create function public.kubo_enforce_limits()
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
  else
    select s.user_id into over_limit
      from public.solves s
      where s.user_id in (select distinct n.user_id from new_rows n)
      group by s.user_id
      having count(*) > 100000
      limit 1;
  end if;
  if over_limit is not null then
    raise exception 'limite de % atingido', tg_table_name;
  end if;
  return null;
end;
$$;

create trigger sessions_limit after insert on public.sessions
  referencing new table as new_rows
  for each statement execute function public.kubo_enforce_limits();

create trigger solves_limit after insert on public.solves
  referencing new table as new_rows
  for each statement execute function public.kubo_enforce_limits();

-- Permissões: visitante (anon) não tem nada; logado pode ler, criar e alterar.
revoke all on table public.sessions, public.solves from anon, authenticated, public;
grant select, insert, update on table public.sessions, public.solves to authenticated;

revoke all on function public.kubo_touch_row(), public.kubo_enforce_limits() from public, anon, authenticated;

alter table public.sessions enable row level security;
alter table public.solves enable row level security;

create policy "dono lê as próprias sessões" on public.sessions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "dono cria as próprias sessões" on public.sessions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "dono altera as próprias sessões" on public.sessions
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "dono lê os próprios tempos" on public.solves
  for select to authenticated using (user_id = (select auth.uid()));
create policy "dono cria os próprios tempos" on public.solves
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "dono altera os próprios tempos" on public.solves
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
