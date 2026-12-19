import { describe, expect, it } from 'vitest'

import { PHASE, initialTimerState, isInspectionPhase, timerTransition } from './timer-machine'

function run(actions, state = initialTimerState) {
  return actions.reduce(timerTransition, state)
}

describe('sem inspeção', () => {
  it('segura, fica pronto, solta e começa; aperta e para', () => {
    let state = run([{ type: 'press', now: 0, useInspection: false }])
    expect(state.phase).toBe(PHASE.holding)
    state = run([{ type: 'holdComplete' }, { type: 'release', now: 400 }], state)
    expect(state.phase).toBe(PHASE.running)
    state = run([{ type: 'press', now: 10400 }], state)
    expect(state.phase).toBe(PHASE.stopped)
    expect(state.result).toEqual({ ms: 10000, inspectionMs: null, forcedDnf: false })
    state = run([{ type: 'release', now: 10500 }], state)
    expect(state.phase).toBe(PHASE.idle)
  })

  it('soltar antes do tempo mínimo não começa', () => {
    const state = run([
      { type: 'press', now: 0, useInspection: false },
      { type: 'release', now: 100 },
    ])
    expect(state.phase).toBe(PHASE.idle)
  })

  it('qualquer tecla para a resolução', () => {
    const state = run([
      { type: 'press', now: 0, useInspection: false },
      { type: 'holdComplete' },
      { type: 'release', now: 300 },
      { type: 'stopKey', now: 5300 },
    ])
    expect(state.phase).toBe(PHASE.idle)
    expect(state.result.ms).toBe(5000)
  })

  it('Esc durante a resolução registra DNF', () => {
    const state = run([
      { type: 'press', now: 0, useInspection: false },
      { type: 'holdComplete' },
      { type: 'release', now: 300 },
      { type: 'cancel', now: 2300 },
    ])
    expect(state.result.forcedDnf).toBe(true)
  })
})

describe('com inspeção', () => {
  it('segurar e soltar inicia a inspeção e guarda quanto tempo ela durou', () => {
    let state = run([{ type: 'press', now: 0, useInspection: true }])
    expect(state.phase).toBe(PHASE.arming)
    state = run([{ type: 'holdComplete' }], state)
    expect(state.phase).toBe(PHASE.armed)
    state = run([{ type: 'release', now: 100 }], state)
    expect(state.phase).toBe(PHASE.inspecting)
    expect(isInspectionPhase(state)).toBe(true)
    state = run([{ type: 'press', now: 9000 }], state)
    expect(state.phase).toBe(PHASE.holding)
    state = run([{ type: 'release', now: 9100 }], state)
    expect(state.phase).toBe(PHASE.inspecting)
    state = run(
      [{ type: 'press', now: 15000 }, { type: 'holdComplete' }, { type: 'release', now: 15600 }],
      state,
    )
    expect(state.phase).toBe(PHASE.running)
    expect(state.inspectionMs).toBe(15500)
    state = run([{ type: 'press', now: 25600 }], state)
    expect(state.result).toEqual({ ms: 10000, inspectionMs: 15500, forcedDnf: false })
  })

  it('soltar antes do tempo mínimo não inicia a inspeção', () => {
    const state = run([
      { type: 'press', now: 0, useInspection: true },
      { type: 'release', now: 100 },
    ])
    expect(state).toEqual(initialTimerState)
  })

  it('perder o foco segurando não inicia a resolução e mantém a inspeção', () => {
    const state = run([
      { type: 'press', now: 0, useInspection: true },
      { type: 'holdComplete' },
      { type: 'release', now: 100 },
      { type: 'press', now: 5000 },
      { type: 'holdComplete' },
      { type: 'abortHold' },
    ])
    expect(state.phase).toBe(PHASE.inspecting)
    expect(state.inspectionStart).toBe(100)
  })

  it('Esc cancela a inspeção', () => {
    const state = run([
      { type: 'press', now: 0, useInspection: true },
      { type: 'holdComplete' },
      { type: 'release', now: 100 },
      { type: 'cancel', now: 3000 },
    ])
    expect(state.phase).toBe(PHASE.idle)
    expect(state.result).toBeNull()
  })
})
