-- Progresso nos algoritmos: aceita também os casos de VHLS (vhls:1 a vhls:32).

alter table public.alg_progress drop constraint alg_progress_case_key_check;
alter table public.alg_progress
  add constraint alg_progress_case_key_check
  check (case_key ~ '^(f2l|oll|oll2|pll|coll|vhls):[A-Za-z0-9]{1,8}$');
