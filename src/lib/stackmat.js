/**
 * Leitura do sinal dos timers com fio (Stackmat: SpeedStacks, QiYi, GAN…).
 *
 * O timer manda o tempo pela saída de dados como uma onda quadrada, que entra
 * no computador pela entrada de microfone. O sinal é serial a 1200 bits por
 * segundo: cada byte tem um bit de início, 8 bits de dados (do menos para o
 * mais significativo) e um bit de fim. A polaridade depende do cabo e da
 * placa de som, então o nível de repouso (linha parada por mais de 10 bits) é
 * descoberto sozinho e os bits são lidos em relação a ele.
 *
 * Um pacote tem 9 bytes (gen3: centésimos) ou 10 (gen4: milésimos):
 * estado, dígitos (minuto, 2 de segundos, 2 ou 3 da fração), conferência
 * (64 + soma dos dígitos) e as duas quebras de linha.
 */

const BAUD = 1200
const THRESHOLD = 0.4
const IDLE_BITS = 10
const MAX_BYTES = 12

/** Estados que o timer manda: ' ' correndo, 'S' parado, 'I' zerado, 'L'/'R' uma mão, 'C' duas mãos, 'A' pronto (luz verde). */
export const STACKMAT_STATUS = new Set([' ', 'S', 'I', 'L', 'R', 'C', 'A'])

const isDigit = (code) => code >= 48 && code <= 57
const isLineBreak = (code) => code === 10 || code === 13

/**
 * Lê um pacote (lista de códigos de bytes). Devolve `null` se não for um
 * pacote válido.
 *
 * @param {number[]} bytes
 * @returns {{ status: string, ms: number, generation: 3 | 4 } | null}
 */
export function parseStackmatPacket(bytes) {
  if (bytes.length !== 9 && bytes.length !== 10) return null
  const status = String.fromCharCode(bytes[0])
  if (!STACKMAT_STATUS.has(status)) return null
  if (!isLineBreak(bytes.at(-1)) || !isLineBreak(bytes.at(-2))) return null
  const digits = bytes.slice(1, -3)
  if (!digits.every(isDigit)) return null
  const values = digits.map((code) => code - 48)
  if (64 + values.reduce((sum, value) => sum + value, 0) !== bytes.at(-3)) return null
  const [minutes, tens, ones, ...fraction] = values
  const seconds = tens * 10 + ones
  if (seconds >= 60) return null
  const fractionMs = fraction.length === 2 ? (fraction[0] * 10 + fraction[1]) * 10 : fraction[0] * 100 + fraction[1] * 10 + fraction[2]
  return { status, ms: (minutes * 60 + seconds) * 1000 + fractionMs, generation: fraction.length === 2 ? 3 : 4 }
}

/** Monta bytes e pacotes supondo um nível de repouso (`idle`): +1 ou -1. */
class Framer {
  constructor(idle, onPacket) {
    this.idle = idle
    this.onPacket = onPacket
    this.bits = []
    this.bytes = []
  }

  reset() {
    this.bits = []
    this.bytes = []
  }

  bit(level) {
    this.bits.push(level)
    while (this.bits.length >= 10) {
      if (this.bits[0] === this.idle || this.bits[9] !== this.idle) {
        this.bits.shift()
        continue
      }
      let byte = 0
      for (let i = 8; i >= 1; i--) byte = (byte << 1) | (this.bits[i] === this.idle ? 1 : 0)
      this.bits.splice(0, 10)
      this.byte(byte)
    }
  }

  byte(code) {
    this.bytes.push(code)
    if (this.bytes.length > MAX_BYTES) this.bytes.shift()
    for (const length of [10, 9]) {
      if (this.bytes.length < length) continue
      const packet = parseStackmatPacket(this.bytes.slice(-length))
      if (packet) {
        this.bytes = []
        this.onPacket(packet)
        return
      }
    }
  }
}

/**
 * Decodifica o áudio do microfone em pacotes do timer. Mande as amostras com
 * `push` (em qualquer tamanho de bloco); cada pacote válido chama `onPacket`.
 *
 * A entrada de microfone deixa passar só as mudanças do sinal (numa pausa
 * longa, o nível vai caindo para zero e a linha de base se desloca). Por isso
 * a leitura procura os degraus: a diferença entre a amostra atual e a de um
 * quarto de bit atrás. Um degrau grande para cima ou para baixo muda o nível.
 *
 * As duas polaridades são lidas ao mesmo tempo; só a certa forma pacotes com
 * a conferência batendo. Uma pausa longa (10 bits ou mais) recomeça a leitura.
 */
export class StackmatDecoder {
  /**
   * @param {number} sampleRate amostras por segundo do áudio
   * @param {(packet: { status: string, ms: number, generation: 3 | 4 }) => void} onPacket
   */
  constructor(sampleRate, onPacket) {
    this.samplesPerBit = sampleRate / BAUD
    this.lag = Math.max(2, Math.round(this.samplesPerBit / 4))
    this.history = new Float32Array(this.lag)
    this.cursor = 0
    this.envelope = 1e-3
    this.envelopeDecay = Math.exp(-1 / (100 * this.samplesPerBit))
    this.idleSamples = Math.round(this.samplesPerBit * IDLE_BITS)
    this.level = 0
    this.sinceEdge = 0
    this.framers = [new Framer(1, onPacket), new Framer(-1, onPacket)]
  }

  push(samples) {
    for (let i = 0; i < samples.length; i++) this.sample(samples[i])
  }

  sample(value) {
    const step = value - this.history[this.cursor]
    this.history[this.cursor] = value
    this.cursor = (this.cursor + 1) % this.lag
    this.envelope = Math.max(this.envelope * this.envelopeDecay, Math.abs(step))
    this.sinceEdge++

    const direction = step > THRESHOLD * this.envelope ? 1 : step < -THRESHOLD * this.envelope ? -1 : 0
    const canFlip = this.level === 0 || this.sinceEdge > this.samplesPerBit / 2
    if (direction !== 0 && direction !== this.level && canFlip) {
      if (this.sinceEdge < this.idleSamples) this.emitRun(this.level, this.sinceEdge)
      this.level = direction
      this.sinceEdge = 0
      return
    }
    if (this.level !== 0 && this.sinceEdge === this.idleSamples) this.pause(this.level)
  }

  emitRun(level, length) {
    if (level === 0) return
    const count = Math.round(length / this.samplesPerBit)
    for (let i = 0; i < count; i++) {
      for (const framer of this.framers) framer.bit(level)
    }
  }

  /** Linha parada: o primeiro bit pode ser o bit de fim do último byte; depois, recomeça. */
  pause(level) {
    for (const framer of this.framers) {
      framer.bit(level)
      framer.reset()
    }
  }
}
