import { solveValue } from './time'

/**
 * Estatísticas exibidas. `mean` = média simples (mo3); `average` = média
 * aparada, que descarta os melhores e piores tempos (aoN). `minSolves` diz a
 * partir de quantos tempos a estatística aparece na tela.
 */
export const STAT_DEFS = [
  { key: 'mo3', label: 'mo3', size: 3, kind: 'mean' },
  { key: 'ao5', label: 'ao5', size: 5, kind: 'average' },
  { key: 'ao12', label: 'ao12', size: 12, kind: 'average' },
  { key: 'ao50', label: 'ao50', size: 50, kind: 'average', minSolves: 50 },
  { key: 'ao100', label: 'ao100', size: 100, kind: 'average', minSolves: 100 },
  { key: 'ao1000', label: 'ao1000', size: 1000, kind: 'average', minSolves: 1000 },
]

export const STAT_KEYS = ['single', ...STAT_DEFS.map((def) => def.key)]

export function statDef(key) {
  return STAT_DEFS.find((def) => def.key === key) ?? null
}

/**
 * Quantos tempos são descartados de cada lado numa média aparada:
 * 5% arredondado para cima (ao5 e ao12 → 1, ao100 → 5, ao1000 → 50), como no csTimer.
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

/**
 * Desvio padrão (populacional) dos tempos válidos: o quanto eles variam em
 * torno da média. DNFs ficam de fora.
 *
 * @param {number[]} values valores em ms (`Infinity` = DNF)
 * @returns {number|null} `null` se não houver tempo válido
 */
export function standardDeviation(values) {
  const finite = values.filter((value) => value !== Infinity)
  if (finite.length === 0) return null
  const mean = finite.reduce((total, value) => total + value, 0) / finite.length
  const variance = finite.reduce((total, value) => total + (value - mean) ** 2, 0) / finite.length
  return roundToHundredths(Math.sqrt(variance))
}

function lowerBound(sorted, value) {
  let low = 0
  let high = sorted.length
  while (low < high) {
    const middle = (low + high) >> 1
    if (sorted[middle] < value) low = middle + 1
    else high = middle
  }
  return low
}

function sumRange(sorted, from, to) {
  let total = 0
  for (let i = from; i < to; i++) total += sorted[i]
  return total
}

/**
 * Janela deslizante de tamanho fixo que devolve a média (mean ou aoN) a cada
 * tempo novo sem reordenar tudo: mantém os tempos válidos ordenados e só
 * insere/remove um por vez. Isso deixa o ao1000 rápido mesmo com dezenas de
 * milhares de tempos.
 */
function createWindow(def) {
  const trim = def.kind === 'average' ? trimCount(def.size) : 0
  const sorted = []
  let sum = 0
  let dnfs = 0

  function add(value) {
    if (value === Infinity) dnfs++
    else {
      sorted.splice(lowerBound(sorted, value), 0, value)
      sum += value
    }
  }

  function remove(value) {
    if (value === Infinity) dnfs--
    else {
      sorted.splice(lowerBound(sorted, value), 1)
      sum -= value
    }
  }

  function value() {
    if (dnfs > trim) return Infinity
    const dropHigh = trim - dnfs
    const kept = sum - sumRange(sorted, 0, trim) - sumRange(sorted, sorted.length - dropHigh, sorted.length)
    return roundToHundredths(kept / (def.size - 2 * trim))
  }

  return { add, remove, value }
}

/**
 * Calcula tudo o que a sessão mostra, numa passada só.
 *
 * Para cada resolução (na ordem em que foi feita) gera uma linha com o tempo
 * e as médias que terminam nela, e marca em `records` quais desses números
 * foram recorde no momento em que aconteceram (estritamente melhores que
 * todos os anteriores; empate não conta). `bestIndex` aponta a resolução em
 * que cada melhor marca terminou.
 *
 * @param {{ ms: number, penalty: string }[]} solves resoluções, da mais antiga para a mais nova
 * @returns {{
 *   rows: ({ single: number, records: Record<string, boolean> } & Record<string, number|null>)[],
 *   current: Record<string, number|null>,
 *   best: Record<string, number|null>,
 *   bestIndex: Record<string, number|null>,
 *   count: number,
 *   validCount: number,
 *   sessionMean: number|null,
 *   sigma: number|null,
 * }}
 */
