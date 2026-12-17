import { i18n } from '@/i18n'

import { defaultInspection, PENALTY } from './constants'
import { createId } from './storage'

/**
 * Importação do arquivo exportado pelo csTimer ("Exportar para arquivo").
 *
 * Formato do arquivo (JSON):
 * - `session1`, `session2`, ...: listas de resoluções. Cada resolução é
 *   `[[penalidade, tempoMs, ...fases], embaralhamento, comentário, dataEmSegundos]`,
 *   com penalidade `0` (OK), `2000` (+2) ou `-1` (DNF).
 * - `properties.sessionData`: nome e opções de cada sessão (texto JSON ou objeto).
 *   O tipo de embaralhamento fica em `opt.scrType`; sem ele, a sessão é de 3x3.
 *
 * Só entram as modalidades que o kubo tem. As demais são listadas em `skipped`.
 */

/** Tipo de embaralhamento do csTimer (`opt.scrType`) → modalidade do kubo. */
const SCRAMBLE_TYPES = {
  '222so': '222',
  '222o': '222',
  2223: '222',
  2226: '222',
  333: '333',
  '333o': '333',
  '333ft': '333',
  '333oh': '333oh',
  '333ni': '333bf',
  '444wca': '444',
  '444m': '444',
  444: '444',
  '444o': '444',
  '444yj': '444',
  '444bld': '444bf',
  '555wca': '555',
  555: '555',
  '555bld': '555bf',
  '666wca': '666',
  666: '666',
  '777wca': '777',
  777: '777',
  pyrso: 'pyram',
  pyro: 'pyram',
  pyrm: 'pyram',
  skbso: 'skewb',
  skbo: 'skewb',
  fto: 'fto',
  ftoso: 'fto',
  mgmp: 'minx',
  mgmo: 'minx',
  sqrs: 'sq1',
  sq1h: 'sq1',
  clkwca: 'clock',
  clko: 'clock',
  pll: 'treino-pll',
  oll: 'treino-oll',
  coll: 'treino-coll',
  ll: 'treino-ll',
  f2l: 'treino-f2l',
  lsll2: 'treino-lsll',
}

const PENALTY_CODES = {
  0: PENALTY.none,
  2000: PENALTY.plusTwo,
  [-1]: PENALTY.dnf,
}

function parseMaybeJson(value, fallback) {
  if (value === undefined || value === null) return fallback
  if (typeof value !== 'string') return value
  try {
    return JSON.parse(value)
  } catch {
    return fallback
  }
}

function convertSolve(raw, event) {
  if (!Array.isArray(raw) || !Array.isArray(raw[0])) return null
  const [penaltyCode, time] = raw[0]
  const penalty = PENALTY_CODES[penaltyCode]
  if (!penalty || !Number.isFinite(time) || time < 0) return null
  const seconds = Number(raw[3])
  return {
    id: createId(),
    ms: Math.round(time),
    penalty,
    scramble: typeof raw[1] === 'string' ? raw[1] : '',
    event,
    date: new Date(Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : 0).toISOString(),
    inspectionMs: null,
  }
}

/**
 * Identificador de uma sessão importada: quantidade de tempos e o primeiro e
 * o último (data + tempo). Serve para avisar quando a mesma sessão já foi
 * importada antes.
 */
export function sessionFingerprint(solves) {
  if (solves.length === 0) return 'vazia'
  const edge = (solve) => `${solve.date}|${solve.ms}|${solve.penalty}`
  return `${solves.length}#${edge(solves[0])}#${edge(solves.at(-1))}`
}

/**
 * Lê o texto do arquivo do csTimer.
 *
 * @param {string} text conteúdo do arquivo `.txt` exportado
 * @returns {{
 *   sessions: { id: string, name: string, event: string, inspection: boolean, solves: object[], source: { app: 'cstimer', fingerprint: string } }[],
 *   skipped: { name: string, scrType: string, count: number }[],
 * }}
 * @throws {Error} com mensagem em português se o arquivo não for do csTimer
 */
export function parseCsTimerExport(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(i18n.t('errors.csTimerInvalidJson'))
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(i18n.t('errors.csTimerNotExport'))
  }

  const sessionKeys = Object.keys(data)
    .filter((key) => /^session\d+$/.test(key))
    .sort((a, b) => Number(a.slice(7)) - Number(b.slice(7)))
  if (sessionKeys.length === 0) {
    throw new Error(i18n.t('errors.csTimerNoSessions'))
  }

  const properties = parseMaybeJson(data.properties, {}) ?? {}
  const sessionData = parseMaybeJson(properties.sessionData, {}) ?? {}

  const sessions = []
  const skipped = []

  for (const key of sessionKeys) {
    const number = key.slice(7)
    const rawSolves = parseMaybeJson(data[key], [])
    if (!Array.isArray(rawSolves) || rawSolves.length === 0) continue

    const meta = sessionData[number] ?? {}
    const name = String(meta.name ?? number).trim() || number
    const scrType = String(meta.opt?.scrType ?? '333')
    const event = SCRAMBLE_TYPES[scrType]

    if (!event) {
      skipped.push({ name, scrType, count: rawSolves.length })
      continue
    }

    const solves = rawSolves.map((raw) => convertSolve(raw, event)).filter(Boolean)
    if (solves.length === 0) continue

    sessions.push({
      id: createId(),
      name: i18n.t('csTimer.sessionSuffix', { name }),
      event,
      inspection: defaultInspection(event),
      solves,
      source: { app: 'cstimer', fingerprint: sessionFingerprint(solves) },
    })
  }

  return { sessions, skipped }
}
