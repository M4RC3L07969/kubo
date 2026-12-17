import { cube3x3x3 } from 'cubing/puzzles'
import { beforeAll, describe, expect, it } from 'vitest'

import { ALG_SETS, algCase, findAlgSet, invertAlg, setCases } from './algorithms'
import { lastLayerView } from './cube-facelets'

/**
 * Um algoritmo de referência por caso, de uma fonte diferente da do banco (wiki
 * do speedsolving.com), para conferir que o nome de cada caso é o mesmo da
 * comunidade. A F2L está renumerada para 1 a 41, como no banco.
 */
const REFERENCE_OLL = {
  1: "R U2' R2' F R F' U2 R' F R F'",
  2: "R U' R2' D' r U r' D R2 U R'",
  3: "f R U R' U' f' U' F R U R' U' F'",
  4: "f R U R' U' f' U F R U R' U' F'",
  5: "l' U2 L U L' U l",
  6: "r U2 R' U' R U' r'",
  7: "r U R' U R U2 r'",
  8: "l' U' L U' L' U2 l",
  9: "R U R' U' R' F R2 U R' U' F'",
  10: "R U R' U R' F R F' R U2' R'",
  11: "r' R2 U R' U R U2' R' U M'",
  12: "r R2' U' R U' R' U2 R U' r' R",
  13: "F U R U2' R' U' R U R' F'",
  14: "R' F R U R' F' R F U' F'",
  15: "l' U' l L' U' L U l' U l",
  16: "r U r' R U R' U' r U' r'",
  17: "R U R' U R' F R F' U2 R' F R F'",
  18: "R U2 R2 F R F' U2 M' U R U' r'",
  19: "S' R U R' S U' R' F R F'",
  20: "r' R U R U R' U' r R' M' U R U' r'",
  21: "R U R' U R U' R' U R U2 R'",
  22: "R U2' R2' U' R2 U' R2' U2' R",
  23: "R2' D' R U2 R' D R U2 R",
  24: "r U R' U' r' F R F'",
  25: "F R' F' r U R U' r'",
  26: "y' R U2 R' U' R U' R'",
  27: "R U R' U R U2' R'",
  28: "r U R' U' r' R U R U' R'",
  29: "R U R' U' R U' R' F' U' F R U R'",
  30: "F U R U2' R' U' R U2 R' U' F'",
  31: "R' U' F U R U' R' F' R",
  32: "S R U R' U' R' F R f'",
  33: "R U R' U' R' F R F'",
  34: "R U R2' U' R' F R U R U' F'",
  35: "R U2' R2' F R F' R U2' R'",
  36: "L' U' L U' L' U L U L F' L' F",
  37: "F R' F' R U R U' R'",
  38: "R U R' U R U' R' U' R' F R F'",
  39: "L F' L' U' L U F U' L'",
  40: "R' F R U R' U' F' U R",
  41: "R U R' U R U2 R' F R U R' U' F'",
  42: "R' U' R U' R' U2' R F R U R' U' F'",
  43: "R' U' F' U F R",
  44: "F U R U' R' F'",
  45: "F R U R' U' F'",
  46: "R' U' R' F R F' U R",
  47: "F R' F' R U2 R U' R' U R U2' R'",
  48: "F R U R' U' R U R' U' F'",
  49: "r U' r2' U r2 U r2' U' r",
  50: "R' F R2 B' R2' F' R2 B R'",
  51: "F U R U' R' U R U' R' F'",
  52: "R U R' U R U' B U' B' R'",
  53: "l' U' L U' L' U L U' L' U2 l",
  54: "r U R' U R U' R' U R U2' r'",
  55: "R' F R U R U' R2' F' R2 U' R' U R U R'",
  56: "r U r' U R U' R' U R U' R' r U' r'",
  57: "R U R' U' M' U R U' r'",
}

