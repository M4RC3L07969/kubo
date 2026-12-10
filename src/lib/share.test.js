import { describe, expect, it } from 'vitest'

import { formatAverageText } from './share'
import { averageDetail } from './stats'

describe('formatAverageText', () => {
  it('monta o texto com os descartados entre parênteses e os embaralhamentos', () => {
    const solves = [
      { ms: 12340, penalty: 'none', scramble: "R U R'" },
      { ms: 10010, penalty: 'none', scramble: 'F2 D' },
      { ms: 13200, penalty: '+2', scramble: 'L B' },
      { ms: 9000, penalty: 'dnf', scramble: 'U2' },
      { ms: 12900, penalty: 'none', scramble: '' },
    ]
    const text = formatAverageText(averageDetail(solves, 'ao5', 4), {
      eventLabel: '3x3',
      date: new Date(2026, 11, 9),
    })
    expect(text).toBe(
      [
        'Gerado pelo kubo em 09/12/2026',
        'ao5 de 3x3: 13.48 (σ = 1.24)',
        '',
        'Tempos:',
        "1. 12.34   R U R'",
        '2. (10.01)   F2 D',
        '3. 15.20+   L B',
        '4. (DNF)   U2',
        '5. 12.90',
      ].join('\n'),
    )
  })
})
