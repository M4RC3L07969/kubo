import { PENALTY } from './constants'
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
 * Só entram sessões de 2x2, 3x3 e 4x4. As demais são listadas em `skipped`.
 */

const SCRAMBLE_TYPES = {
  '222so': { event: '222' },
  '222o': { event: '222' },
  2223: { event: '222' },
  2226: { event: '222' },
  333: { event: '333' },
  '333o': { event: '333' },
  '333oh': { event: '333' },
  '333ft': { event: '333' },
  '333ni': { event: '333', blind: true },
  '444wca': { event: '444' },
  '444m': { event: '444' },
  444: { event: '444' },
  '444o': { event: '444' },
  '444yj': { event: '444' },
  '444bld': { event: '444', blind: true },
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
    throw new Error('O arquivo não é um JSON válido. Use "Exportar para arquivo" no csTimer.')
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('O arquivo não parece ser uma exportação do csTimer.')
  }

  const sessionKeys = Object.keys(data)
    .filter((key) => /^session\d+$/.test(key))
    .sort((a, b) => Number(a.slice(7)) - Number(b.slice(7)))
  if (sessionKeys.length === 0) {
    throw new Error('O arquivo não tem nenhuma sessão do csTimer.')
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
    const type = SCRAMBLE_TYPES[scrType]

    if (!type) {
      skipped.push({ name, scrType, count: rawSolves.length })
      continue
    }

    const solves = rawSolves.map((raw) => convertSolve(raw, type.event)).filter(Boolean)
    if (solves.length === 0) continue

    sessions.push({
      id: createId(),
      name: `${name} (csTimer)`,
      event: type.event,
      inspection: !type.blind,
      solves,
      source: { app: 'cstimer', fingerprint: sessionFingerprint(solves) },
    })
  }

  return { sessions, skipped }
}
