-- Teste de invasão das regras de segurança (RLS) do kubo.
--
-- Cria duas contas de mentira, Ana e Beto, e confere que um não consegue ler,
-- criar, alterar nem apagar os dados do outro, e que visitantes sem login não
-- acessam nada. Tudo roda dentro de uma transação desfeita no final (rollback):
-- nada fica gravado no banco.
--
-- Uso: psql "<url do banco>" -v ON_ERROR_STOP=1 -f supabase/tests/seguranca.sql
-- Qualquer falha interrompe com "FALHOU: ...".

begin;

create function pg_temp.expect_error(statement text, expected_state text, description text)
returns void
language plpgsql
as $$
begin
  execute statement;
  raise exception 'FALHOU: % (o comando deveria ter sido bloqueado)', description
    using errcode = 'XX001';
exception
  when sqlstate 'XX001' then raise;
  when others then
    if not sqlstate = any (string_to_array(expected_state, ',')) then
      raise exception 'FALHOU: % (erro inesperado %: %)', description, sqlstate, sqlerrm
        using errcode = 'XX001';
    end if;
end;
$$;

create function pg_temp.expect_rows(statement text, expected bigint, description text)
returns void
language plpgsql
as $$
declare
  affected bigint;
begin
  execute statement;
  get diagnostics affected = row_count;
  if affected <> expected then
    raise exception 'FALHOU: % (esperava % linha(s), vieram %)', description, expected, affected;
  end if;
end;
$$;

create function pg_temp.expect_count(query text, expected bigint, description text)
returns void
language plpgsql
as $$
declare
  found bigint;
begin
  execute format('select count(*) from (%s) q', query) into found;
  if found <> expected then
    raise exception 'FALHOU: % (esperava %, veio %)', description, expected, found;
  end if;
end;
$$;

grant execute on function pg_temp.expect_error(text, text, text), pg_temp.expect_rows(text, bigint, text),
  pg_temp.expect_count(text, bigint, text) to anon, authenticated;

insert into auth.users (id, email) values
  ('00000000-0000-4000-a000-00000000a0a0', 'ana@teste.kubo'),
  ('00000000-0000-4000-a000-00000000b0b0', 'beto@teste.kubo');

-- Ana cria uma sessão e um tempo.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-00000000a0a0","role":"authenticated"}', true);

insert into public.sessions (id, name, event) values
  ('11111111-1111-4111-a111-111111111111', 'Sessão da Ana', '333');
insert into public.solves (id, session_id, ms, penalty, scramble, event, solved_at) values
  ('22222222-2222-4222-a222-222222222222', '11111111-1111-4111-a111-111111111111', 12345, 'none', 'R U', '333', now());

select pg_temp.expect_count('select 1 from public.solves', 1, 'Ana vê o próprio tempo');
select pg_temp.expect_count(
  $q$select 1 from public.solves where user_id = '00000000-0000-4000-a000-00000000a0a0'$q$,
  1, 'o dono foi preenchido pelo banco');

select pg_temp.expect_rows(
  $q$update public.solves set penalty = '+2' where id = '22222222-2222-4222-a222-222222222222'$q$,
  1, 'Ana altera o próprio tempo');

select pg_temp.expect_error(
  $q$update public.solves set user_id = '00000000-0000-4000-a000-00000000b0b0'$q$,
  '42501,P0001', 'Ana não passa o tempo para o Beto');

select pg_temp.expect_error(
  $q$delete from public.solves where id = '22222222-2222-4222-a222-222222222222'$q$,
  '42501', 'ninguém apaga de verdade (só marca deleted)');

select pg_temp.expect_error(
  $q$insert into public.solves (id, session_id, ms, penalty, event, solved_at)
     values (gen_random_uuid(), '11111111-1111-4111-a111-111111111111', 1000, 'xx', '333', now())$q$,
  '23514', 'penalidade inválida é recusada');

select pg_temp.expect_error(
  $q$insert into public.solves (id, session_id, ms, penalty, event, solved_at)
     values (gen_random_uuid(), '11111111-1111-4111-a111-111111111111', -5, 'none', '333', now())$q$,
  '23514', 'tempo negativo é recusado');

select pg_temp.expect_error(
  $q$insert into public.solves (id, session_id, ms, penalty, scramble, event, solved_at)
     values (gen_random_uuid(), '11111111-1111-4111-a111-111111111111', 1000, 'none', repeat('R ', 600), '333', now())$q$,
  '23514', 'embaralhamento gigante é recusado');

