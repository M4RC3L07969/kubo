import { describe, expect, it } from 'vitest'

import { describeSolve, formatMs, formatSolve, solveValue } from './time'

describe('formatMs', () => {
  it('formata segundos com centésimos, cortando', () => {
    expect(formatMs(9876)).toBe('9.87')
    expect(formatMs(12349)).toBe('12.34')
    expect(formatMs(0)).toBe('0.00')
  })

  it('formata minutos', () => {
    expect(formatMs(62500)).toBe('1:02.50')
  })

  it('respeita a precisão pedida', () => {
    expect(formatMs(12349, { decimals: 1 })).toBe('12.3')
    expect(formatMs(12349, { decimals: 0 })).toBe('12')
  })

  it('trata DNF e ausência de valor', () => {
    expect(formatMs(Infinity)).toBe('DNF')
    expect(formatMs(null)).toBe('-')
  })
})

describe('solves', () => {
  it('aplica +2 e DNF', () => {
    expect(solveValue({ ms: 12349, penalty: '+2' })).toBe(14340)
    expect(solveValue({ ms: 12349, penalty: 'dnf' })).toBe(Infinity)
    expect(formatSolve({ ms: 12349, penalty: '+2' })).toBe('14.34+')
    expect(formatSolve({ ms: 12349, penalty: 'dnf' })).toBe('DNF')
    expect(describeSolve({ ms: 12349, penalty: 'dnf' })).toBe('DNF (12.34)')
    expect(describeSolve({ ms: 12349, penalty: '+2' })).toBe('14.34 (12.34 + 2)')
  })
})
