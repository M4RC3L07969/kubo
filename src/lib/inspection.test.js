import { describe, expect, it } from 'vitest'

import { inspectionLabel, inspectionPenalty, inspectionWarning } from './inspection'

describe('inspectionPenalty', () => {
  it('sem penalidade antes de 15 s', () => {
    expect(inspectionPenalty(0)).toBe('none')
    expect(inspectionPenalty(14999)).toBe('none')
  })

  it('+2 de 15 s até antes de 17 s (15 s em ponto já é +2)', () => {
    expect(inspectionPenalty(15000)).toBe('+2')
    expect(inspectionPenalty(16999)).toBe('+2')
  })

  it('DNF a partir de 17 s', () => {
    expect(inspectionPenalty(17000)).toBe('dnf')
    expect(inspectionPenalty(40000)).toBe('dnf')
  })

  it('sem inspeção não há penalidade', () => {
    expect(inspectionPenalty(null)).toBe('none')
  })
})

describe('inspectionLabel', () => {
  it('conta para cima', () => {
    expect(inspectionLabel(0, 'up')).toBe('0')
    expect(inspectionLabel(14999, 'up')).toBe('14')
  })

  it('conta para baixo', () => {
    expect(inspectionLabel(0, 'down')).toBe('15')
    expect(inspectionLabel(14999, 'down')).toBe('1')
  })

  it('mostra +2 e DNF depois do limite', () => {
    expect(inspectionLabel(15000, 'up')).toBe('+2')
    expect(inspectionLabel(17000, 'down')).toBe('DNF')
  })
})

describe('inspectionWarning', () => {
  it('avisa aos 8 s e aos 12 s', () => {
    expect(inspectionWarning(7999)).toBeNull()
    expect(inspectionWarning(8000)).toBe('8s')
    expect(inspectionWarning(12000)).toBe('12s')
  })
})
