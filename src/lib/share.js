import { formatMs, formatSolve } from './time'

const DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' })

/**
 * Texto de uma média pronto para colar em qualquer lugar, no estilo do
 * csTimer: cabeçalho com o valor e o desvio padrão, depois cada tempo com o
 * seu embaralhamento. Tempos descartados ficam entre parênteses.
 *
 * @param {ReturnType<typeof import('./stats').averageDetail>} detail
 * @param {{ eventLabel: string, date?: Date }} options
 * @returns {string}
 */
export function formatAverageText(detail, { eventLabel, date = new Date() }) {
  const sigma = detail.sigma === null ? '' : ` (σ = ${formatMs(detail.sigma)})`
  const lines = detail.items.map((item, position) => {
    const time = item.trimmed ? `(${formatSolve(item.solve)})` : formatSolve(item.solve)
    const scramble = item.solve.scramble ? `   ${item.solve.scramble}` : ''
    return `${position + 1}. ${time}${scramble}`
  })

  return [
    `Gerado pelo kubo em ${DATE_FORMAT.format(date)}`,
    `${detail.label} de ${eventLabel}: ${formatMs(detail.value)}${sigma}`,
    '',
    'Tempos:',
    ...lines,
  ].join('\n')
}
