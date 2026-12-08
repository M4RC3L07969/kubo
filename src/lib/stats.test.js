import { describe, expect, it } from 'vitest'

import { averageOf, computeSessionStats, meanOf, trimCount } from './stats'

const s = (ms, penalty = 'none') => ({ ms, penalty })

describe('trimCount', () => {
  it('descarta 1 de cada lado no ao5 e ao12 e 5 no ao100', () => {
    expect(trimCount(5)).toBe(1)
    expect(trimCount(12)).toBe(1)
    expect(trimCount(100)).toBe(5)
  })
})

describe('meanOf (mo3)', () => {
  it('faz a média simples arredondada nos centésimos', () => {
    expect(meanOf([10000, 11000, 12010])).toBe(11000)
    expect(meanOf([10000, 10000, 10010])).toBe(10000)
  })

  it('vira DNF com qualquer DNF', () => {
    expect(meanOf([10000, Infinity, 12000])).toBe(Infinity)
  })

  it('devolve null para lista vazia', () => {
    expect(meanOf([])).toBeNull()
  })
})

describe('averageOf (aoN)', () => {
  it('descarta o melhor e o pior no ao5', () => {
    expect(averageOf([10000, 20000, 12000, 13000, 14000])).toBe(13000)
  })

  it('aceita um DNF no ao5 (ele é o pior descartado)', () => {
    expect(averageOf([10000, Infinity, 12000, 13000, 14000])).toBe(13000)
  })

  it('vira DNF com dois DNFs no ao5', () => {
    expect(averageOf([10000, Infinity, 12000, Infinity, 14000])).toBe(Infinity)
  })

  it('aceita até 5 DNFs no ao100', () => {
    const values = Array.from({ length: 100 }, (_, i) => 10000 + i * 10)
    for (let i = 0; i < 5; i++) values[i * 10] = Infinity
    expect(averageOf(values)).not.toBe(Infinity)
    values[95] = Infinity
    expect(averageOf(values)).toBe(Infinity)
  })
})

describe('computeSessionStats', () => {
  it('só calcula uma média quando há tempos suficientes', () => {
    const stats = computeSessionStats([s(10000), s(11000), s(12000), s(13000)])
    expect(stats.rows[1].mo3).toBeNull()
    expect(stats.rows[2].mo3).toBe(11000)
    expect(stats.rows[3].ao5).toBeNull()
    expect(stats.current.ao100).toBeNull()
  })

  it('considera +2 e DNF nos valores', () => {
    const stats = computeSessionStats([s(10000, '+2'), s(9000, 'dnf'), s(11000)])
    expect(stats.rows[0].single).toBe(12000)
    expect(stats.rows[1].single).toBe(Infinity)
    expect(stats.rows[2].mo3).toBe(Infinity)
    expect(stats.validCount).toBe(2)
    expect(stats.sessionMean).toBe(11500)
  })

  it('corta o tempo simples nos centésimos', () => {
    const stats = computeSessionStats([s(12349)])
    expect(stats.rows[0].single).toBe(12340)
  })

  it('marca cada recorde no momento em que aconteceu', () => {
    const stats = computeSessionStats([s(15000), s(14000), s(14000), s(16000), s(13000)])
    expect(stats.rows.map((row) => Boolean(row.records.single))).toEqual([true, true, false, false, true])
    expect(stats.best.single).toBe(13000)
  })

  it('não marca DNF como recorde', () => {
    const stats = computeSessionStats([s(15000, 'dnf'), s(16000)])
    expect(stats.rows[0].records.single).toBeUndefined()
    expect(stats.rows[1].records.single).toBe(true)
  })

  it('marca recorde de média', () => {
    const times = [15000, 15000, 15000, 15000, 15000, 10000, 10000, 10000]
    const stats = computeSessionStats(times.map((ms) => s(ms)))
    expect(stats.rows[4].records.ao5).toBe(true)
    expect(stats.rows[5].records.ao5).toBeUndefined()
    expect(stats.rows[6].records.ao5).toBe(true)
    expect(stats.rows[7].records.ao5).toBe(true)
  })

  it('melhor média é DNF quando todas as médias foram DNF', () => {
    const stats = computeSessionStats([s(1, 'dnf'), s(1, 'dnf'), s(1000)])
    expect(stats.best.mo3).toBe(Infinity)
    expect(stats.best.ao5).toBeNull()
  })
})
