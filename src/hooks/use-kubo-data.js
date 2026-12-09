import { useCallback, useEffect, useMemo, useState } from 'react'

import { createId, createSession, loadData, normalizeData, saveData, STORAGE_KEY } from '@/lib/storage'

/**
 * Estado global do app (sessões, resoluções e opções), salvo automaticamente
 * no navegador a cada mudança. Também acompanha mudanças feitas em outra aba.
 */
export function useKuboData() {
  const [data, setData] = useState(() => loadData())
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    setSaveFailed(!saveData(data))
  }, [data])

  useEffect(() => {
    function onStorage(event) {
      if (event.key !== STORAGE_KEY || !event.newValue) return
      try {
        setData(normalizeData(JSON.parse(event.newValue)))
      } catch {
        setSaveFailed(true)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const session = useMemo(
    () => data.sessions.find((item) => item.id === data.currentSessionId) ?? data.sessions[0],
    [data.sessions, data.currentSessionId],
  )

  const updateSession = useCallback((sessionId, update) => {
    setData((current) => ({
      ...current,
      sessions: current.sessions.map((item) => (item.id === sessionId ? update(item) : item)),
    }))
  }, [])

  const actions = useMemo(
    () => ({
      addSolve(sessionId, solve) {
        updateSession(sessionId, (item) => ({
          ...item,
          solves: [...item.solves, { id: createId(), date: new Date().toISOString(), ...solve }],
        }))
      },
      setPenalty(sessionId, solveId, penalty) {
        updateSession(sessionId, (item) => ({
          ...item,
          solves: item.solves.map((solve) => (solve.id === solveId ? { ...solve, penalty } : solve)),
        }))
      },
      deleteSolve(sessionId, solveId) {
        updateSession(sessionId, (item) => ({
          ...item,
          solves: item.solves.filter((solve) => solve.id !== solveId),
        }))
      },
      selectSession(sessionId) {
        setData((current) => ({ ...current, currentSessionId: sessionId }))
      },
      createSession(name, event, inspection) {
        const created = createSession(name, event, inspection)
        setData((current) => ({
          ...current,
          currentSessionId: created.id,
          sessions: [...current.sessions, created],
        }))
      },
      updateSessionInfo(sessionId, changes) {
        updateSession(sessionId, (item) => ({ ...item, ...changes }))
      },
      deleteSession(sessionId) {
        setData((current) => {
          const remaining = current.sessions.filter((item) => item.id !== sessionId)
          const sessions = remaining.length > 0 ? remaining : [createSession('Sessão 1')]
          const currentSessionId = sessions.some((item) => item.id === current.currentSessionId)
            ? current.currentSessionId
            : sessions[0].id
          return { ...current, sessions, currentSessionId }
        })
      },
      updateSettings(changes) {
        setData((current) => ({ ...current, settings: { ...current.settings, ...changes } }))
      },
      importSessions(sessions) {
        if (sessions.length === 0) return
        setData((current) => ({
          ...current,
          currentSessionId: sessions[0].id,
          sessions: [...current.sessions, ...sessions],
        }))
      },
      replaceAll(nextData) {
        setData(nextData)
      },
    }),
    [updateSession],
  )

  return { data, session, settings: data.settings, saveFailed, actions }
}
