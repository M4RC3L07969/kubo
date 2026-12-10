import { describe, expect, it } from 'vitest'

import {
  averageDetail,
  averageOf,
  computeSessionStats,
  distribution,
  meanOf,
  STAT_DEFS,
  standardDeviation,
  trimCount,
} from './stats'
import { solveValue } from './time'

const s = (ms, penalty = 'none') => ({ ms, penalty })

describe('trimCount', () => {
  it('descarta 1 de cada lado no ao5 e ao12 e 5 no ao100', () => {
    expect(trimCount(5)).toBe(1)
    expect(trimCount(12)).toBe(1)
    expect(trimCount(100)).toBe(5)
    expect(trimCount(50)).toBe(3)
    expect(trimCount(1000)).toBe(50)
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

function randomSolves(count, seed = 1) {
  let state = seed
  const random = () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
  return Array.from({ length: count }, () => {
    const roll = random()
    const penalty = roll < 0.04 ? 'dnf' : roll < 0.08 ? '+2' : 'none'
    return s(8000 + Math.floor(random() * 12000), penalty)
  })
}

describe('computeSessionStats com janela deslizante', () => {
  it('dá exatamente o mesmo resultado que recalcular cada média do zero', () => {
    const solves = randomSolves(1150)
    const values = solves.map(solveValue)
    const stats = computeSessionStats(solves)
    for (const def of STAT_DEFS) {
      for (let index = def.size - 1; index < values.length; index += def.size > 100 ? 37 : 1) {
        const window = values.slice(index + 1 - def.size, index + 1)
        const expected = def.kind === 'mean' ? meanOf(window) : averageOf(window)
        expect(stats.rows[index][def.key], `${def.key} em ${index}`).toBe(expected)
      }
    }
  })

  it('aguenta janelas com vários DNFs (ao50 aceita até 3)', () => {
    const solves = Array.from({ length: 50 }, (_, i) => s(10000 + i * 10))
    solves[0].penalty = 'dnf'
    solves[1].penalty = 'dnf'
    solves[2].penalty = 'dnf'
    expect(computeSessionStats(solves).current.ao50).toBe(averageOf(solves.map(solveValue)))
    solves[3].penalty = 'dnf'
    expect(computeSessionStats(solves).current.ao50).toBe(Infinity)
  })

  it('calcula 10 mil tempos rápido', () => {
    const solves = randomSolves(10000, 7)
    const started = performance.now()
    const stats = computeSessionStats(solves)
    expect(stats.current.ao1000).not.toBeNull()
    expect(performance.now() - started).toBeLessThan(1500)
  })

  it('aponta onde terminou cada melhor marca', () => {
    const stats = computeSessionStats([s(15000), s(12000), s(14000), s(13000), s(16000), s(11000)])
    expect(stats.bestIndex.single).toBe(5)
    expect(stats.bestIndex.mo3).toBe(3)
    expect(stats.bestIndex.ao12).toBeNull()
  })
})

describe('standardDeviation', () => {
  it('mede o quanto os tempos variam, sem os DNFs', () => {
    expect(standardDeviation([10000, 12000])).toBe(1000)
    expect(standardDeviation([10000, 12000, Infinity])).toBe(1000)
    expect(standardDeviation([11000])).toBe(0)
    expect(standardDeviation([Infinity])).toBeNull()
  })

  it('vem junto nas estatísticas da sessão', () => {
    expect(computeSessionStats([s(10000), s(12000), s(1, 'dnf')]).sigma).toBe(1000)
  })
})

describe('averageDetail', () => {
  it('marca o melhor e o pior do ao5 como descartados', () => {
    const solves = [s(20000), s(13000), s(10000), s(12000), s(1, 'dnf'), s(14000)]
    const detail = averageDetail(solves, 'ao5', 5)
    expect(detail.start).toBe(1)
    expect(detail.items.map((item) => item.trimmed)).toEqual([false, true, false, true, false])
    expect(detail.value).toBe(13000)
    expect(detail.sigma).toBe(820)
  })

  it('em empate descarta o que veio primeiro', () => {
    const detail = averageDetail([s(10000), s(10000), s(12000), s(13000), s(13000)], 'ao5', 4)
    expect(detail.items.map((item) => item.trimmed)).toEqual([true, false, false, false, true])
  })

  it('não descarta nada no mo3', () => {
    const detail = averageDetail([s(10000), s(11000), s(12000)], 'mo3', 2)
    expect(detail.items.every((item) => !item.trimmed)).toBe(true)
    expect(detail.value).toBe(11000)
  })

  it('confere com a média da tabela', () => {
    const solves = randomSolves(120, 3)
    const stats = computeSessionStats(solves)
    expect(averageDetail(solves, 'ao100', 110).value).toBe(stats.rows[110].ao100)
    expect(averageDetail(solves, 'ao12', 119).value).toBe(stats.current.ao12)
  })

  it('devolve null sem tempos suficientes', () => {
    expect(averageDetail([s(1000)], 'ao5', 0)).toBeNull()
  })
})

describe('distribution', () => {
  it('conta os tempos por faixa de 1 s e acumula quantos ficaram abaixo', () => {
    const result = distribution([12100, 12900, 13050, 14999, Infinity])
    expect(result.width).toBe(1000)
    expect(result.total).toBe(4)
    expect(result.buckets.map((b) => [b.from, b.count, b.below])).toEqual([
      [12000, 2, 2],
      [13000, 1, 3],
      [14000, 1, 4],
    ])
  })

  it('usa faixas mais largas quando os tempos se espalham muito', () => {
    const values = Array.from({ length: 200 }, (_, i) => 40000 + i * 500)
    const result = distribution(values)
    expect(result.width).toBe(5000)
    expect(result.buckets).toHaveLength(20)
    expect(result.buckets.reduce((total, b) => total + b.count, 0)).toBe(200)
  })

  it('não deixa um tempo muito fora da curva esticar a escala', () => {
    const values = [...Array.from({ length: 300 }, (_, i) => 10000 + (i % 10) * 1000), 95000]
    const result = distribution(values)
    expect(result.width).toBe(1000)
    expect(result.buckets.at(-1).openEnd).toBe(true)
    expect(result.buckets.at(-1).below).toBe(301)
  })

  it('devolve vazio sem tempos válidos', () => {
    expect(distribution([Infinity])).toEqual({ width: 0, total: 0, buckets: [] })
  })
})
