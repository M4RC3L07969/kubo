import { useCallback, useEffect, useRef, useState } from 'react'

import { signInWithGoogle, supabase } from '@/lib/supabase'
import { adoptAccount, collectPush, forgetAccount, hasPendingChanges, isEmptyPush, markPushed, mergeRemote } from '@/lib/sync'
import { pullChanges, pushChanges } from '@/lib/sync-remote'

const CHANGE_DELAY_MS = 1500
const INTERVAL_MS = 60 * 1000

function describeError(error) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'Sem internet. Os tempos ficam guardados aqui e vão quando a conexão voltar.'
  if (error?.code === 'P0001') return 'Limite da conta atingido (200 sessões ou 100.000 tempos).'
  return 'Não foi possível sincronizar agora. O kubo tenta de novo sozinho.'
}

/**
 * Login com Google e sincronização com a nuvem.
 *
 * Sincroniza ao entrar, pouco depois de cada alteração, a cada minuto, ao
 * voltar para a aba e quando a internet volta. Primeiro envia o que é
 * pendente, depois busca o que mudou em outros aparelhos.
 *
 * Status: `off` (sem Supabase configurado), `signed-out`, `syncing`,
 * `synced` ou `error`.
 */
export function useSync({ data, applySync }) {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(!supabase)
  const [syncStatus, setStatus] = useState('synced')
  const [error, setError] = useState(null)
  const [lastSyncAt, setLastSyncAt] = useState(null)

  const dataRef = useRef(data)
  const userRef = useRef(null)
  const running = useRef(false)
  const runAgain = useRef(false)

  useEffect(() => {
    dataRef.current = data
  }, [data])

  useEffect(() => {
    if (!supabase) return undefined
    let active = true
    supabase.auth.getSession().then(({ data: result }) => {
      if (!active) return
      userRef.current = result.session?.user ?? null
      setUser(userRef.current)
      setAuthReady(true)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      userRef.current = session?.user ?? null
      setUser(userRef.current)
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const sync = useCallback(async () => {
    const current = userRef.current
    if (!supabase || !current) return
    if (running.current) {
      runAgain.current = true
      return
    }
    running.current = true
    setStatus('syncing')
    try {
      do {
        runAgain.current = false
        const prepared = adoptAccount(dataRef.current, current.id)
        if (prepared !== dataRef.current) {
          applySync((latest) => adoptAccount(latest, current.id))
        }
        const batch = collectPush(prepared)
        if (!isEmptyPush(batch)) {
          await pushChanges(supabase, batch)
          applySync((latest) => markPushed(latest, batch))
        }
        const remote = await pullChanges(supabase, prepared.sync?.cursor ?? null)
        applySync((latest) => mergeRemote(latest, remote))
      } while (runAgain.current && userRef.current?.id === current.id)
      setError(null)
      setStatus('synced')
      setLastSyncAt(new Date())
    } catch (syncError) {
      setError(describeError(syncError))
      setStatus('error')
    } finally {
      running.current = false
    }
  }, [applySync])

  useEffect(() => {
    if (user) sync()
  }, [user, sync])

  const pending = hasPendingChanges(data)
  useEffect(() => {
    if (!user || !pending) return undefined
    const id = setTimeout(sync, CHANGE_DELAY_MS)
    return () => clearTimeout(id)
  }, [data, user, pending, sync])

  useEffect(() => {
    if (!user) return undefined
    const id = setInterval(sync, INTERVAL_MS)
    const onWake = () => sync()
    window.addEventListener('online', onWake)
    window.addEventListener('focus', onWake)
    return () => {
      clearInterval(id)
      window.removeEventListener('online', onWake)
      window.removeEventListener('focus', onWake)
    }
  }, [user, sync])

  const signIn = useCallback(async () => {
    setError(null)
    const { error: signInError } = await signInWithGoogle()
    if (signInError) setError('Não foi possível abrir o login do Google.')
  }, [])

  const signOut = useCallback(async () => {
    if (hasPendingChanges(dataRef.current)) await sync()
    await supabase.auth.signOut()
    userRef.current = null
    setUser(null)
    applySync(forgetAccount)
  }, [applySync, sync])

  const status = !supabase ? 'off' : user ? syncStatus : 'signed-out'

  return {
    enabled: Boolean(supabase),
    authReady,
    user,
    status,
    error,
    pending,
    lastSyncAt,
    syncNow: sync,
    signIn,
    signOut,
  }
}
