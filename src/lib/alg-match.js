import { algCase } from './algorithms'

/**
 * Confere se um algoritmo resolve um caso, comparando no cubo virtual o caso
 * que ele resolve com o do algoritmo de referência. Vale para algoritmos
 * colados pela pessoa: começa em qualquer giro do U, termina em qualquer giro
 * do U e pode ter rotações (x, y, z) no meio.
 */

const AUF = ['', 'U', 'U2', "U'"]
const F2L_EDGES = [4, 5, 6, 7, 8, 9, 10, 11]
const F2L_CORNERS = [4, 5, 6, 7]
const FR_EDGE = 8
const DRF_CORNER = 4

function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b)
}

function at(pattern, orbit, index) {
  const data = pattern.patternData[orbit]
  return [data.pieces[index], data.orientation[index]]
}

function f2lIntact(pattern, solved, { exceptPair = false } = {}) {
  const edges = F2L_EDGES.filter((i) => !(exceptPair && i === FR_EDGE))
  const corners = F2L_CORNERS.filter((i) => !(exceptPair && i === DRF_CORNER))
  return (
    edges.every((i) => same(at(pattern, 'EDGES', i), at(solved, 'EDGES', i))) &&
    corners.every((i) => same(at(pattern, 'CORNERS', i), at(solved, 'CORNERS', i))) &&
    same(pattern.patternData.CENTERS, solved.patternData.CENTERS)
  )
}

function lastLayerOriented(pattern) {
  const { EDGES, CORNERS } = pattern.patternData
  return [0, 1, 2, 3].every((i) => EDGES.orientation[i] === 0 && CORNERS.orientation[i] === 0)
}

function orientationKey(pattern, { edgesOnly = false } = {}) {
  return AUF.map((turn) => {
    const { EDGES, CORNERS } = pattern.applyAlg(turn).patternData
    return [...EDGES.orientation.slice(0, 4), ...(edgesOnly ? [] : CORNERS.orientation.slice(0, 4))].join('')
  }).sort()[0]
}

function permutationKey(solved, setup) {
  const keys = []
  for (const before of AUF) {
    for (const after of AUF) {
      const { EDGES, CORNERS } = solved.applyAlg(`${before} ${setup} ${after}`).patternData
      keys.push(JSON.stringify([EDGES.pieces.slice(0, 4), CORNERS.pieces.slice(0, 4)]))
    }
  }
  return keys.sort()[0]
}

function cornersKey(solved, setup) {
  const keys = []
  for (const before of AUF) {
    for (const after of AUF) {
      const { CORNERS } = solved.applyAlg(`${before} ${setup} ${after}`).patternData
      keys.push(JSON.stringify([CORNERS.pieces.slice(0, 4), CORNERS.orientation.slice(0, 4)]))
    }
  }
  return keys.sort()[0]
}

function pairKey(pattern, { withEdges = false } = {}) {
  return AUF.map((turn) => {
    const { EDGES, CORNERS } = pattern.applyAlg(turn).patternData
    const corner = CORNERS.pieces.indexOf(DRF_CORNER)
    const edge = EDGES.pieces.indexOf(FR_EDGE)
    const pair = `${corner}.${CORNERS.orientation[corner]}|${edge}.${EDGES.orientation[edge]}`
    if (!withEdges) return pair
    const lastLayer = [0, 1, 2, 3].map((i) => (EDGES.pieces[i] === FR_EDGE ? 'p' : EDGES.orientation[i])).join('')
    return `${pair}|${lastLayer}`
  }).sort()[0]
}

/**
 * "Assinatura" do caso que `alg` resolve, do jeito que importa para o tipo de
 * caso (`f2l`, `vhls`, `oll`, `oll-edges`, `pll`, `pll-corners`, `coll`). Dois algoritmos com
 * a mesma assinatura resolvem o mesmo caso. `null` se o algoritmo não for
 * desse tipo (estraga o resto do cubo, por exemplo) ou não puder ser lido.
 *
 * @param kpuzzle `cube3x3x3.kpuzzle()` do cubing.js
 */
export function caseSignature(kpuzzle, kind, alg) {
  let result
  try {
    result = algCase(kpuzzle, alg)
  } catch {
    return null
  }
  const solved = kpuzzle.defaultPattern()
  const { pattern, setup } = result
  if (kind === 'f2l' || kind === 'vhls') {
    if (!f2lIntact(pattern, solved, { exceptPair: true }) || f2lIntact(pattern, solved)) return null
    return kind === 'f2l' ? `f2l:${pairKey(pattern)}` : `vhls:${pairKey(pattern, { withEdges: true })}`
  }
  if (!f2lIntact(pattern, solved)) return null
  if (kind === 'oll') return `oll:${orientationKey(pattern)}`
  if (kind === 'oll-edges') return `edges:${orientationKey(pattern, { edgesOnly: true })}`
  if (kind === 'coll') {
    const edgesOriented = [0, 1, 2, 3].every((i) => pattern.patternData.EDGES.orientation[i] === 0)
    return edgesOriented ? `coll:${cornersKey(solved, setup)}` : null
  }
  if (!lastLayerOriented(pattern)) return null
  return `pll:${permutationKey(solved, setup)}`
}

/** `alg` resolve o mesmo caso que `reference`? */
export function algMatchesCase(kpuzzle, kind, alg, reference) {
  const signature = caseSignature(kpuzzle, kind, alg)
  return signature !== null && signature === caseSignature(kpuzzle, kind, reference)
}
