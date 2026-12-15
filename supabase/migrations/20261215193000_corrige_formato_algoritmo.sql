-- Corrige a regra do algoritmo em alg_progress: no Postgres, uma repetição
-- como {1,300} passa do limite de 255 e a conferência dava erro ao gravar.
-- O tamanho (1 a 300) e os caracteres permitidos passam a ser conferidos
-- separados, com o mesmo resultado.

alter table public.alg_progress drop constraint alg_progress_alg_check;
alter table public.alg_progress
  add constraint alg_progress_alg_check
  check (char_length(alg) between 1 and 300 and alg ~ '^[A-Za-z0-9'' ]+$');
