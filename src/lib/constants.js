/**
 * Cubos suportados. `id` é o código do evento na WCA, usado pelo cubing.js
 * para gerar embaralhamentos de estado aleatório.
 */
export const EVENTS = [
  { id: '222', name: '2x2' },
  { id: '333', name: '3x3' },
  { id: '444', name: '4x4' },
]

export const DEFAULT_EVENT = '333'

/** Tempo (ms) que a barra de espaço precisa ficar pressionada para liberar o início. */
export const HOLD_MS = 300

/** Regras de inspeção da WCA (Regulamento A3), em milissegundos. */
export const INSPECTION = {
  limit: 15000,
  plusTwoUntil: 17000,
  firstWarning: 8000,
  secondWarning: 12000,
}

export const PLUS_TWO_MS = 2000

export const PENALTY = {
  none: 'none',
  plusTwo: '+2',
  dnf: 'dnf',
}

export function eventName(eventId) {
  return EVENTS.find((event) => event.id === eventId)?.name ?? eventId
}
