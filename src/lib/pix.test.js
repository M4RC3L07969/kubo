import { describe, expect, it } from 'vitest'

import { crc16, pixPayload } from './pix'

describe('crc16', () => {
  it('bate com o valor de referência do CRC-16/CCITT-FALSE', () => {
    expect(crc16('123456789')).toBe('29B1')
  })
})

describe('pixPayload', () => {
  it('monta o código igual ao exemplo do Banco Central', () => {
    expect(
      pixPayload({ key: '123e4567-e12b-12d1-a456-426655440000', name: 'Fulano de Tal', city: 'BRASILIA' }),
    ).toBe(
      '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D',
    )
  })

  it('corta nome e cidade nos limites do padrão', () => {
    const payload = pixPayload({ key: 'x', name: 'N'.repeat(40), city: 'C'.repeat(20) })
    expect(payload).toContain(`5925${'N'.repeat(25)}`)
    expect(payload).toContain(`6015${'C'.repeat(15)}`)
  })
})
