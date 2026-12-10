/**
 * Ajudantes de escala dos gráficos: marcações "redondas" nos eixos e conversão
 * de valor para posição na tela.
 */

function niceStep(rough) {
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const residual = rough / magnitude
  if (residual < 1.5) return magnitude
  if (residual < 3) return 2 * magnitude
  if (residual < 7) return 5 * magnitude
  return 10 * magnitude
}

/**
 * Marcações redondas (1, 2 ou 5 vezes uma potência de 10) que cobrem o
 * intervalo `[min, max]`, em torno de `count` marcações.
 *
 * @param {number} min
 * @param {number} max
 * @param {number} [count]
 * @returns {number[]} sempre com pelo menos 2 valores, do menor para o maior
 */
export function niceTicks(min, max, count = 5) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1]
  if (min === max) {
    const pad = Math.abs(min) * 0.1 || 1
    return niceTicks(min - pad, max + pad, count)
  }
  const step = niceStep((max - min) / count)
  const first = Math.floor(min / step) * step
  const last = Math.ceil(max / step) * step
  const ticks = []
  for (let value = first; value <= last + step / 2; value += step) ticks.push(Math.round(value * 1e6) / 1e6)
  return ticks
}

/**
 * Função linear que leva `[d0, d1]` (dados) para `[r0, r1]` (pixels).
 *
 * @returns {(value: number) => number}
 */
export function linearScale([d0, d1], [r0, r1]) {
  const span = d1 - d0 || 1
  return (value) => r0 + ((value - d0) / span) * (r1 - r0)
}

/**
 * Afasta rótulos que ficariam um em cima do outro, mantendo a ordem vertical.
 *
 * @param {{ y: number }[]} labels posições desejadas
 * @param {number} gap distância mínima entre rótulos
 * @returns {number[]} posições ajustadas, na mesma ordem da entrada
 */
export function spreadLabels(labels, gap) {
  const order = labels.map((label, index) => ({ y: label.y, index })).sort((a, b) => a.y - b.y)
  for (let i = 1; i < order.length; i++) {
    if (order[i].y - order[i - 1].y < gap) order[i].y = order[i - 1].y + gap
  }
  const result = []
  for (const item of order) result[item.index] = item.y
  return result
}