select pg_temp.expect_count(
  $q$select 1 from public.solves where updated_at > now() - interval '1 minute'$q$,
  1, 'updated_at vem do relógio do servidor');

-- Modalidade: aceita qualquer código no formato (minúsculas, números, hífen, até 32).
select pg_temp.expect_rows(
  $q$update public.sessions set event = 'minx' where id = '11111111-1111-4111-a111-111111111111'$q$,
  1, 'modalidade nova (Megaminx) é aceita');

select pg_temp.expect_rows(
  $q$update public.sessions set event = 'treino-pll' where id = '11111111-1111-4111-a111-111111111111'$q$,
  1, 'treino com hífen é aceito');

select pg_temp.expect_error(
  $q$update public.sessions set event = '333; drop table x' where id = '11111111-1111-4111-a111-111111111111'$q$,
  '23514', 'modalidade com caracteres estranhos é recusada');

select pg_temp.expect_error(
  $q$update public.sessions set event = 'Minx' where id = '11111111-1111-4111-a111-111111111111'$q$,
  '23514', 'modalidade com maiúscula é recusada');

select pg_temp.expect_error(
  $q$update public.sessions set event = repeat('a', 33) where id = '11111111-1111-4111-a111-111111111111'$q$,
  '23514', 'modalidade com mais de 32 caracteres é recusada');

select pg_temp.expect_error(
  $q$update public.sessions set event = '' where id = '11111111-1111-4111-a111-111111111111'$q$,
  '23514', 'modalidade vazia é recusada');

select pg_temp.expect_error(
  $q$update public.sessions set event = '333' || chr(10) where id = '11111111-1111-4111-a111-111111111111'$q$,
  '23514', 'modalidade com quebra de linha no fim é recusada');

select pg_temp.expect_error(
  $q$update public.solves set event = '-333' where id = '22222222-2222-4222-a222-222222222222'$q$,
  '23514', 'tempo com modalidade começando por hífen é recusado');

select pg_temp.expect_error(
  $q$insert into public.sessions (id, name, event)
     select gen_random_uuid(), 'S' || g, '333' from generate_series(1, 200) g$q$,
  'P0001', 'limite de 200 sessões por pessoa');

-- Progresso nos algoritmos: formato, gravar por cima (upsert) e limite.
insert into public.alg_progress (case_key, level, alg) values ('pll:T', 'learning', 'R U R'' U''');
select pg_temp.expect_count(
  $q$select 1 from public.alg_progress where user_id = '00000000-0000-4000-a000-00000000a0a0'$q$,
  1, 'o dono do progresso foi preenchido pelo banco');

select pg_temp.expect_rows(
  $q$insert into public.alg_progress (case_key, level) values ('pll:T', 'known')
     on conflict (user_id, case_key) do update set level = excluded.level$q$,
  1, 'Ana grava por cima o próprio progresso');

select pg_temp.expect_rows(
  $q$insert into public.alg_progress (case_key, level) values ('coll:AS1', 'learning')$q$,
  1, 'caso de COLL é aceito');

select pg_temp.expect_error(
  $q$insert into public.alg_progress (case_key, level) values ('vhls:12', 'learning')$q$,
  '23514', 'caso de VHLS (que saiu do kubo) é recusado');

select pg_temp.expect_error(
  $q$insert into public.alg_progress (case_key, level) values ('zbll:1', 'known')$q$,
  '23514', 'caso fora do formato é recusado');

select pg_temp.expect_error(
  $q$insert into public.alg_progress (case_key, level) values ('pll:Aa', 'talvez')$q$,
  '23514', 'nível inválido é recusado');

select pg_temp.expect_error(
  $q$insert into public.alg_progress (case_key, level, alg) values ('pll:Aa', 'known', 'R U; drop table x')$q$,
  '23514', 'algoritmo com caracteres estranhos é recusado');

select pg_temp.expect_rows(
  $q$insert into public.alg_progress (case_key, level, alg) values ('pll:Ja', 'known', rtrim(repeat('R ', 150)))$q$,
  1, 'algoritmo longo, mas dentro do limite de 300, é aceito');

