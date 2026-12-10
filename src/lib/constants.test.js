import { describe, expect, it } from 'vitest'

import { defaultInspection, EVENT_GROUPS, EVENT_ID_PATTERN, EVENTS, eventName, isBlindEvent } from './constants'
import { TRAINING_MODES } from './training'
import { normalizeData } from './storage'

describe('modalidades', () => {
  it('todo código segue o formato aceito pelo banco', () => {
    for (const event of EVENTS) expect(event.id).toMatch(EVENT_ID_PATTERN)
  })

  it('toda modalidade está em um grupo do menu', () => {
    const groups = new Set(EVENT_GROUPS.map((group) => group.id))
    for (const event of EVENTS) expect(groups.has(event.group), event.id).toBe(true)
  })

  it('só as modalidades às cegas são BLD', () => {
    expect(EVENTS.filter((event) => isBlindEvent(event.id)).map((event) => event.id)).toEqual([
      '333bf',
      '444bf',
      '555bf',
    ])
  })

  it('treinos e BLD começam sem inspeção; o resto com', () => {
    expect(defaultInspection('333')).toBe(true)
    expect(defaultInspection('333bf')).toBe(false)
    expect(defaultInspection('treino-pll')).toBe(false)
  })

  it('todo treino aponta para um modo que existe', () => {
    for (const event of EVENTS.filter((item) => item.training)) {
      expect(TRAINING_MODES[event.training], event.id).toBeDefined()
    }
  })

  it('mostra o nome de cada modalidade', () => {
    expect(eventName('minx')).toBe('Megaminx')
    expect(eventName('333oh')).toBe('3x3 OH')
  })

  it('os dados salvos guardam as modalidades novas', () => {
    const data = normalizeData({
      sessions: [{ id: 'x', name: 'Mega', event: 'minx', inspection: true, solves: [{ ms: 60000, event: 'minx' }] }],
    })
    expect(data.sessions[0].event).toBe('minx')
    expect(data.sessions[0].solves[0].event).toBe('minx')
  })
})
