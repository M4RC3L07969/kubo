import { i18n } from '@/i18n'

/**
 * Modalidades. `id` é o código do evento na WCA, usado pelo cubing.js para
 * gerar o embaralhamento no mesmo padrão exigido em competição; `puzzle` é o
 * quebra-cabeça usado no desenho do embaralhamento. `blind` marca as
 * modalidades às cegas, que não têm inspeção. `training` marca os treinos de
 * 3x3 (não oficiais) e diz qual parte do cubo fica embaralhada: PLL, OLL,
 * último layer, tudo menos a cruz (F2L + LL) ou o último par + LL.
 *
 * FTO passa a ser oficial em 2 de janeiro de 2027. Clock continua oficial até o
 * Mundial de julho de 2027 e depois fica aqui para quem quiser seguir treinando.
 */
export const EVENTS = [
  { id: '222', name: '2x2', group: 'cubes', puzzle: '2x2x2' },
  { id: '333', name: '3x3', group: 'cubes', puzzle: '3x3x3' },
  { id: '444', name: '4x4', group: 'cubes', puzzle: '4x4x4' },
  { id: '555', name: '5x5', group: 'cubes', puzzle: '5x5x5' },
  { id: '666', name: '6x6', group: 'cubes', puzzle: '6x6x6' },
  { id: '777', name: '7x7', group: 'cubes', puzzle: '7x7x7' },
  { id: 'pyram', name: 'Pyraminx', group: 'other', puzzle: 'pyraminx' },
  { id: 'skewb', name: 'Skewb', group: 'other', puzzle: 'skewb' },
  { id: 'fto', name: 'FTO', group: 'other', puzzle: 'fto' },
  { id: 'minx', name: 'Megaminx', group: 'other', puzzle: 'megaminx' },
  { id: 'sq1', name: 'Square-1', group: 'other', puzzle: 'square1' },
  { id: 'clock', name: 'Clock', group: 'other', puzzle: 'clock' },
  { id: '333oh', name: '3x3 OH', group: 'oh', puzzle: '3x3x3' },
  { id: '333bf', name: '3BLD', group: 'blind', blind: true, puzzle: '3x3x3' },
  { id: '444bf', name: '4BLD', group: 'blind', blind: true, puzzle: '4x4x4' },
  { id: '555bf', name: '5BLD', group: 'blind', blind: true, puzzle: '5x5x5' },
  { id: 'treino-pll', name: 'PLL', group: 'training', training: 'pll', puzzle: '3x3x3' },
  { id: 'treino-oll', name: 'OLL', group: 'training', training: 'oll', puzzle: '3x3x3' },
  { id: 'treino-vhls', name: 'VHLS', group: 'training', training: 'vhls', puzzle: '3x3x3' },
  { id: 'treino-coll', name: 'COLL', group: 'training', training: 'coll', puzzle: '3x3x3' },
  { id: 'treino-ll', name: 'Último layer', group: 'training', training: 'll', puzzle: '3x3x3' },
  { id: 'treino-f2l', name: 'Cross pronta', group: 'training', training: 'f2l', puzzle: '3x3x3' },
  { id: 'treino-lsll', name: 'Último par', group: 'training', training: 'lsll', puzzle: '3x3x3' },
]

/** Grupos do menu de modalidades, na ordem em que aparecem. */
export const EVENT_GROUPS = ['cubes', 'other', 'oh', 'blind', 'training']

/** Nome do grupo do menu no idioma atual. */
export function eventGroupName(groupId) {
  return i18n.t(`events.groups.${groupId}`)
}

/**
 * Formato aceito para o código de uma modalidade (o banco usa a mesma regra):
 * letras minúsculas, números e hífen, até 32 caracteres.
 */
export const EVENT_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,31}$/

export const DEFAULT_EVENT = '333'

export const HOLD_OPTIONS = ['300', '550', '1000']
export const HOLD_MS = 300

export const INSPECTION_HOLD_MS = 100

export function holdSeconds(holdTime, language) {
  const ms = Number(holdTime) || HOLD_MS
  return (ms / 1000).toLocaleString(language, { maximumFractionDigits: 2 })
}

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

/** Nome da modalidade no idioma atual (só alguns treinos mudam de nome). */
export function eventName(eventId) {
  const event = findEvent(eventId)
  if (!event) return eventId
  return i18n.t(`events.names.${eventId}`, { defaultValue: event.name })
}

export function isBlindEvent(eventId) {
  return findEvent(eventId)?.blind === true
}

/**
 * Se a sessão começa com inspeção. Às cegas não tem inspeção pela regra, e
 * nos treinos ela atrapalha mais do que ajuda.
 */
export function defaultInspection(eventId) {
  const event = findEvent(eventId)
  return !(event?.blind || event?.training)
}