select pg_temp.expect_error(
  $q$insert into public.alg_progress (case_key, level, alg) values ('pll:Aa', 'known', repeat('R ', 200))$q$,
  '23514', 'algoritmo gigante é recusado');

select pg_temp.expect_error(
  $q$update public.alg_progress set user_id = '00000000-0000-4000-a000-00000000b0b0'$q$,
  '42501,P0001', 'Ana não passa o progresso para o Beto');

select pg_temp.expect_error(
  $q$delete from public.alg_progress$q$,
  '42501', 'ninguém apaga o progresso de verdade');

select pg_temp.expect_error(
  $q$insert into public.alg_progress (case_key, level)
     select 'f2l:' || g, 'known' from generate_series(1, 1000) g$q$,
  'P0001', 'limite de 1.000 casos por pessoa');

-- Beto tenta mexer nos dados da Ana.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-00000000b0b0","role":"authenticated"}', true);

select pg_temp.expect_count('select 1 from public.sessions', 0, 'Beto não vê as sessões da Ana');
select pg_temp.expect_count('select 1 from public.solves', 0, 'Beto não vê os tempos da Ana');

select pg_temp.expect_rows(
  $q$update public.solves set ms = 1 where id = '22222222-2222-4222-a222-222222222222'$q$,
  0, 'Beto não altera o tempo da Ana');

select pg_temp.expect_rows(
  $q$update public.sessions set deleted = true where id = '11111111-1111-4111-a111-111111111111'$q$,
  0, 'Beto não apaga a sessão da Ana');

select pg_temp.expect_error(
  $q$insert into public.solves (id, user_id, session_id, ms, penalty, event, solved_at)
     values (gen_random_uuid(), '00000000-0000-4000-a000-00000000a0a0', '11111111-1111-4111-a111-111111111111', 1000, 'none', '333', now())$q$,
  '42501', 'Beto não cria tempo em nome da Ana');

select pg_temp.expect_error(
  $q$insert into public.solves (id, session_id, ms, penalty, event, solved_at)
     values (gen_random_uuid(), '11111111-1111-4111-a111-111111111111', 1000, 'none', '333', now())$q$,
  '23503', 'Beto não coloca tempo na sessão da Ana');

select pg_temp.expect_error(
  $q$insert into public.solves (id, session_id, ms, penalty, event, solved_at)
     values ('22222222-2222-4222-a222-222222222222', '11111111-1111-4111-a111-111111111111', 1, 'none', '333', now())
     on conflict (id) do update set ms = 1$q$,
  '42501', 'Beto não sobrescreve o tempo da Ana por upsert');

select pg_temp.expect_count('select 1 from public.alg_progress', 0, 'Beto não vê o progresso da Ana');

select pg_temp.expect_rows(
  $q$update public.alg_progress set level = 'none' where case_key = 'pll:T'$q$,
  0, 'Beto não altera o progresso da Ana');

select pg_temp.expect_error(
  $q$insert into public.alg_progress (user_id, case_key, level)
     values ('00000000-0000-4000-a000-00000000a0a0', 'pll:Aa', 'known')$q$,
  '42501', 'Beto não cria progresso em nome da Ana');

select pg_temp.expect_rows(
  $q$insert into public.alg_progress (case_key, level) values ('pll:T', 'none')
     on conflict (user_id, case_key) do update set level = excluded.level$q$,
  1, 'o mesmo caso do Beto é uma linha só dele');

select pg_temp.expect_count('select 1 from public.alg_progress', 1, 'Beto vê só a própria linha');

-- Visitante sem login.
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select pg_temp.expect_error('select 1 from public.sessions', '42501', 'visitante não lê sessões');
select pg_temp.expect_error('select 1 from public.solves', '42501', 'visitante não lê tempos');
select pg_temp.expect_error('select 1 from public.alg_progress', '42501', 'visitante não lê progresso');
select pg_temp.expect_error(
  $q$insert into public.alg_progress (case_key, level) values ('pll:T', 'known')$q$,
  '42501', 'visitante não grava progresso');
select pg_temp.expect_error(
  $q$insert into public.sessions (id, name, event) values (gen_random_uuid(), 'x', '333')$q$,
  '42501', 'visitante não cria sessões');
select pg_temp.expect_count('select 1 where public.kubo_ping()', 1, 'visitante só consegue chamar o ping');

reset role;

select 'OK: todas as regras de segurança passaram' as resultado;

rollback;
