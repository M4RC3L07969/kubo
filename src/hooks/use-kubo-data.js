import { useCallback, useEffect, useMemo, useState } from 'react'

import { i18n } from '@/i18n'

import {
  createId,
  createSession,
  loadData,
  normalizeData,
  saveData,
  STORAGE_KEY,
  uniqueSessionName,
} from '@/lib/storage'

function bump(row) {
  return { ...row, rev: (row.rev ?? 0) + 1 }
}

function withTombstones(data, { sessions = [], solves = [] }) {
  return {
    ...data,
    tombstones: {
      sessions: [...data.tombstones.sessions, ...sessions.map((id) => ({ id }))],
      solves: [...data.tombstones.solves, ...solves.map((id) => ({ id }))],
    },
  }
}

/**
 * Estado global do app (sessões, resoluções e opções), salvo automaticamente
 * no navegador a cada mudança. Também acompanha mudanças feitas em outra aba.
 *
 * Toda alteração em sessão, tempo ou progresso de algoritmo aumenta a revisão
 * (`rev`) da linha, e apagar deixa uma lápide: é assim que a sincronização
 * sabe o que enviar. Importar um backup mantém o progresso que não está nele.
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
        setData(normalizeData(JSON.parse(event.newValue), { keepSync: true }))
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
          solves: [...item.solves, { id: createId(), date: new Date().toISOString(), ...solve, rev: 1 }],
        }))
      },
      setPenalty(sessionId, solveId, penalty) {
        updateSession(sessionId, (item) => ({
          ...item,
          solves: item.solves.map((solve) =>
            solve.id === solveId && solve.penalty !== penalty ? bump({ ...solve, penalty }) : solve,
          ),
        }))
      },
      deleteSolve(sessionId, solveId) {
        setData((current) =>
          withTombstones(
            {
              ...current,
              sessions: current.sessions.map((item) =>
                item.id === sessionId ? { ...item, solves: item.solves.filter((solve) => solve.id !== solveId) } : item,
              ),
            },
            { solves: [solveId] },
          ),
        )
      },
      selectSession(sessionId) {
        setData((current) => ({ ...current, currentSessionId: sessionId }))
      },
      createSession(name, event, inspection) {
        setData((current) => {
          const created = createSession(uniqueSessionName(name, current.sessions), event, inspection)
          return { ...current, currentSessionId: created.id, sessions: [...current.sessions, created] }
        })
      },
      updateSessionInfo(sessionId, changes) {
        setData((current) => {
          const others = current.sessions.filter((item) => item.id !== sessionId)
          const named = changes.name === undefined ? {} : { name: uniqueSessionName(changes.name, others) }
          return {
            ...current,
            sessions: current.sessions.map((item) => {
              if (item.id !== sessionId) return item
              const { auto, ...rest } = item
              const keepAuto = auto && (named.name === undefined || named.name === item.name)
              return bump({ ...rest, ...changes, ...named, ...(keepAuto ? { auto: true } : {}) })
            }),
          }
        })
      },
      deleteSession(sessionId) {
        setData((current) => {
          const remaining = current.sessions.filter((item) => item.id !== sessionId)
          const sessions = remaining.length > 0 ? remaining : [createSession(i18n.t('session.defaultName', { n: 1 }), '333', true, { auto: true })]
          const currentSessionId = sessions.some((item) => item.id === current.currentSessionId)
            ? current.currentSessionId
            : sessions[0].id
          return withTombstones({ ...current, sessions, currentSessionId }, { sessions: [sessionId] })
        })
      },
      setAlgProgress(key, changes) {
        setData((current) => {
          const previous = current.algs[key] ?? { level: 'none', alg: null }
          const next = { ...previous, ...changes }
          if (next.level === previous.level && next.alg === previous.alg) return current
          return { ...current, algs: { ...current.algs, [key]: bump(next) } }
        })
      },
      updateSettings(changes) {
        setData((current) => ({ ...current, settings: { ...current.settings, ...changes } }))
      },
      importSessions(sessions) {
        if (sessions.length === 0) return
        setData((current) => {
          const all = [...current.sessions]
          for (const item of sessions) {
            all.push({
              ...item,
              name: uniqueSessionName(item.name, all),
              rev: 1,
              solves: item.solves.map((solve) => ({ ...solve, rev: 1 })),
            })
          }
          return { ...current, currentSessionId: sessions[0].id, sessions: all }
        })
      },
      replaceAll(nextData) {
        setData((current) => {
          const keptIds = new Set(nextData.sessions.map((item) => item.id))
          const removed = current.sessions.filter((item) => !keptIds.has(item.id)).map((item) => item.id)
          const algs = { ...current.algs }
          for (const [key, value] of Object.entries(nextData.algs ?? {})) {
            algs[key] = { ...value, rev: (current.algs[key]?.rev ?? 0) + 1, syncedRev: current.algs[key]?.syncedRev }
            if (algs[key].syncedRev === undefined) delete algs[key].syncedRev
          }
          return withTombstones(
            { ...nextData, algs, tombstones: current.tombstones, sync: current.sync },
            { sessions: removed },
          )
        })
      },
      applySync(update) {
        setData((current) => update(current))
      },
    }),
    [updateSession],
  )

  return { data, session, settings: data.settings, saveFailed, actions }
}
