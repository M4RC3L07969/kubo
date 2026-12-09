import { createClient } from '@supabase/supabase-js'

/**
 * Cliente do Supabase, usado só para login e sincronização.
 *
 * O endereço e a chave pública vêm de variáveis de ambiente
 * (`VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`). A chave pública
 * foi feita para ficar visível no navegador: quem protege os dados são as
 * regras de segurança do banco (RLS). A chave secreta nunca é usada aqui.
 *
 * Sem essas variáveis, `supabase` é `null` e o kubo funciona só no navegador.
 */
const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase =
  url && publishableKey
    ? createClient(url, publishableKey, {
        auth: {
          flowType: 'pkce',
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: 'kubo:auth',
        },
      })
    : null

export function signInWithGoogle() {
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}` },
  })
}
