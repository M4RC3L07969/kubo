import { PENALTY, PLUS_TWO_MS } from './constants'

/**
 * Formata uma duração em milissegundos do jeito que cubista lê:
 * `9.87`, `12.34`, `1:02.50`. Corta (não arredonda) na precisão pedida,
 * como a WCA faz com tempos simples.
 *
 * @param {number|null|undefined} ms duração; `Infinity` = DNF; `null` = sem valor
 * @param {{ decimals?: 0|1|2 }} [options]
 * @returns {string}
 */
export function formatMs(ms, { decimals = 2 } = {}) {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return '-'
  if (ms === Infinity) return 'DNF'

  const safe = Math.max(0, ms)
  const unit = 10 ** (3 - decimals)
  const truncated = Math.floor(safe / unit) * unit
  const totalSeconds = Math.floor(truncated / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const fraction =
    decimals > 0
      ? `.${String(Math.floor((truncated % 1000) / unit)).padStart(decimals, '0')}`
      : ''

  if (minutes > 0) return `${minutes}:${String(seconds).padStart(2, '0')}${fraction}`
  return `${seconds}${fraction}`
}

/**
 * Valor de uma resolução usado em todas as estatísticas: tempo cortado nos
 * centésimos, mais 2 segundos se for +2, `Infinity` se for DNF.
 *
 * @param {{ ms: number, penalty: string }} solve
 * @returns {number}
 */
export function solveValue(solve) {
  if (solve.penalty === PENALTY.dnf) return Infinity
  const base = Math.floor(solve.ms / 10) * 10
  return solve.penalty === PENALTY.plusTwo ? base + PLUS_TWO_MS : base
}

/**
 * Texto curto de uma resolução na lista: `12.34`, `14.34+` ou `DNF`.
 *
 * @param {{ ms: number, penalty: string }} solve
 * @returns {string}
 */
export function formatSolve(solve) {
  if (solve.penalty === PENALTY.dnf) return 'DNF'
  const text = formatMs(solveValue(solve))
  return solve.penalty === PENALTY.plusTwo ? `${text}+` : text
}

/**
 * Texto completo usado nos detalhes: `DNF (12.34)`, `14.34 (12.34 + 2)`.
 *
 * @param {{ ms: number, penalty: string }} solve
 * @returns {string}
 */
export function describeSolve(solve) {
  const raw = formatMs(solve.ms)
  if (solve.penalty === PENALTY.dnf) return `DNF (${raw})`
  if (solve.penalty === PENALTY.plusTwo) return `${formatMs(solveValue(solve))} (${raw} + 2)`
  return raw
}
