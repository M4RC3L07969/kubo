import { describe, expect, it } from 'vitest'

import { EXTERNAL_PHASE, GAN_STATE, ganTransition, initialExternalState, stackmatTransition } from './external-timer'

function run(transition, messages) {
  let state = initialExternalState
  const solves = []
  messages.forEach((message, index) => {
    const result = transition(state, message, index * 100)
    state = result.state
    if (result.solveMs !== null) solves.push(result.solveMs)
  })
  return { state, solves }
}

const packet = (status, ms) => ({ status, ms })

describe('stackmatTransition', () => {
  it('uma resolução completa vira um tempo só, mesmo com o pacote de parado repetido', () => {
    const { state, solves } = run(stackmatTransition, [
      packet('I', 0),
      packet('L', 0),
      packet('C', 0),
      packet('A', 0),
      packet(' ', 120),
      packet(' ', 5120),
      packet('S', 12340),
      packet('S', 12340),
      packet('S', 12340),
    ])
    expect(solves).toEqual([12340])
    expect(state).toMatchObject({ phase: EXTERNAL_PHASE.stopped, ms: 12340 })
  })

  it('ao ligar, o tempo que já estava no visor não é salvo', () => {
    expect(run(stackmatTransition, [packet('S', 9990), packet('S', 9990), packet('C', 9990)]).solves).toEqual([])
  })

  it('se o pacote de parado se perder, parar de correr com tempo no visor ainda salva', () => {
    expect(run(stackmatTransition, [packet(' ', 1000), packet(' ', 8000), packet('C', 8730)]).solves).toEqual([8730])
  })

  it('as fases acompanham as mãos e a luz verde', () => {
    expect(stackmatTransition(initialExternalState, packet('L', 0), 0).state.phase).toBe(EXTERNAL_PHASE.hands)
    expect(stackmatTransition(initialExternalState, packet('A', 0), 0).state.phase).toBe(EXTERNAL_PHASE.ready)
    const running = stackmatTransition(initialExternalState, packet(' ', 2500), 10_000).state
    expect(running).toMatchObject({ phase: EXTERNAL_PHASE.running, startedAt: 7500 })
  })

  it('duas resoluções seguidas, com o timer zerado no meio', () => {
    const { solves } = run(stackmatTransition, [
      packet(' ', 100),
      packet('S', 11000),
      packet('I', 0),
      packet('A', 0),
      packet(' ', 100),
      packet('S', 9500),
    ])
    expect(solves).toEqual([11000, 9500])
  })
})

describe('ganTransition', () => {
  const event = (state, ms) => ({ state, ...(ms === undefined ? {} : { recordedTime: { asTimestamp: ms } }) })

  it('mãos, luz verde, corre e para: salva o tempo que o timer mandou', () => {
    const { state, solves } = run(ganTransition, [
      event(GAN_STATE.handsOn),
      event(GAN_STATE.getSet),
      event(GAN_STATE.running),
      event(GAN_STATE.stopped, 10456),
      event(GAN_STATE.finished),
    ])
    expect(solves).toEqual([10456])
    expect(state).toMatchObject({ phase: EXTERNAL_PHASE.stopped, ms: 10456 })
  })

  it('parado sem ter visto começar (ao conectar) não salva', () => {
    expect(run(ganTransition, [event(GAN_STATE.stopped, 7000)]).solves).toEqual([])
  })

  it('tirar as mãos antes da hora volta ao que estava', () => {
    const { state } = run(ganTransition, [event(GAN_STATE.handsOn), event(GAN_STATE.handsOff)])
    expect(state.phase).toBe(EXTERNAL_PHASE.idle)
  })
})
