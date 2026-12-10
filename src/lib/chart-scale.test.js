import { describe, expect, it } from 'vitest'

import { linearScale, niceTicks, spreadLabels } from './chart-scale'

describe('niceTicks', () => {
  it('usa passos redondos que cobrem o intervalo', () => {
    expect(niceTicks(9100, 18700, 5)).toEqual([8000, 10000, 12000, 14000, 16000, 18000, 20000])
    expect(niceTicks(0, 100, 5)).toEqual([0, 20, 40, 60, 80, 100])
  })

  it('abre um intervalo quando todos os valores são iguais', () => {
    const ticks = niceTicks(12000, 12000)
    expect(ticks[0]).toBeLessThan(12000)
    expect(ticks.at(-1)).toBeGreaterThan(12000)
  })
})

describe('linearScale', () => {
  it('converte valor em posição, inclusive invertida', () => {
    const y = linearScale([10, 20], [200, 0])
    expect(y(10)).toBe(200)
    expect(y(15)).toBe(100)
  })
})

describe('spreadLabels', () => {
  it('afasta rótulos colados sem trocar a ordem', () => {
    expect(spreadLabels([{ y: 50 }, { y: 52 }, { y: 100 }], 14)).toEqual([50, 64, 100])
    expect(spreadLabels([{ y: 52 }, { y: 50 }], 14)).toEqual([64, 50])
  })
})
