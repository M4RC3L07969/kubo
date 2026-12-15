import { createDefaultData } from './storage'

/**
 * Regras da sincronização com a nuvem (funções puras, sem rede).
 *
 * Cada sessão e cada tempo guarda duas revisões:
 * - `rev`: aumenta a cada alteração feita neste aparelho;
 * - `syncedRev`: a última revisão confirmada pela nuvem.
 * Se `rev > syncedRev` (ou se nunca foi enviado), a linha tem alteração pendente.
 *
 * Apagar não some na hora para a nuvem: vira uma "lápide" (`tombstones`) que
 * é enviada como `deleted = true`, para os outros aparelhos também apagarem.
 *
 * Conflitos: se a mesma linha mudou aqui e em outro aparelho, a alteração
 * pendente deste aparelho é mantida e enviada; a última a chegar na nuvem vale.
 *
 * O progresso nos algoritmos (`algs`, uma linha por caso) segue as mesmas
 * revisões, mas nunca é apagado: voltar para "não sei" é só mais uma alteração.
 */

export function isDirty(row) {
  return row.syncedRev === undefined || (row.rev ?? 0) > row.syncedRev
}

/**
 * Sessão automática (ou antiga, sem revisão) só é enviada quando tem tempos:
 * evita uma "Sessão 1" vazia na conta para cada aparelho.
 */
export function sessionNeedsPush(session) {
  if (!isDirty(session)) return false
  if (session.solves.length > 0) return true
  return session.rev !== undefined && !session.auto
}

function isDisposableDefault(session) {
  return session.auto === true && session.solves.length === 0 && session.syncedRev === undefined
}

function algEntries(data) {
  return Object.entries(data.algs ?? {})
}

export function hasPendingChanges(data) {
  return (
    algEntries(data).some(([, entry]) => isDirty(entry)) ||
    data.tombstones.sessions.length > 0 ||
    data.tombstones.solves.length > 0 ||
    data.sessions.some((session) => sessionNeedsPush(session) || session.solves.some(isDirty))
  )
}

function toRemoteSession(session) {
  return {
    id: session.id,
    name: session.name,
    event: session.event,
    inspection: session.inspection,
    source_fingerprint: session.source?.fingerprint ?? null,
  }
}

function toRemoteSolve(solve, sessionId) {
  return {
    id: solve.id,
    session_id: sessionId,
    ms: solve.ms,
    penalty: solve.penalty,
    scramble: solve.scramble,
    event: solve.event,
    solved_at: solve.date,
    inspection_ms: solve.inspectionMs,
  }
}

/**
 * O que precisa ser enviado agora. Cada item guarda a revisão enviada, para
 * `markPushed` só dar baixa no que não mudou enquanto o envio acontecia.
 */
export function collectPush(data) {
  const sessions = []
  const solves = []
  for (const session of data.sessions) {
    if (sessionNeedsPush(session)) {
      sessions.push({ id: session.id, rev: session.rev ?? 0, row: toRemoteSession(session) })
    }
    for (const solve of session.solves) {
      if (isDirty(solve)) solves.push({ id: solve.id, rev: solve.rev ?? 0, row: toRemoteSolve(solve, session.id) })
    }
  }
  const algs = algEntries(data)
    .filter(([, entry]) => isDirty(entry))
    .map(([key, entry]) => ({ id: key, rev: entry.rev ?? 0, row: { case_key: key, level: entry.level, alg: entry.alg } }))
  return {
    sessions,
    solves,
    algs,
    deletedSessions: data.tombstones.sessions.map(({ id }) => id),
    deletedSolves: data.tombstones.solves.map(({ id }) => id),
  }
}

export function isEmptyPush(batch) {
  return (
    batch.sessions.length === 0 &&
    batch.solves.length === 0 &&
    (batch.algs?.length ?? 0) === 0 &&
    batch.deletedSessions.length === 0 &&
    batch.deletedSolves.length === 0
  )
}

