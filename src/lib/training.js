import { KPattern } from 'cubing/kpuzzle'
import { cube3x3x3 } from 'cubing/puzzles'
import { experimentalSolve3x3x3IgnoringCenters } from 'cubing/search'

/**
 * Embaralhamentos de treino do 3x3 (não valem para competição).
 *
 * Como o csTimer, o kubo sorteia um estado do cubo em que só a parte do
 * treino está fora do lugar (todas as possibilidades com a mesma chance) e
 * pede ao cubing.js uma sequência de movimentos que leva até ele. Assim os
 * casos não saem de uma lista fixa de algoritmos.
 *
 * O estado é sorteado com a parte do treino na camada de cima (U). Como quase
 * todo mundo faz a cruz branca, por padrão o embaralhamento é espelhado para a
 * camada amarela (U↔D, R↔L): você embaralha com o branco em cima, vira o cubo
 * e resolve com a cruz branca embaixo. Com `cross: 'yellow'` fica como está.
 *
 * Posições no cubing.js (orientação padrão: branco em cima, verde na frente):
 * - meios: UF UR UB UL · DF DR DB DL · FR FL BR BL (0 a 11)
 * - cantos: UFR URB UBL ULF · DRF DFL DLB DBR (0 a 7)
 */

const U_EDGES = [0, 1, 2, 3]
const U_CORNERS = [0, 1, 2, 3]
const MIDDLE_EDGES = [8, 9, 10, 11]
const ALL_CORNERS = [0, 1, 2, 3, 4, 5, 6, 7]
const FR_EDGE = 8
const DRF_CORNER = 4

/**
 * Treinos disponíveis. `edges`/`corners`: posições que podem sair do lugar.
 * `permute`/`orient`: se as peças trocam de lugar e/ou giram. `auf`: gira a
 * camada de cima ao acaso no fim (para o caso aparecer de qualquer ângulo).
 * `edgesOriented`: os meios trocam de lugar, mas não giram (COLL). O COLL e a
 * VHLS, na prática, saem da lista de casos (`casePattern`), não daqui.
 */
export const TRAINING_MODES = {
  pll: { edges: U_EDGES, corners: U_CORNERS, permute: true, orient: false },
  oll: { edges: U_EDGES, corners: U_CORNERS, permute: false, orient: true, auf: true },
  coll: { edges: U_EDGES, corners: U_CORNERS, permute: true, orient: true, edgesOriented: true },
  vhls: { edges: [...U_EDGES, FR_EDGE], corners: [...U_CORNERS, DRF_CORNER], permute: true, orient: true },
  ll: { edges: U_EDGES, corners: U_CORNERS, permute: true, orient: true },
  f2l: { edges: [...U_EDGES, ...MIDDLE_EDGES], corners: ALL_CORNERS, permute: true, orient: true },
  lsll: { edges: [...U_EDGES, FR_EDGE], corners: [...U_CORNERS, DRF_CORNER], permute: true, orient: true },
}