const REFERENCE_PLL = {
  H: "M2' U M2' U2 M2' U M2'",
  Ua: "R U R' U R' U' R2 U' R' U R' U R",
  Ub: "R' U R' U' R3 U' R' U R U R2",
  Z: "M' U M2' U M2' U M' U2 M2'",
  Aa: "x R' U R' D2 R U' R' D2 R2 x'",
  Ab: "x R2' D2 R U R' D2 R U' R x'",
  E: "x' R U' R' D R U R' D' R U R' D R U' R' D' x",
  F: "y L R2 U R U R2 U' R' U' R2 U' R U2 L' U R'",
  Ga: "y R2 U R' U R' U' R U' R2 D U' R' U R D'",
  Gb: "R' U' R U D' R2 U R' U R U' R U' R2 D",
  Gc: "y R2 U' R U' R U R' U R2 D' U R U' R' D",
  Gd: "y2 R U R' U' D R2 U' R U' R' U R' U R2 D'",
  Ja: "y2 x R2' F R F' R U2 r' U r U2 x'",
  Jb: "R U R' F' R U R' U' R' F R2 U' R' U'",
  Na: "r' D r U2 r' D r U2 r' D r U2 r' D r U2 r' D r U2",
  Nb: "r D r' U2 r D r' U2 r D r' U2 r D r' U2 r D r' U2",
  Ra: "y' R U' R' U' R U R D R' U' R D' R' U2 R'",
  Rb: "R' U2 R U2 R' F R U R' U' R' F' R2' U'",
  T: "R U R' U' R' F R2 U' R' U' R U R' F'",
  V: "y R U' R U R' D R D' R U' D R2 U R2 D' R2",
}

const REFERENCE_F2L = {
  1: "U R U' R'",
  2: "y' U' R' U R",
  3: "F' U' F",
  4: "R U R'",
  5: "U' R U R' U2 R U' R'",
  6: "d R' U' R U2' R' U R",
  7: "U' R U2' R' U2 R U' R'",
  8: "d R' U2 R U2' R' U R",
  9: "U' R U' R' d R' U' R",
  10: "U' R U R' U R U R'",
  11: "U' R U2' R' d R' U' R",
  12: "R U' R' U R U' R' U2 R U' R'",
  13: "d R' U R U' R' U' R",
  14: "U' R U' R' U R U R'",
  15: "R' D' R U' R' D R U R U' R'",
  16: "R U' R' U d R' U' R",
  17: "R U2 R' U' R U R'",
  18: "y' R' U2 R U R' U' R",
  19: "U R U2 R' U R U' R'",
  20: "y' U' R' U2 R U' R' U R",
  21: "R U' R' U2 R U R'",
  22: "y' R' U R U2 R' U' R",
  23: "U2 R2 U2 R' U' R U' R2",
  24: "R U R' d R' U R U' R' U R",
  25: "U' R' F R F' R U R'",
  26: "y' R U R U R U' R' U' R'",
  27: "R U' R' U R U' R'",
  28: "R U R' U' F R' F' R",
  29: "y' R' U' R U R' U' R",
  30: "R U R' U' R U R'",
  31: "R U' R' d R' U R",
  32: "R U R' U' R U R' U' R U R'",
  33: "U' R U' R' U2' R U' R'",
  34: "U F' U F U2 F' U F",
  35: "U' R U R' U F' U' F",
  36: "U F' U' F U' R U R'",
  37: "R' F R F' R U' R' U R U' R' U2 R U' R'",
  38: "R U' R' U' R U R' U2 R U' R'",
  39: "R U' R' U R U2' R' U R U' R'",
  40: "r U' r' U2 r U r' R U R'",
  41: "R U' R' r U' r' U2 r U r'",
}


const AUF = ['', 'U', 'U2', "U'"]
const F2L_EDGES = [4, 5, 6, 7, 8, 9, 10, 11]
const F2L_CORNERS = [4, 5, 6, 7]
const FR_EDGE = 8
const DRF_CORNER = 4

let kpuzzle
let solved

beforeAll(async () => {
  kpuzzle = await cube3x3x3.kpuzzle()
  solved = kpuzzle.defaultPattern()
})

const caseOf = (alg) => algCase(kpuzzle, alg)
const piece = (pattern, orbit, i) => [pattern.patternData[orbit].pieces[i], pattern.patternData[orbit].orientation[i]].join()
const isHome = (pattern, orbit, i) => piece(pattern, orbit, i) === piece(solved, orbit, i)

function f2lSolved(pattern, except = { edges: [], corners: [] }) {
  return (
    F2L_EDGES.every((i) => except.edges.includes(i) || isHome(pattern, 'EDGES', i)) &&
    F2L_CORNERS.every((i) => except.corners.includes(i) || isHome(pattern, 'CORNERS', i)) &&
    JSON.stringify(pattern.patternData.CENTERS) === JSON.stringify(solved.patternData.CENTERS)
  )
}

const llOriented = (pattern) =>
  [0, 1, 2, 3].every((i) => pattern.patternData.EDGES.orientation[i] === 0 && pattern.patternData.CORNERS.orientation[i] === 0)