/** Dá baixa no que a nuvem confirmou. */
export function markPushed(data, batch) {
  const sessionRevs = new Map(batch.sessions.map((item) => [item.id, item.rev]))
  const solveRevs = new Map(batch.solves.map((item) => [item.id, item.rev]))
  const confirm = (row, revs) => (revs.has(row.id) ? { ...row, syncedRev: Math.max(revs.get(row.id), row.syncedRev ?? 0) } : row)
  const deletedSessions = new Set(batch.deletedSessions)
  const deletedSolves = new Set(batch.deletedSolves)
  const algRevs = new Map((batch.algs ?? []).map((item) => [item.id, item.rev]))
  const algs = algRevs.size === 0 ? data.algs : Object.fromEntries(
    algEntries(data).map(([key, entry]) => [
      key,
      algRevs.has(key) ? { ...entry, syncedRev: Math.max(algRevs.get(key), entry.syncedRev ?? 0) } : entry,
    ]),
  )

  return {
    ...data,
    algs,
    sessions: data.sessions.map((session) => {
      const solves = session.solves.some((solve) => solveRevs.has(solve.id))
        ? session.solves.map((solve) => confirm(solve, solveRevs))
        : session.solves
      const confirmed = confirm(session, sessionRevs)
      return confirmed === session && solves === session.solves ? session : { ...confirmed, solves }
    }),
    tombstones: {
      sessions: data.tombstones.sessions.filter(({ id }) => !deletedSessions.has(id)),
      solves: data.tombstones.solves.filter(({ id }) => !deletedSolves.has(id)),
    },
  }
}

function toIso(value) {
  const time = Date.parse(value)
  return Number.isNaN(time) ? new Date(0).toISOString() : new Date(time).toISOString()
}

function fromRemoteSession(row) {
  return {
    id: row.id,
    name: row.name,
    event: row.event,
    inspection: row.inspection,
    solves: [],
    ...(row.source_fingerprint ? { source: { app: 'cstimer', fingerprint: row.source_fingerprint } } : {}),
    rev: 0,
    syncedRev: 0,
  }
}

function fromRemoteSolve(row, previous) {
  return {
    id: row.id,
    ms: row.ms,
    penalty: row.penalty,
    scramble: row.scramble ?? '',
    event: row.event,
    date: toIso(row.solved_at),
    inspectionMs: row.inspection_ms ?? null,
    rev: previous?.rev ?? 0,
    syncedRev: previous?.rev ?? 0,
  }
}

function byDate(a, b) {
  return Date.parse(a.date) - Date.parse(b.date)
}

/**
 * Junta neste aparelho o que veio da nuvem.
 *
 * - Linha apagada na nuvem: apaga aqui também (apagar sempre vence).
 * - Linha com alteração pendente aqui: fica a versão daqui (vai ser enviada).
 * - Linha apagada aqui e ainda não enviada: é ignorada.
 * - Tempo de uma sessão que não existe aqui: é ignorado.
 *
 * @param {object} data dados locais
 * @param {{ sessions: object[], solves: object[], algs?: object[], cursor: string|null }} remote
 */
export function mergeRemote(data, remote) {
  const sync = data.sync ? { ...data.sync, cursor: remote.cursor ?? data.sync.cursor } : data.sync
  const merged = mergeRemoteAlgs({ ...data, sync }, remote.algs ?? [])
  if (remote.sessions.length === 0 && remote.solves.length === 0) return merged
  return mergeRemoteSessions(merged, remote)
}

/** Progresso que veio da nuvem: vale, a não ser que o daqui tenha alteração pendente. */
function mergeRemoteAlgs(data, rows) {
  if (rows.length === 0) return data
  const algs = { ...data.algs }
  for (const row of rows) {
    const local = algs[row.case_key]
    if (local && isDirty(local)) continue
    const rev = local?.rev ?? 0
    algs[row.case_key] = { level: row.level, alg: row.alg ?? null, rev, syncedRev: rev }
  }
  return { ...data, algs }
}