export function computeSessionStats(solves) {
  const values = solves.map(solveValue)
  const windows = STAT_DEFS.map(createWindow)
  const bestSoFar = Object.fromEntries(STAT_KEYS.map((key) => [key, Infinity]))
  const bestIndex = Object.fromEntries(STAT_KEYS.map((key) => [key, null]))
  const rows = []

  values.forEach((single, index) => {
    const row = { single, records: {} }

    STAT_DEFS.forEach((def, i) => {
      windows[i].add(single)
      if (index >= def.size) windows[i].remove(values[index - def.size])
      row[def.key] = index + 1 >= def.size ? windows[i].value() : null
    })

    for (const key of STAT_KEYS) {
      const value = row[key]
      if (value === null) continue
      if (bestIndex[key] === null) bestIndex[key] = index
      if (value !== Infinity && value < bestSoFar[key]) {
        bestSoFar[key] = value
        bestIndex[key] = index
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
    bestIndex,
    count: values.length,
    validCount: valid.length,
    sessionMean: meanOf(valid),
    sigma: standardDeviation(valid),
  }
}

function bestOrDnf(rows, key) {
  return rows.some((row) => row[key] !== null) ? Infinity : null
}

function compareValues(a, b) {
  if (a.value === b.value) return a.position - b.position
  return a.value < b.value ? -1 : 1
}

/**
 * Detalha uma média: quais tempos entraram nela e quais foram descartados
 * (os `trimCount` melhores e piores; em empate, o que veio primeiro).
 *
 * @param {{ ms: number, penalty: string }[]} solves todas as resoluções da sessão
 * @param {string} key chave da média (`ao5`, `mo3`…)
 * @param {number} endIndex índice da última resolução da média
 * @returns {{
 *   key: string, label: string, value: number, sigma: number|null,
 *   start: number, end: number,
 *   items: { solve: object, index: number, value: number, trimmed: boolean }[],
 * } | null} `null` se ainda não há tempos suficientes
 */
export function averageDetail(solves, key, endIndex) {
  const def = statDef(key)
  const start = def ? endIndex + 1 - def.size : -1
  if (!def || start < 0 || endIndex >= solves.length) return null

  const items = solves.slice(start, endIndex + 1).map((solve, position) => ({
    solve,
    index: start + position,
    value: solveValue(solve),
    trimmed: false,
    position,
  }))

  if (def.kind === 'average') {
    const trim = trimCount(def.size)
    const order = [...items].sort(compareValues)
    for (const item of [...order.slice(0, trim), ...order.slice(order.length - trim)]) item.trimmed = true
  }

  const values = items.map((item) => item.value)
  const value = def.kind === 'mean' ? meanOf(values) : averageOf(values)
  const counted = items.filter((item) => !item.trimmed).map((item) => item.value)

  return {
    key,
    label: def.label,
    value,
    sigma: value === Infinity ? null : standardDeviation(counted),
    start,
    end: endIndex,
    items: items.map(({ position: _position, ...item }) => item),
  }
}

const BUCKET_WIDTHS_MS = [1000, 2000, 5000, 10000, 15000, 30000, 60000, 120000, 300000, 600000]

function quantile(sorted, q) {
  return sorted[Math.min(sorted.length - 1, Math.floor(q * (sorted.length - 1)))]
}

/**
 * Distribuição dos tempos válidos em faixas de largura fixa (1 s, 2 s, 5 s…),
 * escolhida para dar no máximo `maxBuckets` faixas. A partir de 100 tempos, os
 * 1% mais rápidos e mais lentos não definem a escala: quem ficar fora entra na
 * primeira ou na última faixa, marcadas como abertas ("até X" / "X ou mais").
 *
 * @param {number[]} values valores em ms (`Infinity` = DNF, ignorado)
 * @param {{ maxBuckets?: number }} [options]
 * @returns {{
 *   width: number,
 *   total: number,
 *   buckets: { from: number, to: number, count: number, below: number, openStart: boolean, openEnd: boolean }[],
 * }}
 */
export function distribution(values, { maxBuckets = 20 } = {}) {
  const sorted = values.filter((value) => value !== Infinity).sort((a, b) => a - b)
  if (sorted.length === 0) return { width: 0, total: 0, buckets: [] }

  const trim = sorted.length >= 100 ? 0.01 : 0
  const low = quantile(sorted, trim)
  const high = quantile(sorted, 1 - trim)
  const width =
    BUCKET_WIDTHS_MS.find((step) => Math.floor(high / step) - Math.floor(low / step) + 1 <= maxBuckets) ??
    BUCKET_WIDTHS_MS.at(-1)
  const first = Math.floor(low / width)
  const last = Math.floor(high / width)

  const buckets = []
  for (let index = first; index <= last; index++) {
    buckets.push({
      from: index * width,
      to: (index + 1) * width,
      count: 0,
      below: 0,
      openStart: false,
      openEnd: false,
    })
  }

  for (const value of sorted) {
    const index = Math.min(Math.max(Math.floor(value / width), first), last) - first
    buckets[index].count++
    if (value < buckets[0].from) buckets[0].openStart = true
    if (value >= buckets.at(-1).to) buckets.at(-1).openEnd = true
  }

  let running = 0
  for (const bucket of buckets) {
    running += bucket.count
    bucket.below = running
  }

  return { width, total: sorted.length, buckets }
}
