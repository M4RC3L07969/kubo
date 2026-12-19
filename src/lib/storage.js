import { i18n } from '@/i18n'

import { DEFAULT_EVENT, EVENTS, HOLD_OPTIONS, PENALTY } from './constants'
import { STORAGE_KEY } from './storage-key'

/**
 * Persistência dos dados em JSON.
 *
 * Os dados ficam no `localStorage` do navegador, na chave `STORAGE_KEY`, e
 * podem ser exportados/importados como arquivo `.json`. Tudo que entra
 * (do navegador ou de um arquivo) passa por `normalizeData`, que descarta o
 * que estiver inválido em vez de quebrar o app.
 */

export { STORAGE_KEY }
export const DATA_VERSION = 1

export const DEFAULT_SETTINGS = {
  language: 'auto',
  inspectionDirection: 'up',
  inspectionAlert: 'voice',
  runningDisplay: 'tenths',
  theme: 'system',
  scrambleImage: 'show',
  trainingCross: 'white',
  timerInput: 'keyboard',
  holdTime: '300',
}

const SETTING_OPTIONS = {
  language: ['auto', 'pt-BR', 'en-US'],
  inspectionDirection: ['up', 'down'],
  inspectionAlert: ['voice', 'beep', 'none'],
  runningDisplay: ['hundredths', 'tenths', 'hidden'],
  theme: ['system', 'light', 'dark'],
  scrambleImage: ['show', 'hide'],
  trainingCross: ['white', 'yellow'],
  timerInput: ['keyboard', 'typing', 'stackmat', 'gan'],
  holdTime: HOLD_OPTIONS,
}

/** Treinos do timer que podem sortear só alguns casos (ids dos casos da lição). */
export const TRAINING_CASE_SETS = ['pll', 'oll', 'coll', 'vhls']
export const TRAINING_SCOPES = ['all', 'learning', 'pick']

function defaultTrainingCases() {
  return Object.fromEntries(TRAINING_CASE_SETS.map((set) => [set, { scope: 'all', picked: [] }]))
}

/** Níveis de um caso de algoritmo; `none` é "não sei" (e fica guardado para sincronizar). */
export const ALG_LEVELS = ['none', 'learning', 'known']

