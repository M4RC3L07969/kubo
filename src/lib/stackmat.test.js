import { describe, expect, it } from 'vitest'

import { parseStackmatPacket, StackmatDecoder } from './stackmat'

const codes = (text) => [...text].map((char) => char.charCodeAt(0))

/** Pacote como o timer manda: estado, dígitos, conferência e quebras de linha. */
function packet(status, digits) {
  const sum = [...digits].reduce((total, digit) => total + Number(digit), 0)
  return [...codes(status + digits), 64 + sum, 10, 13]
}

/**
 * Áudio sintético: cada byte vira bit de início, 8 bits (do menos para o mais
 * significativo) e bit de fim, a 1200 bits por segundo, com repouso antes.
 */
function signal(packets, { sampleRate, inverted = false, gapBits = 0, noise = 0, amplitude = 0.3, seed = 1 }) {
  const bits = Array(20).fill(1)
  for (const bytes of packets) {
    for (const byte of bytes) {
      bits.push(0)
      for (let i = 0; i < 8; i++) bits.push((byte >> i) & 1)
      bits.push(1)
    }
    for (let i = 0; i < gapBits; i++) bits.push(1)
  }
  bits.push(...Array(20).fill(1))
  const samplesPerBit = sampleRate / 1200
  const samples = new Float32Array(Math.ceil(bits.length * samplesPerBit))
  let state = seed
  const random = () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648 - 0.5
  }
  for (let i = 0; i < samples.length; i++) {
    const bit = bits[Math.min(bits.length - 1, Math.floor(i / samplesPerBit))]
    const level = (bit ? 1 : -1) * (inverted ? -1 : 1)
    samples[i] = level * amplitude + random() * noise
  }
  return samples
}

function decode(samples, sampleRate, blockSize = 128) {
  const packets = []
  const decoder = new StackmatDecoder(sampleRate, (item) => packets.push(item))
  for (let i = 0; i < samples.length; i += blockSize) decoder.push(samples.subarray(i, i + blockSize))
  return packets
}

describe('parseStackmatPacket', () => {
  it('gen3: minuto, segundos e centésimos', () => {
    expect(parseStackmatPacket(packet('S', '01234'))).toEqual({ status: 'S', ms: 12340, generation: 3 })
    expect(parseStackmatPacket(packet(' ', '10502'))).toEqual({ status: ' ', ms: 65020, generation: 3 })
  })

  it('gen4: milésimos', () => {
    expect(parseStackmatPacket(packet('S', '012345'))).toEqual({ status: 'S', ms: 12345, generation: 4 })
  })

  it('recusa conferência errada, estado estranho, dígito estranho e segundos acima de 59', () => {
    const bad = packet('S', '01234')
    bad[6] += 1
    expect(parseStackmatPacket(bad)).toBeNull()
    expect(parseStackmatPacket(packet('X', '01234'))).toBeNull()
    expect(parseStackmatPacket([...codes('S0a234'), 64, 10, 13])).toBeNull()
    expect(parseStackmatPacket(packet('S', '07000'))).toBeNull()
    expect(parseStackmatPacket(packet('S', '0123'))).toBeNull()
  })
})

/**
 * O timer repete o pacote várias vezes por segundo. Logo depois de ligar, só
 * com ruído antes, o primeiro pacote pode se perder enquanto a leitura se
 * alinha; os seguintes têm de chegar certos e nada errado pode ser lido.
 */
describe('StackmatDecoder', () => {
  const stream = [packet('I', '00000'), packet(' ', '00512'), packet(' ', '00988'), packet('S', '01234')]

  for (const sampleRate of [44100, 48000]) {
    for (const inverted of [false, true]) {
      it(`lê os pacotes a ${sampleRate} Hz ${inverted ? 'com o sinal invertido' : ''}`, () => {
        const packets = decode(signal(stream, { sampleRate, inverted, gapBits: 15 }), sampleRate)
        expect(packets.map((item) => [item.status, item.ms])).toEqual([
          ['I', 0],
          [' ', 5120],
          [' ', 9880],
          ['S', 12340],
        ])
      })
    }
  }

  it('lê pacotes colados, sem pausa entre eles', () => {
    const packets = decode(signal(stream, { sampleRate: 44100, gapBits: 0 }), 44100)
    expect(packets.map((item) => item.ms)).toEqual([0, 5120, 9880, 12340])
  })

  it('aguenta ruído e volume baixo', () => {
    const packets = decode(signal(stream, { sampleRate: 48000, gapBits: 3, noise: 0.02, amplitude: 0.05, seed: 7 }), 48000)
    expect(packets.map((item) => item.ms)).toEqual([0, 5120, 9880, 12340])
  })

  it('aguenta a entrada de microfone, que deixa a linha parada cair para zero', () => {
    for (const inverted of [false, true]) {
      const raw = signal(stream, { sampleRate: 44100, inverted, gapBits: 40, noise: 0.01 })
      const filtered = new Float32Array(raw.length)
      const alpha = 1 / (1 + (2 * Math.PI * 30) / 44100)
      for (let i = 1; i < raw.length; i++) filtered[i] = alpha * (filtered[i - 1] + raw[i] - raw[i - 1])
      const read = decode(filtered, 44100).map((item) => item.ms)
      expect(read.slice(-3), inverted ? 'invertido' : 'normal').toEqual([5120, 9880, 12340])
      expect(read.every((ms) => [0, 5120, 9880, 12340].includes(ms))).toBe(true)
    }
  })

  it('gen4 com milésimos', () => {
    const packets = decode(signal([packet('S', '012345')], { sampleRate: 48000 }), 48000)
    expect(packets).toEqual([{ status: 'S', ms: 12345, generation: 4 }])
  })

  it('silêncio ou ruído puro não viram tempo', () => {
    expect(decode(new Float32Array(48000), 48000)).toEqual([])
    const noise = signal([], { sampleRate: 48000, noise: 1, amplitude: 0, seed: 3 })
    expect(decode(noise, 48000)).toEqual([])
  })
})
