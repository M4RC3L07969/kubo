import { describe, expect, it } from 'vitest'

import { PENALTY } from './constants'
import { parseTypedTime } from './typed-time'

const ok = (ms, penalty = PENALTY.none) => ({ ms, penalty })

describe('parseTypedTime', () => {
  it('lê tempos com ponto ou vírgula', () => {
    expect(parseTypedTime('12.34')).toEqual(ok(12340))
    expect(parseTypedTime('12,3')).toEqual(ok(12300))
    expect(parseTypedTime(' 9.876 ')).toEqual(ok(9876))
    expect(parseTypedTime('.5')).toEqual(ok(500))
    expect(parseTypedTime('75.2')).toEqual(ok(75200))
  })

  it('lê minutos:segundos', () => {
    expect(parseTypedTime('1:02.34')).toEqual(ok(62340))
    expect(parseTypedTime('1:02')).toEqual(ok(62000))
    expect(parseTypedTime('59:59.99')).toEqual(ok(3599990))
  })

  it('só números, como no csTimer: os dois últimos são centésimos', () => {
    expect(parseTypedTime('1234')).toEqual(ok(12340))
    expect(parseTypedTime('12345')).toEqual(ok(83450))
    expect(parseTypedTime('5')).toEqual(ok(50))
    expect(parseTypedTime('959')).toEqual(ok(9590))
  })

  it('+2 e DNF', () => {
    expect(parseTypedTime('12.34+')).toEqual(ok(12340, PENALTY.plusTwo))
    expect(parseTypedTime('1234+2')).toEqual(ok(12340, PENALTY.plusTwo))
    expect(parseTypedTime('dnf')).toEqual(ok(0, PENALTY.dnf))
    expect(parseTypedTime('DNF(12.34)')).toEqual(ok(12340, PENALTY.dnf))
  })

  it('recusa o que não dá para ler', () => {
    for (const text of ['', '   ', 'abc', '12.34.5', '1:75', '1:2:3', '0', '0.00', '99:00', '6000', '12.34-', 'DNF(abc)', '1234567']) {
      expect(parseTypedTime(text), text).toBeNull()
    }
  })
})