/** Formato do amarelo em cima, igual para qualquer giro do U. */
function ollKey(pattern) {
  return AUF.map((turn) => {
    const { EDGES, CORNERS } = pattern.applyAlg(turn).patternData
    return [...EDGES.orientation.slice(0, 4), ...CORNERS.orientation.slice(0, 4)].join('')
  }).sort()[0]
}

function edgeOrientationKey(pattern) {
  return AUF.map((turn) => pattern.applyAlg(turn).patternData.EDGES.orientation.slice(0, 4).join('')).sort()[0]
}

/** Permutação da última camada, igual para qualquer giro do U antes e depois. */
function pllKey(setup, part = 'both') {
  const keys = []
  for (const before of AUF) {
    for (const after of AUF) {
      const { EDGES, CORNERS } = solved.applyAlg(`${before} ${setup} ${after}`).patternData
      keys.push(JSON.stringify([part === 'corners' ? [] : EDGES.pieces.slice(0, 4), CORNERS.pieces.slice(0, 4)]))
    }
  }
  return keys.sort()[0]
}

/** Onde estão o canto e o meio do par da frente à direita, igual para qualquer giro do U. */
function f2lKey(pattern) {
  return AUF.map((turn) => {
    const { EDGES, CORNERS } = pattern.applyAlg(turn).patternData
    const corner = CORNERS.pieces.indexOf(DRF_CORNER)
    const edge = EDGES.pieces.indexOf(FR_EDGE)
    return `${corner}.${CORNERS.orientation[corner]}|${edge}.${EDGES.orientation[edge]}`
  }).sort()[0]
}

function keysByCase(set, keyOf) {
  return setCases(set).map((item) => ({ item, keys: item.algs.map((alg) => keyOf(alg)) }))
}

describe('invertAlg', () => {
  it('inverte giros, camadas largas, do meio e rotações', () => {
    expect(invertAlg("x R2' D2 r U3 M' y")).toBe("y' M U r' D2 R2 x'")
  })
})

describe('algCase', () => {
  it('desfaz o giro de quem termina com o cubo virado (V com y no meio)', () => {
    const alg = "R' U R' U' y R' F' R2 U' R' U R' F R F"
    const { setup, pattern, auf } = caseOf(alg)
    expect(f2lSolved(pattern)).toBe(true)
    expect(JSON.stringify(solved.applyAlg(`${setup} ${alg} y' ${auf}`).patternData)).toBe(JSON.stringify(solved.patternData))
  })

  it('escolhe o giro final que deixa o caso alinhado (Z com M termina pedindo U)', () => {
    const { pattern, auf } = caseOf("M2 U M2 U M' U2 M2 U2 M'")
    expect(auf).not.toBe('')
    expect([0, 1, 2, 3].every((i) => isHome(pattern, 'CORNERS', i))).toBe(true)
  })
})

describe('banco de algoritmos', () => {
  it('todo caso tem id único e pelo menos um algoritmo', () => {
    for (const set of ALG_SETS) {
      const ids = setCases(set).map((item) => item.id)
      expect(new Set(ids).size).toBe(ids.length)
      for (const item of setCases(set)) expect(item.algs.length).toBeGreaterThan(0)
    }
  })

  it('F2L: 41 casos diferentes do slot da frente à direita, sem mexer no resto', () => {
    const set = findAlgSet('f2l')
    const keys = new Set()
    for (const { item, keys: list } of keysByCase(set, (alg) => {
      const { pattern } = caseOf(alg)
      expect(f2lSolved(pattern, { edges: [FR_EDGE], corners: [DRF_CORNER] }), `${alg}`).toBe(true)
      expect(f2lSolved(pattern), alg).toBe(false)
      return f2lKey(pattern)
    })) {
      expect(new Set(list).size, item.name).toBe(1)
      expect(list[0], item.name).toBe(f2lKey(caseOf(REFERENCE_F2L[item.id]).pattern))
      keys.add(list[0])
    }
    expect(keys.size).toBe(41)
  })

  it('OLL: 57 formatos diferentes, com os números da comunidade', () => {
    const set = findAlgSet('oll')
    const keys = new Set()
    for (const { item, keys: list } of keysByCase(set, (alg) => {
      const { pattern } = caseOf(alg)
      expect(f2lSolved(pattern), alg).toBe(true)
      return ollKey(pattern)
    })) {
      expect(new Set(list).size, item.name).toBe(1)
      expect(list[0], item.name).toBe(ollKey(caseOf(REFERENCE_OLL[item.id]).pattern))
      keys.add(list[0])
    }
    expect(keys.size).toBe(57)
    expect(keys.has('00000000')).toBe(false)
  })

  it('PLL: 21 casos diferentes, com os nomes da comunidade', () => {
    const set = findAlgSet('pll')
    const keys = new Set()
    for (const { item, keys: list } of keysByCase(set, (alg) => {
      const { pattern, setup } = caseOf(alg)
      expect(f2lSolved(pattern), alg).toBe(true)
      expect(llOriented(pattern), alg).toBe(true)
      return pllKey(setup)
    })) {
      expect(new Set(list).size, item.name).toBe(1)
      if (REFERENCE_PLL[item.id]) expect(list[0], item.name).toBe(pllKey(caseOf(REFERENCE_PLL[item.id]).setup))
      keys.add(list[0])
    }
    expect(keys.size).toBe(21)
    expect(keys.has(pllKey(''))).toBe(false)
    const home = (alg, orbit) => [0, 1, 2, 3].every((i) => isHome(caseOf(alg).pattern, orbit, i))
    for (const group of set.groups) {
      for (const item of group.cases) {
        if (group.id === 'edges') expect(home(item.algs[0], 'CORNERS'), item.name).toBe(true)
        if (group.id === 'corners') expect(home(item.algs[0], 'EDGES'), item.name).toBe(true)
      }
    }
  })

})

