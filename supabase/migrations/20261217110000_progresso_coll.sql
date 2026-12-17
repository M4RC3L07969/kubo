-- Progresso nos algoritmos: aceita também os casos de COLL (coll:AS1, coll:Pi4…).

alter table public.alg_progress drop constraint alg_progress_case_key_check;
alter table public.alg_progress
  add constraint alg_progress_case_key_check
  check (case_key ~ '^(f2l|oll|oll2|pll|coll):[A-Za-z0-9]{1,8}$');
