/**
 * Modalidades. `id` é o código do evento na WCA, usado pelo cubing.js para
 * gerar o embaralhamento no mesmo padrão exigido em competição. `blind` marca
 * as modalidades às cegas, que não têm inspeção.
 *
 * FTO passa a ser oficial em 2 de janeiro de 2027. Clock continua oficial até o
 * Mundial de julho de 2027 e depois fica aqui para quem quiser seguir treinando.
 */
export const EVENTS = [
  { id: '222', name: '2x2', group: 'cubes' },
  { id: '333', name: '3x3', group: 'cubes' },
  { id: '444', name: '4x4', group: 'cubes' },
  { id: '555', name: '5x5', group: 'cubes' },
  { id: '666', name: '6x6', group: 'cubes' },
  { id: '777', name: '7x7', group: 'cubes' },
  { id: 'pyram', name: 'Pyraminx', group: 'other' },
  { id: 'skewb', name: 'Skewb', group: 'other' },
  { id: 'fto', name: 'FTO', group: 'other' },
  { id: 'minx', name: 'Megaminx', group: 'other' },
  { id: 'sq1', name: 'Square-1', group: 'other' },
  { id: 'clock', name: 'Clock', group: 'other' },
  { id: '333oh', name: '3x3 OH', group: 'oh' },
  { id: '333bf', name: '3BLD', group: 'blind', blind: true },
  { id: '444bf', name: '4BLD', group: 'blind', blind: true },
  { id: '555bf', name: '5BLD', group: 'blind', blind: true },
]

/** Grupos do menu de modalidades, na ordem em que aparecem. */
export const EVENT_GROUPS = [
  { id: 'cubes', label: 'Cubos' },
  { id: 'other', label: 'Outros' },
  { id: 'oh', label: 'Uma mão' },
  { id: 'blind', label: 'Às cegas' },
]

/**
 * Formato aceito para o código de uma modalidade (o banco usa a mesma regra):
 * letras minúsculas, números e hífen, até 32 caracteres.
 */
export const EVENT_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,31}$/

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

export function findEvent(eventId) {
  return EVENTS.find((event) => event.id === eventId) ?? null
}

export function eventName(eventId) {
  return findEvent(eventId)?.name ?? eventId
}

/** Às cegas não tem inspeção: a sessão já começa com ela desligada. */
export function isBlindEvent(eventId) {
  return findEvent(eventId)?.blind === true
}
