import { solveValue } from './time'

/**
 * Estatísticas exibidas. `mean` = média simples (mo3); `average` = média
 * aparada, que descarta os melhores e piores tempos (aoN).
 */
export const STAT_DEFS = [
  { key: 'mo3', label: 'mo3', size: 3, kind: 'mean' },
  { key: 'ao5', label: 'ao5', size: 5, kind: 'average' },
  { key: 'ao12', label: 'ao12', size: 12, kind: 'average' },
  { key: 'ao100', label: 'ao100', size: 100, kind: 'average' },
]

export const STAT_KEYS = ['single', ...STAT_DEFS.map((def) => def.key)]

/**
 * Quantos tempos são descartados de cada lado numa média aparada:
 * 5% arredondado para cima (ao5 e ao12 → 1, ao100 → 5), como no csTimer.
 *
 * @param {number} size
 * @returns {number}
 */
export function trimCount(size) {
  return Math.ceil(size * 0.05)
}

function roundToHundredths(ms) {
  return Math.round(ms / 10) * 10
}

/**
 * Média simples. Qualquer DNF torna a média DNF.
 *
 * @param {number[]} values valores em ms (`Infinity` = DNF)
 * @returns {number|null} `null` se a lista estiver vazia
 */
export function meanOf(values) {
  if (values.length === 0) return null
  if (values.some((value) => value === Infinity)) return Infinity
  const sum = values.reduce((total, value) => total + value, 0)
  return roundToHundredths(sum / values.length)
}

/**
 * Média aparada (aoN). Descarta `trimCount(n)` tempos de cada lado; os DNFs
 * contam como os piores. Se houver mais DNFs do que tempos descartados, é DNF.
 *
 * @param {number[]} values valores em ms (`Infinity` = DNF)
 * @returns {number|null}
 */
export function averageOf(values) {
  if (values.length === 0) return null
  const trim = trimCount(values.length)
  const dnfs = values.filter((value) => value === Infinity).length
  if (dnfs > trim) return Infinity
  const sorted = [...values].sort((a, b) => a - b)
  return meanOf(sorted.slice(trim, sorted.length - trim))
}

function computeStat(def, values) {
  return def.kind === 'mean' ? meanOf(values) : averageOf(values)
}

/**
 * Calcula tudo o que a sessão mostra, numa passada só.
 *
 * Para cada resolução (na ordem em que foi feita) gera uma linha com o tempo
 * e as médias que terminam nela, e marca em `records` quais desses números
 * foram recorde no momento em que aconteceram (estritamente melhores que
 * todos os anteriores; empate não conta).
 *
 * @param {{ ms: number, penalty: string }[]} solves resoluções, da mais antiga para a mais nova
 * @returns {{
 *   rows: { single: number, mo3: number|null, ao5: number|null, ao12: number|null, ao100: number|null, records: Record<string, boolean> }[],
 *   current: Record<string, number|null>,
 *   best: Record<string, number|null>,
 *   count: number,
 *   validCount: number,
 *   sessionMean: number|null,
 * }}
 */
export function computeSessionStats(solves) {
  const values = solves.map(solveValue)
  const bestSoFar = Object.fromEntries(STAT_KEYS.map((key) => [key, Infinity]))
  const rows = []

  values.forEach((single, index) => {
    const row = { single, records: {} }

    for (const def of STAT_DEFS) {
      row[def.key] =
        index + 1 >= def.size ? computeStat(def, values.slice(index + 1 - def.size, index + 1)) : null
    }

    for (const key of STAT_KEYS) {
      const value = row[key]
      if (value !== null && value !== Infinity && value < bestSoFar[key]) {
        bestSoFar[key] = value
        row.records[key] = true
      }
    }

    rows.push(row)
  })

  const last = rows.at(-1)
  const current = Object.fromEntries(STAT_KEYS.map((key) => [key, last ? last[key] : null]))
  const best = Object.fromEntries(
    STAT_KEYS.map((key) => [key, bestSoFar[key] === Infinity ? bestOrDnf(rows, key) : bestSoFar[key]]),
  )
  const valid = values.filter((value) => value !== Infinity)

  return {
    rows,
    current,
    best,
    count: values.length,
    validCount: valid.length,
    sessionMean: meanOf(valid),
  }
}

function bestOrDnf(rows, key) {
  return rows.some((row) => row[key] !== null) ? Infinity : null
}