const ALG_KEY_PATTERN = /^(f2l|oll|oll2|pll|coll|vhls):[A-Za-z0-9]{1,8}$/
const CASE_ID_PATTERN = /^[A-Za-z0-9]{1,8}$/
const ALG_TEXT_PATTERN = /^[A-Za-z0-9' ]+$/
const ALG_TEXT_MAX = 300

/**
 * Limpa um algoritmo digitado: tira parênteses e espaços sobrando. Devolve
 * `null` se tiver caractere estranho ou passar de 300 letras (o mesmo limite
 * do banco). Não confere se os movimentos existem: isso é com o cubo virtual.
 */
export function cleanAlgText(value) {
  if (typeof value !== 'string') return null
  const text = value.replace(/[()]/g, ' ').replace(/[’`´]/g, "'").replace(/\s+/g, ' ').trim()
  if (!text || text.length > ALG_TEXT_MAX || !ALG_TEXT_PATTERN.test(text)) return null
  return text
}

export function isAlgKey(value) {
  return typeof value === 'string' && ALG_KEY_PATTERN.test(value)
}

const EVENT_IDS = new Set(EVENTS.map((event) => event.id))
const PENALTIES = new Set(Object.values(PENALTY))

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** Gera um UUID v4 (o formato de ID exigido pelo banco da sincronização). */
export function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  const bytes = new Uint8Array(16)
  globalThis.crypto.getRandomValues(bytes)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function isUuid(value) {
  return typeof value === 'string' && UUID_PATTERN.test(value)
}

/**
 * Cria uma sessão. `rev: 1` marca que ela tem alteração para enviar à nuvem.
 *
 * A sessão automática (a "Sessão 1" que todo aparelho cria ao abrir o kubo)
 * nasce com `auto: true`: ela só vai para a nuvem quando ganha o primeiro
 * tempo, e some sozinha ao entrar numa conta que já tem sessões. Assim cada
 * aparelho novo não cria mais uma "Sessão 1" vazia na conta.
 */
export function createSession(name, event = DEFAULT_EVENT, inspection = true, { auto = false } = {}) {
  return { id: createId(), name, event, inspection, solves: [], ...(auto ? { auto: true } : { rev: 1 }) }
}

function nameKey(name) {
  return name.normalize('NFC').trim().toLocaleLowerCase('pt-BR')
}

/** O nome já é usado por outra sessão? (ignora maiúsculas e espaços nas pontas) */
export function isSessionNameTaken(name, sessions, exceptId = null) {
  const key = nameKey(name)
  return sessions.some((session) => session.id !== exceptId && nameKey(session.name) === key)
}

/** `base` se estiver livre; senão `base (2)`, `base (3)`… */
export function uniqueSessionName(base, sessions) {
  const trimmed = base.trim().slice(0, 55) || i18n.t('session.fallbackName')
  if (!isSessionNameTaken(trimmed, sessions)) return trimmed
  for (let n = 2; ; n++) {
    const candidate = `${trimmed} (${n})`
    if (!isSessionNameTaken(candidate, sessions)) return candidate
  }
}

/** Próximo nome livre do tipo "Sessão N" (ou "Session N", em inglês). */
export function nextSessionName(sessions) {
  for (let n = sessions.length + 1; ; n++) {
    const candidate = i18n.t('session.defaultName', { n })
    if (!isSessionNameTaken(candidate, sessions)) return candidate
  }
}

export function createDefaultData() {
  const session = createSession(i18n.t('session.defaultName', { n: 1 }), DEFAULT_EVENT, true, { auto: true })
  return {
    version: DATA_VERSION,
    settings: normalizeSettings(null),
    currentSessionId: session.id,
    sessions: [session],
    algs: {},
    tombstones: { sessions: [], solves: [] },
    sync: null,
  }
}

function normalizeTrainingCases(raw) {
  const result = defaultTrainingCases()
  if (!raw || typeof raw !== 'object') return result
  for (const set of TRAINING_CASE_SETS) {
    const item = raw[set]
    if (!item || typeof item !== 'object') continue
    if (TRAINING_SCOPES.includes(item.scope)) result[set].scope = item.scope
    if (Array.isArray(item.picked)) {
      result[set].picked = [...new Set(item.picked.filter((id) => typeof id === 'string' && CASE_ID_PATTERN.test(id)))].slice(0, 100)
    }
  }
  return result
}

function normalizeSettings(raw) {
  const settings = { ...DEFAULT_SETTINGS, trainingCases: defaultTrainingCases() }
  if (!raw || typeof raw !== 'object') return settings
  for (const [key, options] of Object.entries(SETTING_OPTIONS)) {
    if (options.includes(raw[key])) settings[key] = raw[key]
  }
  settings.trainingCases = normalizeTrainingCases(raw.trainingCases)
  return settings
}

/**
 * Progresso nos algoritmos: `{ 'pll:T': { level, alg } }`. `alg` é o
 * algoritmo escolhido (uma alternativa ou um colado), ou `null` para o
 * principal. Entradas inválidas são descartadas.
 */
function normalizeAlgs(raw, keepSync) {
  const algs = {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return algs
  for (const [key, value] of Object.entries(raw)) {
    if (!isAlgKey(key) || !value || typeof value !== 'object' || !ALG_LEVELS.includes(value.level)) continue
    algs[key] = {
      level: value.level,
      alg: value.alg == null ? null : cleanAlgText(value.alg),
      ...(keepSync ? normalizeRevision(value, true) : { rev: 1 }),
    }
  }
  return algs
}

function isCounter(value) {
  return Number.isInteger(value) && value >= 0
}

function normalizeRevision(raw, keepSync) {
  if (!keepSync) return {}
  return {
    ...(isCounter(raw.rev) ? { rev: raw.rev } : {}),
    ...(isCounter(raw.syncedRev) ? { syncedRev: raw.syncedRev } : {}),
  }
}

function normalizeSolve(raw, keepSync) {
  if (!raw || typeof raw !== 'object') return null
  if (!Number.isFinite(raw.ms) || raw.ms < 0) return null
  const date = typeof raw.date === 'string' && !Number.isNaN(Date.parse(raw.date)) ? raw.date : null
  return {
    id: isUuid(raw.id) ? raw.id : createId(),
    ms: Math.round(raw.ms),
    penalty: PENALTIES.has(raw.penalty) ? raw.penalty : PENALTY.none,
    scramble: typeof raw.scramble === 'string' ? raw.scramble : '',
    event: EVENT_IDS.has(raw.event) ? raw.event : null,
    date: date ?? new Date(0).toISOString(),
    inspectionMs: Number.isFinite(raw.inspectionMs) ? Math.round(raw.inspectionMs) : null,
    ...normalizeRevision(raw, keepSync),
  }
}

function normalizeSession(raw, index, keepSync) {
  if (!raw || typeof raw !== 'object') return null
  const event = EVENT_IDS.has(raw.event) ? raw.event : DEFAULT_EVENT
  const solves = Array.isArray(raw.solves) ? raw.solves.map((solve) => normalizeSolve(solve, keepSync)).filter(Boolean) : []
  return {
    id: isUuid(raw.id) ? raw.id : createId(),
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 60) : i18n.t('session.defaultName', { n: index + 1 }),
    event,
    inspection: typeof raw.inspection === 'boolean' ? raw.inspection : true,
    solves: solves.map((solve) => ({ ...solve, event: solve.event ?? event })),
    ...normalizeSource(raw.source),
    ...normalizeRevision(raw, keepSync),
    ...(keepSync && raw.auto === true ? { auto: true } : {}),
  }
}

function normalizeSource(raw) {
  if (!raw || typeof raw !== 'object') return {}
  if (raw.app !== 'cstimer' || typeof raw.fingerprint !== 'string') return {}
  return { source: { app: raw.app, fingerprint: raw.fingerprint } }
}

function normalizeTombstones(raw) {
  const sessions = Array.isArray(raw?.sessions) ? raw.sessions.filter((item) => isUuid(item?.id)) : []
  const solves = Array.isArray(raw?.solves) ? raw.solves.filter((item) => isUuid(item?.id)) : []
  return {
    sessions: sessions.map(({ id }) => ({ id })),
    solves: solves.map(({ id }) => ({ id })),
  }
}

function normalizeSync(raw) {
  if (!raw || typeof raw !== 'object' || !isUuid(raw.userId)) return null
  const cursor = typeof raw.cursor === 'string' && !Number.isNaN(Date.parse(raw.cursor)) ? raw.cursor : null
  return { userId: raw.userId, cursor }
}

/**
 * Valida e completa um objeto de dados vindo de fora.
 *
 * Com `keepSync` (dados do próprio navegador), mantém o controle de
 * sincronização: revisões, exclusões pendentes e de qual conta são os dados.
 * Sem ele (backup importado), tudo isso é descartado e os dados entram como
 * novos, para serem enviados à conta logada.
 *
 * @param {unknown} raw
 * @param {{ keepSync?: boolean }} [options]
 * @returns {ReturnType<typeof createDefaultData>}
 * @throws {Error} se não parecer um backup do kubo
 */
export function normalizeData(raw, { keepSync = false } = {}) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.sessions)) {
    throw new Error(i18n.t('errors.notBackup'))
  }
  const sessions = raw.sessions.map((session, index) => normalizeSession(session, index, keepSync)).filter(Boolean)
  if (sessions.length === 0) {
    sessions.push(createSession(i18n.t('session.defaultName', { n: 1 }), DEFAULT_EVENT, true, { auto: true }))
  }

  const seenSessionIds = new Set()
  const seenSolveIds = new Set()
  for (const session of sessions) {
    if (seenSessionIds.has(session.id)) session.id = createId()
    seenSessionIds.add(session.id)
    for (const solve of session.solves) {
      if (seenSolveIds.has(solve.id)) solve.id = createId()
      seenSolveIds.add(solve.id)
    }
  }

  const currentSessionId = sessions.some((session) => session.id === raw.currentSessionId)
    ? raw.currentSessionId
    : sessions[0].id

  return {
    version: DATA_VERSION,
    settings: normalizeSettings(raw.settings),
    currentSessionId,
    sessions,
    algs: normalizeAlgs(raw.algs, keepSync),
    tombstones: keepSync ? normalizeTombstones(raw.tombstones) : { sessions: [], solves: [] },
    sync: keepSync ? normalizeSync(raw.sync) : null,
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
    return normalizeData(JSON.parse(text), { keepSync: true })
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

/** Gera o texto do arquivo de backup (sem o controle de sincronização). */
export function serializeData(data) {
  const withoutRevision = ({ rev: _rev, syncedRev: _syncedRev, ...rest }) => rest
  const sessions = data.sessions.map((session) => ({
    ...withoutRevision(session),
    solves: session.solves.map(withoutRevision),
  }))
  return JSON.stringify(
    {
      app: 'kubo',
      exportedAt: new Date().toISOString(),
      version: data.version,
      settings: data.settings,
      currentSessionId: data.currentSessionId,
      sessions,
      algs: Object.fromEntries(Object.entries(data.algs ?? {}).map(([key, value]) => [key, withoutRevision(value)])),
    },
    null,
    2,
  )
}

function withFreshIds(data) {
  const sessionIds = new Map()
  const sessions = data.sessions.map((session) => {
    const id = createId()
    sessionIds.set(session.id, id)
    return { ...session, id, solves: session.solves.map((solve) => ({ ...solve, id: createId() })) }
  })
  return { ...data, sessions, currentSessionId: sessionIds.get(data.currentSessionId) ?? sessions[0].id }
}

/**
 * Lê o texto de um arquivo de backup. Cada sessão e tempo ganha um ID novo:
 * assim o mesmo backup pode ser importado em mais de uma conta sem conflito
 * na sincronização.
 *
 * @throws {Error} com mensagem em português se o arquivo for inválido
 */
export function parseBackup(text) {
  let raw
  try {
    raw = JSON.parse(text)
  } catch {
    throw new Error(i18n.t('errors.invalidJson'))
  }
  return withFreshIds(normalizeData(raw))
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
