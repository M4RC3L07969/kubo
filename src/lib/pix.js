/**
 * Código "Pix Copia e Cola" (BR Code estático) para doações, no padrão do
 * Banco Central: campos no formato ID + tamanho + valor, terminando com um
 * CRC16 que o app do banco confere. Sem valor fixo: quem paga escolhe quanto.
 */

function field(id, value) {
  return `${id}${String(value.length).padStart(2, '0')}${value}`
}

/**
 * CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF), como pede o BR Code.
 *
 * @param {string} text
 * @returns {string} 4 dígitos hexadecimais em maiúsculas
 */
export function crc16(text) {
  let crc = 0xffff
  for (const byte of new TextEncoder().encode(text)) {
    crc ^= byte << 8
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

/**
 * Monta o código Pix.
 *
 * @param {{ key: string, name: string, city: string, txid?: string }} options
 *   `name` até 25 e `city` até 15 caracteres, sem acento
 * @returns {string}
 */
export function pixPayload({ key, name, city, txid = '***' }) {
  const body = [
    field('00', '01'),
    field('26', field('00', 'br.gov.bcb.pix') + field('01', key)),
    field('52', '0000'),
    field('53', '986'),
    field('58', 'BR'),
    field('59', name.slice(0, 25)),
    field('60', city.slice(0, 15)),
    field('62', field('05', txid)),
  ].join('')
  const withCrcHeader = `${body}6304`
  return withCrcHeader + crc16(withCrcHeader)
}