describe('OLL e PLL em 2 etapas', () => {
  const OLL_NUMBERS = { sune: '27', antisune: '26', h: '21', pi: '22', headlights: '23', t: '24', bowtie: '25' }
  const orientedEdges = (pattern) => [0, 1, 2, 3].filter((i) => pattern.patternData.EDGES.orientation[i] === 0)

  it('cruz amarela: linha deitada, L atrás à esquerda e ponto', () => {
    const set = findAlgSet('oll2')
    const shape = (id) => orientedEdges(caseOf(setCases(set).find((item) => item.id === id).algs[0]).pattern)
    expect(shape('line')).toEqual([1, 3])
    expect(shape('l')).toEqual([2, 3])
    expect(shape('dot')).toEqual([])
    const keys = new Set(['line', 'l', 'dot'].map((id) => edgeOrientationKey(caseOf(setCases(set).find((item) => item.id === id).algs[0]).pattern)))
    expect(keys.size).toBe(3)
  })

  it('cantos amarelos: os 7 casos com a cruz pronta, iguais às OLL 21 a 27', () => {
    const set = findAlgSet('oll2')
    for (const [id, number] of Object.entries(OLL_NUMBERS)) {
      for (const alg of setCases(set).find((item) => item.id === id).algs) {
        const { pattern } = caseOf(alg)
        expect(f2lSolved(pattern), alg).toBe(true)
        expect(orientedEdges(pattern), alg).toHaveLength(4)
        expect(ollKey(pattern), id).toBe(ollKey(caseOf(REFERENCE_OLL[number]).pattern))
      }
    }
  })

  it('PLL em 2 etapas: T para faróis, Y para diagonal e os 4 casos de meios', () => {
    const cases = setCases(findAlgSet('pll2'))
    const keyOf = (id, part) => pllKey(caseOf(cases.find((item) => item.id === id).algs[0]).setup, part)
    const reference = (name, part) => pllKey(caseOf(REFERENCE_PLL[name] ?? setCases(findAlgSet('pll')).find((item) => item.id === name).algs[0]).setup, part)
    expect(keyOf('headlights', 'corners')).toBe(reference('T', 'corners'))
    expect(keyOf('diagonal', 'corners')).toBe(reference('Y', 'corners'))
    expect(keyOf('headlights', 'corners')).not.toBe(keyOf('diagonal', 'corners'))
    for (const name of ['Ua', 'Ub', 'H', 'Z']) {
      const { pattern } = caseOf(cases.find((item) => item.id === name).algs[0])
      expect([0, 1, 2, 3].every((i) => isHome(pattern, 'CORNERS', i)), name).toBe(true)
      expect(keyOf(name), name).toBe(reference(name))
    }
  })

  it('PLL em 2 etapas: sem faróis, a Y resolve os cantos de qualquer lado', () => {
    const cases = setCases(findAlgSet('pll2'))
    const { setup } = caseOf(cases.find((item) => item.id === 'diagonal').algs[0])
    const y = cases.find((item) => item.id === 'diagonal').algs[0]
    for (const turn of AUF) {
      const end = solved.applyAlg(`${setup} ${turn} ${y}`)
      const cornersDone = AUF.some((after) => [0, 1, 2, 3].every((i) => isHome(end.applyAlg(after), 'CORNERS', i)))
      expect(cornersDone, turn || 'sem giro').toBe(true)
    }
  })

  it('PLL em 2 etapas: no caso da T, os faróis ficam à esquerda', () => {
    const { pattern } = caseOf(setCases(findAlgSet('pll2')).find((item) => item.id === 'headlights').algs[0])
    const left = lastLayerView(pattern).left
    expect(left[0]).toBe(left[2])
  })
})

