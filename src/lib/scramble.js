import { randomScrambleForEvent } from 'cubing/scramble'
import { setSearchDebug } from 'cubing/search'

import { findEvent } from './constants'
import { trainingScramble } from './training'

/**
 * Embaralhamentos no padrão exigido pela WCA em competição, gerados pelo
 * cubing.js dentro de um Web Worker: estado aleatório onde a WCA usa estado
 * aleatório (2x2 a 4x4, Pyraminx, Skewb, FTO, Square-1, Clock, 3BLD, 4BLD) e movimentos
 * aleatórios onde ela usa movimentos aleatórios (5x5 a 7x7, 5BLD, Megaminx).
 * Os treinos de 3x3 vêm de `training.js`.
 *
 * Para não deixar ninguém esperando, sempre existe um embaralhamento
 * "na fila" por cubo: quando um é usado, o próximo já começa a ser gerado.
 * 4x4 e 4BLD são os mais lentos: o primeiro pode levar alguns segundos.
 */

setSearchDebug({ logPerf: false })

const queue = new Map()

/**
 * Chave da fila de embaralhamentos. Nos treinos, a cor da cruz e os casos
 * escolhidos fazem parte da chave (o embaralhamento muda com eles); nas outras
 * modalidades é o próprio código da modalidade.
 *
 * @param {string} eventId
 * @param {'white' | 'yellow'} cross
 * @param {string[]} [cases] ids dos casos sorteados no treino (vazio = todos)
 * @returns {string}
 */
export function scrambleKey(eventId, cross, cases = []) {
  if (!findEvent(eventId)?.training) return eventId
  return cases.length > 0 ? `${eventId}:${cross}:${cases.join(',')}` : `${eventId}:${cross}`
}

function generate(key) {
  const [eventId, cross, cases] = key.split(':')
  const training = findEvent(eventId)?.training
  if (training) return trainingScramble(training, { cross, cases: cases ? cases.split(',') : [] })
  return randomScrambleForEvent(eventId).then((alg) => alg.toString())
}

/**
 * Entrega um embaralhamento novo para o cubo e já deixa o próximo sendo gerado.
 *
 * @param {string} eventId chave de `scrambleKey` (`222`, `333`, `minx`, `treino-pll:white`…)
 * @returns {Promise<string>}
 */
export function nextScramble(eventId) {
  const ready = queue.get(eventId) ?? generate(eventId)
  const following = generate(eventId)
  following.catch(() => queue.delete(eventId))
  queue.set(eventId, following)
  return ready
}

/** Começa a gerar um embaralhamento antes de ele ser pedido. */
export function warmUp(eventId) {
  if (!queue.has(eventId)) {
    const pending = generate(eventId)
    pending.catch(() => queue.delete(eventId))
    queue.set(eventId, pending)
  }
}
