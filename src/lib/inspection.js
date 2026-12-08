import { INSPECTION, PENALTY } from './constants'

/**
 * Penalidade de quem começa a resolução depois de `elapsedMs` de inspeção.
 * Nos casos de fronteira vale a penalidade maior (Regulamento da WCA, jan/2024):
 * menos de 15 s nada; de 15 s até antes de 17 s, +2; a partir de 17 s, DNF.
 *
 * @param {number|null} elapsedMs `null` quando a inspeção está desligada
 * @returns {'none'|'+2'|'dnf'}
 */
export function inspectionPenalty(elapsedMs) {
  if (elapsedMs === null || elapsedMs === undefined) return PENALTY.none
  if (elapsedMs >= INSPECTION.plusTwoUntil) return PENALTY.dnf
  if (elapsedMs >= INSPECTION.limit) return PENALTY.plusTwo
  return PENALTY.none
}

/**
 * Texto do mostrador durante a inspeção.
 *
 * @param {number} elapsedMs
 * @param {'up'|'down'} direction `up` conta 0→14, `down` conta 15→1
 * @returns {string}
 */
export function inspectionLabel(elapsedMs, direction) {
  if (elapsedMs >= INSPECTION.plusTwoUntil) return 'DNF'
  if (elapsedMs >= INSPECTION.limit) return '+2'
  const seconds = Math.floor(elapsedMs / 1000)
  return String(direction === 'down' ? INSPECTION.limit / 1000 - seconds : seconds)
}

/**
 * Aviso já atingido em `elapsedMs`: 8 s e 12 s, como o juiz avisa em competição.
 *
 * @param {number} elapsedMs
 * @returns {null|'8s'|'12s'}
 */
export function inspectionWarning(elapsedMs) {
  if (elapsedMs >= INSPECTION.secondWarning) return '12s'
  if (elapsedMs >= INSPECTION.firstWarning) return '8s'
  return null
}