function mergeRemoteSessions(data, remote) {
  const { sync } = data

  const deletedSessions = new Set(data.tombstones.sessions.map(({ id }) => id))
  const deletedSolves = new Set(data.tombstones.solves.map(({ id }) => id))

  const sessions = new Map(data.sessions.map((session) => [session.id, { ...session, solves: [...session.solves] }]))

  for (const row of remote.sessions) {
    const local = sessions.get(row.id)
    if (row.deleted) {
      sessions.delete(row.id)
      continue
    }
    if (deletedSessions.has(row.id)) continue
    if (!local) {
      sessions.set(row.id, fromRemoteSession(row))
    } else if (!isDirty(local)) {
      const fresh = fromRemoteSession(row)
      sessions.set(row.id, { ...local, ...fresh, solves: local.solves, rev: local.rev ?? 0, syncedRev: local.rev ?? 0 })
    }
  }

  const solveLocation = new Map()
  for (const session of sessions.values()) {
    for (const solve of session.solves) solveLocation.set(solve.id, session.id)
  }

  const touched = new Set()
  for (const row of remote.solves) {
    if (deletedSolves.has(row.id)) continue
    const currentSessionId = solveLocation.get(row.id)
    const currentSession = currentSessionId ? sessions.get(currentSessionId) : null
    const local = currentSession?.solves.find((solve) => solve.id === row.id)

    if (row.deleted) {
      if (currentSession) currentSession.solves = currentSession.solves.filter((solve) => solve.id !== row.id)
      continue
    }
    if (local && isDirty(local)) continue

    const target = sessions.get(row.session_id)
    if (!target) continue

    if (currentSession && currentSession !== target) {
      currentSession.solves = currentSession.solves.filter((solve) => solve.id !== row.id)
    }
    const fresh = fromRemoteSolve(row, local)
    const index = target.solves.findIndex((solve) => solve.id === row.id)
    if (index >= 0) target.solves[index] = fresh
    else target.solves.push(fresh)
    solveLocation.set(row.id, target.id)
    touched.add(target.id)
  }

  for (const id of touched) sessions.get(id).solves.sort(byDate)

  let merged = [...sessions.values()]
  if (merged.some((session) => !isDisposableDefault(session))) {
    merged = merged.filter((session) => !isDisposableDefault(session))
  }

  return withValidCurrentSession({ ...data, sessions: merged, sync })
}

function withValidCurrentSession(data) {
  if (data.sessions.length === 0) {
    const fresh = createDefaultData()
    return { ...data, sessions: fresh.sessions, currentSessionId: fresh.currentSessionId }
  }
  if (data.sessions.some((session) => session.id === data.currentSessionId)) return data
  return { ...data, currentSessionId: data.sessions[0].id }
}

/**
 * Sair da conta: o que já está na nuvem sai deste aparelho (continua salvo
 * na conta); o que ainda não foi enviado fica aqui e vai para a próxima
 * conta que entrar.
 */
export function forgetAccount(data) {
  const sessions = []
  for (const session of data.sessions) {
    const pendingSolves = session.solves
      .filter(isDirty)
      .map(({ rev: _rev, syncedRev: _syncedRev, ...solve }) => solve)
    if (isDirty(session) || pendingSolves.length > 0) {
      const { rev: _rev, syncedRev: _syncedRev, ...rest } = session
      sessions.push({ ...rest, ...(session.rev !== undefined && !session.auto ? { rev: 1 } : {}), solves: pendingSolves })
    }
  }
  const algs = Object.fromEntries(
    algEntries(data)
      .filter(([, entry]) => isDirty(entry))
      .map(([key, { level, alg }]) => [key, { level, alg, rev: 1 }]),
  )
  return withValidCurrentSession({
    ...data,
    sessions,
    algs,
    tombstones: { sessions: [], solves: [] },
    sync: null,
  })
}

/** Prepara os dados para a conta que acabou de entrar. */
export function adoptAccount(data, userId) {
  if (data.sync?.userId === userId) return data
  const base = data.sync ? forgetAccount(data) : data
  return { ...base, sync: { userId, cursor: null } }
}
