import { PENALTY } from './constants'

const MAX_MS = 60 * 60 * 1000 - 10

/**
 * Lê um tempo digitado, como no csTimer:
 *
 * - `12.34`, `12.3`, `1:02.34`, `1:02` (minutos:segundos);
 * - só números: os dois últimos são centésimos e os dois antes, segundos
 *   (`1234` → 12.34, `12345` → 1:23.45, `5` → 0.05);
 * - `+` no fim (ou `+2`) soma 2 segundos de penalidade: `12.34+`;
 * - `DNF` sozinho, ou `DNF(12.34)` para guardar o tempo junto.
 *
 * Aceita vírgula no lugar do ponto. Devolve `null` se não der para ler, ou se
 * passar de 59:59.99.
 *
 * @param {string} text
 * @returns {{ ms: number, penalty: string } | null}
 */
export function parseTypedTime(text) {
  if (typeof text !== 'string') return null
  let value = text.trim().replace(/\s+/g, '').replace(',', '.').toUpperCase()
  if (!value) return null

  const dnf = value.match(/^DNF(?:\((.*)\))?$/)
  if (dnf) {
    if (dnf[1] === undefined) return { ms: 0, penalty: PENALTY.dnf }
    const inner = parseClock(dnf[1])
    return inner === null ? null : { ms: inner, penalty: PENALTY.dnf }
  }

  let penalty = PENALTY.none
  const plus = value.match(/^(.*?)\+2?$/)
  if (plus) {
    penalty = PENALTY.plusTwo
    value = plus[1]
  }
  const ms = parseClock(value)
  if (ms === null || ms === 0) return null
  return { ms, penalty }
}

function parseClock(value) {
  let ms = null
  if (/^\d{1,6}$/.test(value)) {
    const padded = value.padStart(5, '0')
    const centis = Number(padded.slice(-2))
    const seconds = Number(padded.slice(-4, -2))
    const minutes = Number(padded.slice(0, -4))
    if (seconds >= 60) return null
    ms = (minutes * 60 + seconds) * 1000 + centis * 10
  } else {
    const match = value.match(/^(?:(\d{1,2}):)?(\d{1,2}|\d{1,4}(?=\.)|)(?:\.(\d{1,3}))?$/)
    if (!match || (!match[2] && !match[3])) return null
    const minutes = Number(match[1] ?? 0)
    const seconds = Number(match[2] || 0)
    if (match[1] !== undefined && seconds >= 60) return null
    const fraction = Number((match[3] ?? '').padEnd(3, '0'))
    ms = (minutes * 60 + seconds) * 1000 + fraction
  }
  return ms > MAX_MS ? null : ms
}
