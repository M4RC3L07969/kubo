-- Função mínima chamada a cada 3 dias por uma tarefa do GitHub
-- (.github/workflows/manter-banco-acordado.yml), para o projeto do plano
-- grátis não ser pausado por falta de uso. Não lê nem grava nenhum dado.
create function public.kubo_ping()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select true
$$;

revoke all on function public.kubo_ping() from public;
grant execute on function public.kubo_ping() to anon, authenticated;
