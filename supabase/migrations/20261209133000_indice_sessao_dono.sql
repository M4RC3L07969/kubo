-- Índice que cobre a chave estrangeira (session_id, user_id) de solves,
-- sugerido pelo verificador de desempenho do Supabase. Substitui o índice só de session_id.
drop index if exists public.solves_session_idx;
create index solves_session_user_idx on public.solves (session_id, user_id);