function shuffle(values, random) {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Paridade de uma permutação: `true` se for ímpar (número ímpar de trocas). */
export function isOddPermutation(pieces) {
  const seen = new Array(pieces.length).fill(false)
  let swaps = 0
  for (let start = 0; start < pieces.length; start++) {
    if (seen[start]) continue
    let length = 0
    for (let at = start; !seen[at]; at = pieces[at]) {
      seen[at] = true
      length++
    }
    swaps += length - 1
  }
  return swaps % 2 === 1
}

function scatter(count, positions, { permute, orient, twists, random }) {
  const pieces = Array.from({ length: count }, (_, index) => index)
  const orientation = new Array(count).fill(0)

  if (permute) {
    const moved = shuffle(positions, random)
    positions.forEach((position, index) => {
      pieces[position] = moved[index]
    })
  }

  if (orient) {
    let total = 0
    for (const position of positions.slice(0, -1)) {
      orientation[position] = Math.floor(random() * twists)
      total += orientation[position]
    }
    orientation[positions.at(-1)] = (twists - (total % twists)) % twists
  }

  return { pieces, orientation }
}

/**
 * Sorteia o estado de um treino. Respeita as regras de um cubo montável: a
 * soma das orientações fecha (meios de 2 em 2, cantos de 3 em 3) e a troca de
 * meios tem a mesma paridade da troca de cantos.
 *
 * @param {import('cubing/kpuzzle').KPuzzle} kpuzzle quebra-cabeça 3x3 do cubing.js
 * @param {keyof typeof TRAINING_MODES} mode
 * @param {() => number} [random]
 * @returns {KPattern}
 */
export function trainingPattern(kpuzzle, mode, random = Math.random) {
  const config = TRAINING_MODES[mode]
  if (!config) throw new Error(`Treino desconhecido: ${mode}`)

  const edges = scatter(12, config.edges, { ...config, orient: config.orient && !config.edgesOriented, twists: 2, random })
  const corners = scatter(8, config.corners, { ...config, twists: 3, random })

  if (config.permute && isOddPermutation(edges.pieces) !== isOddPermutation(corners.pieces)) {
    const [a, b] = config.edges
    ;[edges.pieces[a], edges.pieces[b]] = [edges.pieces[b], edges.pieces[a]]
    ;[edges.orientation[a], edges.orientation[b]] = [edges.orientation[b], edges.orientation[a]]
  }

  const solved = kpuzzle.defaultPattern()
  let pattern = new KPattern(kpuzzle, {
    EDGES: edges,
    CORNERS: corners,
    CENTERS: solved.patternData.CENTERS,
  })
  if (config.auf) {
    const turns = Math.floor(random() * 4)
    if (turns > 0) pattern = pattern.applyAlg(['U', 'U2', "U'"][turns - 1])
  }
  return pattern
}

/** Já está resolvido, talvez faltando só girar a camada de cima? */
export function isSolvedUpToAuf(pattern) {
  return ['', 'U', 'U2', "U'"].some((auf) =>
    pattern.applyAlg(auf).experimentalIsSolved({ ignorePuzzleOrientation: true, ignoreCenterOrientation: true }),
  )
}

const MIRROR_FACES = { U: 'D', D: 'U', R: 'L', L: 'R' }

/**
 * Escreve os movimentos como cubista escreve (`R2`, não `R2'`) e, se pedido,
 * espelha de cima para baixo (U↔D, R↔L), o que equivale a virar o cubo (z2).
 *
 * @param {string} alg
 * @param {{ mirror?: boolean }} [options]
 * @returns {string}
 */
export function tidyScramble(alg, { mirror = false } = {}) {
  return alg
    .trim()
    .split(/\s+/)
    .map((move) => {
      const face = mirror ? (MIRROR_FACES[move[0]] ?? move[0]) : move[0]
      return `${face}${move.slice(1).replace("2'", '2')}`
    })
    .join(' ')
}

const TURNS = ['', 'U', 'U2', "U'"]

/** Meios de cima trocados ao acaso (troca par, para o cubo continuar montável), o resto resolvido. */
function shuffledEdges(kpuzzle, random) {
  const solved = kpuzzle.defaultPattern()
  let order
  do order = shuffle(U_EDGES, random)
  while (isOddPermutation(order))
  const pieces = [...solved.patternData.EDGES.pieces]
  U_EDGES.forEach((position, index) => {
    pieces[position] = order[index]
  })
  return new KPattern(kpuzzle, {
    ...solved.patternData,
    EDGES: { pieces, orientation: [...solved.patternData.EDGES.orientation] },
  })
}

/**
 * Sorteia o estado de um caso escolhido: um dos `setups` (estado de partida
 * de cada caso, ver `algCase`), virado de um lado qualquer (giro do U antes e
 * depois). Na OLL, as peças de cima também trocam de lugar ao acaso, já que
 * a OLL só olha o amarelo; no COLL, só os meios trocam, já que ele só olha
 * os cantos; na VHLS, os cantos de cima e a posição dos meios ficam ao acaso,
 * já que ela só olha o par e o amarelo dos meios.
 *
 * @param {import('cubing/kpuzzle').KPuzzle} kpuzzle
 * @param {'pll' | 'oll' | 'coll' | 'vhls'} mode
 * @param {string[]} setups
 * @param {() => number} [random]
 * @returns {KPattern}
 */
export function casePattern(kpuzzle, mode, setups, random = Math.random) {
  const setup = setups[Math.floor(random() * setups.length)]
  const turn = () => TURNS[Math.floor(random() * 4)]
  const bases = {
    oll: () => trainingPattern(kpuzzle, 'pll', random),
    coll: () => shuffledEdges(kpuzzle, random),
    vhls: () => trainingPattern(kpuzzle, 'coll', random),
  }
  const base = bases[mode]?.() ?? kpuzzle.defaultPattern()
  return base.applyAlg(`${turn()} ${setup} ${turn()}`)
}

/** Treinos que saem de uma lista de casos; COLL e VHLS sempre saem dos próprios casos (nunca de um estado qualquer). */
const CASE_MODES = { pll: { always: false }, oll: { always: false }, coll: { always: true }, vhls: { always: true } }

async function caseSetups(kpuzzle, mode, ids) {
  const config = CASE_MODES[mode]
  if (!config || (ids.length === 0 && !config.always)) return []
  const { algCase, findAlgSet, setCases } = await import('./algorithms')
  const cases = setCases(findAlgSet(mode))
  const chosen = ids.length > 0 ? cases.filter((item) => ids.includes(item.id)) : cases
  return (chosen.length > 0 ? chosen : cases).map((item) => algCase(kpuzzle, item.algs[0]).setup)
}

/**
 * Gera o embaralhamento de um treino: sorteia o estado (descartando os que já
 * estariam resolvidos) e inverte a solução calculada pelo cubing.js. Com
 * `cases` (PLL, OLL, COLL e VHLS), sorteia só entre esses casos.
 *
 * @param {keyof typeof TRAINING_MODES} mode
 * @param {{ cross?: 'white' | 'yellow', cases?: string[] }} [options]
 * @returns {Promise<string>}
 */
export async function trainingScramble(mode, { cross = 'white', cases = [] } = {}) {
  const kpuzzle = await cube3x3x3.kpuzzle()
  const setups = await caseSetups(kpuzzle, mode, cases)
  let pattern
  do pattern = setups.length > 0 ? casePattern(kpuzzle, mode, setups) : trainingPattern(kpuzzle, mode)
  while (isSolvedUpToAuf(pattern))
  const solution = await experimentalSolve3x3x3IgnoringCenters(pattern)
  return tidyScramble(solution.invert().toString(), { mirror: cross === 'white' })
}
