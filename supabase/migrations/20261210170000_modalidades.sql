-- Modalidades novas (5x5 a 7x7, Pyraminx, Skewb, Megaminx, Square-1, Clock,
-- OH e BLD) e treinos de 3x3.
--
-- Em vez de uma lista fixa, o banco passa a aceitar qualquer código no
-- formato de modalidade: letras minúsculas, números e hífen, até 32
-- caracteres, começando por letra ou número. Assim uma modalidade nova não
-- exige outra migração. Quem pode ler e escrever cada linha continua sendo
-- decidido pelas regras de segurança por linha (RLS), que não mudam.

alter table public.sessions drop constraint sessions_event_check;
alter table public.sessions
  add constraint sessions_event_check check (event ~ '^[a-z0-9][a-z0-9-]{0,31}$');

alter table public.solves drop constraint solves_event_check;
alter table public.solves
  add constraint solves_event_check check (event ~ '^[a-z0-9][a-z0-9-]{0,31}$');
