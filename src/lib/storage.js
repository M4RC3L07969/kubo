import { DEFAULT_EVENT, EVENTS, PENALTY } from './constants'

/**
 * Persistência dos dados em JSON.
 *
 * Os dados ficam no `localStorage` do navegador, na chave `STORAGE_KEY`, e
 * podem ser exportados/importados como arquivo `.json`. Tudo que entra
 * (do navegador ou de um arquivo) passa por `normalizeData`, que descarta o
 * que estiver inválido em vez de quebrar o app.
 */

export const STORAGE_KEY = 'kubo:data:v1'
export const DATA_VERSION = 1

export const DEFAULT_SETTINGS = {
  inspectionDirection: 'up',
  inspectionAlert: 'voice',
  runningDisplay: 'tenths',
  theme: 'system',
}

const SETTING_OPTIONS = {
  inspectionDirection: ['up', 'down'],
  inspectionAlert: ['voice', 'beep', 'none'],
  runningDisplay: ['hundredths', 'tenths', 'hidden'],
  theme: ['system', 'light', 'dark'],
}

const EVENT_IDS = new Set(EVENTS.map((event) => event.id))
const PENALTIES = new Set(Object.values(PENALTY))

export function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function createSession(name, event = DEFAULT_EVENT, inspection = true) {
  return { id: createId(), name, event, inspection, solves: [] }
}

export function createDefaultData() {
  const session = createSession('Sessão 1')
  return {
    version: DATA_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    currentSessionId: session.id,
    sessions: [session],
  }
}

function normalizeSettings(raw) {
  const settings = { ...DEFAULT_SETTINGS }
  if (!raw || typeof raw !== 'object') return settings
  for (const [key, options] of Object.entries(SETTING_OPTIONS)) {
    if (options.includes(raw[key])) settings[key] = raw[key]
  }
  return settings
}

function normalizeSolve(raw) {
  if (!raw || typeof raw !== 'object') return null
  if (!Number.isFinite(raw.ms) || raw.ms < 0) return null
  const date = typeof raw.date === 'string' && !Number.isNaN(Date.parse(raw.date)) ? raw.date : null
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : createId(),
    ms: Math.round(raw.ms),
    penalty: PENALTIES.has(raw.penalty) ? raw.penalty : PENALTY.none,
    scramble: typeof raw.scramble === 'string' ? raw.scramble : '',
    event: EVENT_IDS.has(raw.event) ? raw.event : null,
    date: date ?? new Date(0).toISOString(),
    inspectionMs: Number.isFinite(raw.inspectionMs) ? Math.round(raw.inspectionMs) : null,
  }
}

function normalizeSession(raw, index) {
  if (!raw || typeof raw !== 'object') return null
  const event = EVENT_IDS.has(raw.event) ? raw.event : DEFAULT_EVENT
  const solves = Array.isArray(raw.solves) ? raw.solves.map(normalizeSolve).filter(Boolean) : []
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : createId(),
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : `Sessão ${index + 1}`,
    event,
    inspection: typeof raw.inspection === 'boolean' ? raw.inspection : true,
    solves: solves.map((solve) => ({ ...solve, event: solve.event ?? event })),
    ...normalizeSource(raw.source),
  }
}

function normalizeSource(raw) {
  if (!raw || typeof raw !== 'object') return {}
  if (raw.app !== 'cstimer' || typeof raw.fingerprint !== 'string') return {}
  return { source: { app: raw.app, fingerprint: raw.fingerprint } }
}

/**
 * Valida e completa um objeto de dados vindo de fora.
 *
 * @param {unknown} raw
 * @returns {ReturnType<typeof createDefaultData>}
 * @throws {Error} se não parecer um backup do kubo
 */
export function normalizeData(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.sessions)) {
    throw new Error('O arquivo não é um backup do kubo (falta a lista de sessões).')
  }
  const sessions = raw.sessions.map(normalizeSession).filter(Boolean)
  if (sessions.length === 0) sessions.push(createSession('Sessão 1'))

  const seenIds = new Set()
  for (const session of sessions) {
    if (seenIds.has(session.id)) session.id = createId()
    seenIds.add(session.id)
  }

  const currentSessionId = sessions.some((session) => session.id === raw.currentSessionId)
    ? raw.currentSessionId
    : sessions[0].id

  return {
    version: DATA_VERSION,
    settings: normalizeSettings(raw.settings),
    currentSessionId,
    sessions,
  }
}

/**
 * Lê os dados salvos no navegador. Se não houver nada ou estiver corrompido,
 * começa do zero (e guarda o conteúdo estragado numa chave de reserva).
 */
export function loadData(storage = globalThis.localStorage) {
  let text = null
  try {
    text = storage?.getItem(STORAGE_KEY) ?? null
  } catch {
    return createDefaultData()
  }
  if (!text) return createDefaultData()
  try {
    return normalizeData(JSON.parse(text))
  } catch {
    keepCorruptedCopy(storage, text)
    return createDefaultData()
  }
}

function keepCorruptedCopy(storage, text) {
  try {
    storage.setItem(`${STORAGE_KEY}:corrompido:${Date.now()}`, text)
    return true
  } catch {
    return false
  }
}

/**
 * Salva os dados no navegador.
 *
 * @returns {boolean} `false` se o navegador recusou (sem espaço ou bloqueado)
 */
export function saveData(data, storage = globalThis.localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

/** Gera o texto do arquivo de backup. */
export function serializeData(data) {
  return JSON.stringify({ app: 'kubo', exportedAt: new Date().toISOString(), ...data }, null, 2)
}

/**
 * Lê o texto de um arquivo de backup.
 *
 * @throws {Error} com mensagem em português se o arquivo for inválido
 */
export function parseBackup(text) {
  let raw
  try {
    raw = JSON.parse(text)
  } catch {
    throw new Error('O arquivo não é um JSON válido.')
  }
  return normalizeData(raw)
}

/** Baixa os dados como `kubo-backup-AAAA-MM-DD.json`. */
export function downloadBackup(data) {
  const blob = new Blob([serializeData(data)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `kubo-backup-${new Date().toISOString().slice(0, 10)}.json`
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