describe('COLL', () => {
  const OLL_OF_GROUP = { sune: '27', antisune: '26', h: '21', pi: '22', u: '23', t: '24', l: '25' }

  function cornersKey(setup) {
    const keys = []
    for (const before of AUF) {
      for (const after of AUF) {
        const { CORNERS } = solved.applyAlg(`${before} ${setup} ${after}`).patternData
        keys.push(JSON.stringify([CORNERS.pieces.slice(0, 4), CORNERS.orientation.slice(0, 4)]))
      }
    }
    return keys.sort()[0]
  }

  it('40 casos diferentes, cada algoritmo no próprio caso e no grupo certo', () => {
    const set = findAlgSet('coll')
    const keys = new Set()
    for (const group of set.groups) {
      const shape = ollKey(caseOf(REFERENCE_OLL[OLL_OF_GROUP[group.id]]).pattern)
      for (const item of group.cases) {
        const list = item.algs.map((alg) => {
          const { pattern, setup } = caseOf(alg)
          expect(f2lSolved(pattern), alg).toBe(true)
          expect([0, 1, 2, 3].every((i) => pattern.patternData.EDGES.orientation[i] === 0), alg).toBe(true)
          expect(ollKey(pattern), `${item.name}: ${alg}`).toBe(shape)
          return cornersKey(setup)
        })
        expect(new Set(list).size, item.name).toBe(1)
        keys.add(list[0])
      }
    }
    expect(keys.size).toBe(40)
  })
})


describe('VHLS', () => {
  function vhlsKey(pattern) {
    return AUF.map((turn) => {
      const { EDGES, CORNERS } = pattern.applyAlg(turn).patternData
      const corner = CORNERS.pieces.indexOf(DRF_CORNER)
      const edge = EDGES.pieces.indexOf(FR_EDGE)
      const lastLayer = [0, 1, 2, 3].map((i) => (EDGES.pieces[i] === FR_EDGE ? 'p' : EDGES.orientation[i])).join('')
      return `${corner}.${CORNERS.orientation[corner]}|${edge}.${EDGES.orientation[edge]}|${lastLayer}`
    }).sort()[0]
  }

  it('32 casos: o par em 4 posições, cada uma com os 8 formatos do amarelo nos meios', () => {
    const keys = new Set()
    const byPair = new Map()
    for (const item of setCases(findAlgSet('vhls'))) {
      const list = item.algs.map((alg) => {
        const { pattern } = caseOf(alg)
        expect(f2lSolved(pattern, { edges: [FR_EDGE], corners: [DRF_CORNER] }), alg).toBe(true)
        expect(f2lSolved(pattern), alg).toBe(false)
        return vhlsKey(pattern)
      })
      expect(new Set(list).size, item.name).toBe(1)
      keys.add(list[0])
      const pair = list[0].split('|').slice(0, 2).join('|')
      byPair.set(pair, (byPair.get(pair) ?? 0) + 1)
    }
    expect(keys.size).toBe(32)
    expect([...byPair.values()]).toEqual([8, 8, 8, 8])
  })

  it('com os cantos de cima bagunçados, o algoritmo ainda encaixa o par e vira os meios', () => {
    const corners = "R U R' U R U2 R'"
    for (const item of setCases(findAlgSet('vhls'))) {
      const alg = item.algs[0]
      const { setup } = caseOf(alg)
      const end = solved.applyAlg(`${corners} ${setup} ${alg}`)
      const rotation = ['', 'y', 'y2', "y'"].find((r) => f2lSolved(end.applyAlg(r)))
      expect(rotation, item.name).toBeDefined()
      const final = end.applyAlg(rotation)
      expect([0, 1, 2, 3].every((i) => final.patternData.EDGES.orientation[i] === 0), item.name).toBe(true)
    }
  })
})
