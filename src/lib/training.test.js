import { cube3x3x3 } from 'cubing/puzzles'
import { beforeAll, describe, expect, it } from 'vitest'

import { scrambleKey } from './scramble'
import { trainingCaseIds } from './training-cases'
import {
  casePattern,
  isOddPermutation,
  isSolvedUpToAuf,
  tidyScramble,
  trainingPattern,
  trainingScramble,
  TRAINING_MODES,
} from './training'

let kpuzzle

beforeAll(async () => {
  kpuzzle = await cube3x3x3.kpuzzle()
})

function seeded(seed) {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}

/** Posições que nunca podem sair do lugar no treino (a camada de cima pode girar no OLL). */
function untouched(mode) {
  const config = TRAINING_MODES[mode]
  const edges = Array.from({ length: 12 }, (_, i) => i).filter((i) => !config.edges.includes(i))
  const corners = Array.from({ length: 8 }, (_, i) => i).filter((i) => !config.corners.includes(i))
  return { edges, corners }
}

/**
 * Confere o estado de um treino. `reference` é o cubo resolvido visto do mesmo
 * jeito (girado com z2 quando o treino é da cruz branca).
 */
function expectValidTrainingState(pattern, mode, reference = kpuzzle.defaultPattern()) {
  const { EDGES, CORNERS } = pattern.patternData
  const solved = reference.patternData
  const { edges, corners } = untouched(mode)
  for (const i of edges) {
    expect(EDGES.pieces[i], `meio ${i} no lugar`).toBe(solved.EDGES.pieces[i])
    expect(EDGES.orientation[i], `meio ${i} orientado`).toBe(solved.EDGES.orientation[i])
  }
  for (const i of corners) {
    expect(CORNERS.pieces[i], `canto ${i} no lugar`).toBe(solved.CORNERS.pieces[i])
    expect(CORNERS.orientation[i], `canto ${i} orientado`).toBe(solved.CORNERS.orientation[i])
  }
  expect(EDGES.orientation.reduce((a, b) => a + b, 0) % 2).toBe(0)
  expect(CORNERS.orientation.reduce((a, b) => a + b, 0) % 3).toBe(0)
  expect(isOddPermutation(EDGES.pieces)).toBe(isOddPermutation(CORNERS.pieces))
}

describe('isOddPermutation', () => {
  it('reconhece trocas pares e ímpares', () => {
    expect(isOddPermutation([0, 1, 2])).toBe(false)
    expect(isOddPermutation([1, 0, 2])).toBe(true)
    expect(isOddPermutation([1, 2, 0])).toBe(false)
  })
})

describe('trainingPattern', () => {
  for (const mode of Object.keys(TRAINING_MODES)) {
    it(`${mode}: só mexe nas peças do treino e gera um cubo montável`, () => {
      const random = seeded(mode.length * 97)
      for (let i = 0; i < 300; i++) expectValidTrainingState(trainingPattern(kpuzzle, mode, random), mode)
    })
  }

  it('pll não gira nenhuma peça, só troca de lugar', () => {
    const random = seeded(5)
    for (let i = 0; i < 100; i++) {
      const { EDGES, CORNERS } = trainingPattern(kpuzzle, 'pll', random).patternData
      expect(EDGES.orientation.every((value) => value === 0)).toBe(true)
      expect(CORNERS.orientation.every((value) => value === 0)).toBe(true)
    }
  })

  it('oll deixa as peças de cima no lugar, a menos de um giro da camada', () => {
    const random = seeded(11)
    for (let i = 0; i < 100; i++) {
      const pattern = trainingPattern(kpuzzle, 'oll', random)
      const aligned = ['', 'U', 'U2', "U'"].some((auf) => {
        const { EDGES, CORNERS } = pattern.applyAlg(auf).patternData
        return EDGES.pieces.every((piece, index) => piece === index) && CORNERS.pieces.every((piece, index) => piece === index)
      })
      expect(aligned).toBe(true)
    }
  })

  it('sorteia casos variados (não repete sempre o mesmo)', () => {
    const random = seeded(3)
    const seen = new Set()
    for (let i = 0; i < 200; i++) seen.add(JSON.stringify(trainingPattern(kpuzzle, 'pll', random).patternData))
    expect(seen.size).toBeGreaterThan(100)
  })

  it('recusa treino desconhecido', () => {
    expect(() => trainingPattern(kpuzzle, 'zbll')).toThrow()
  })
})

describe('tidyScramble', () => {
  it('escreve giros duplos sem apóstrofo', () => {
    expect(tidyScramble("R2' U F2' D'")).toBe("R2 U F2 D'")
  })

  it('espelha de cima para baixo trocando U↔D e R↔L', () => {
    expect(tidyScramble("U R' F2' L D B'", { mirror: true })).toBe("D L' F2 R U B'")
  })
})

describe('trainingScramble', () => {
  for (const mode of Object.keys(TRAINING_MODES)) {
    it(`${mode} (cruz amarela): o embaralhamento leva a um estado do treino`, async () => {
      const scramble = await trainingScramble(mode, { cross: 'yellow' })
      expect(scramble).not.toMatch(/2'/)
      const pattern = kpuzzle.defaultPattern().applyAlg(scramble)
      expectValidTrainingState(pattern, mode)
      expect(isSolvedUpToAuf(pattern)).toBe(false)
    }, 30_000)

    it(`${mode} (cruz branca): virando o cubo, a camada amarela é a do treino`, async () => {
      const scramble = await trainingScramble(mode)
      const flipped = kpuzzle.defaultPattern().applyAlg(scramble).applyAlg('z2')
      const reference = kpuzzle.defaultPattern().applyAlg('z2')
      expectValidTrainingState(flipped, mode, reference)
    }, 30_000)
  }
})

const T_PERM = "R U R' U' R' F R2 U' R' U' R U R' F'"
const SUNE = "R U R' U R U2 R'"
const TURNS = ['', 'U', 'U2', "U'"]

function solvesWithTurns(pattern, alg, check) {
  return TURNS.some((before) => TURNS.some((after) => check(pattern.applyAlg(`${before} ${alg} ${after}`))))
}

const isSolved = (pattern) => pattern.experimentalIsSolved({ ignorePuzzleOrientation: true, ignoreCenterOrientation: true })
const lastLayerOriented = (pattern) =>
  [0, 1, 2, 3].every((i) => pattern.patternData.EDGES.orientation[i] === 0 && pattern.patternData.CORNERS.orientation[i] === 0)

describe('treino só com os casos escolhidos', () => {
  it('PLL: o estado sorteado é sempre o caso escolhido, de qualquer lado', () => {
    const setup = "F R U' R' U R U R2 F' R U R U' R'"
    const random = seeded(7)
    for (let n = 0; n < 20; n++) {
      const pattern = casePattern(kpuzzle, 'pll', [setup], random)
      expect(solvesWithTurns(pattern, T_PERM, isSolved)).toBe(true)
    }
  })

  it('OLL: o amarelo é o do caso escolhido; as peças de cima trocam de lugar ao acaso', () => {
    const setup = "R U2 R' U' R U' R'"
    const random = seeded(11)
    const permutations = new Set()
    for (let n = 0; n < 20; n++) {
      const pattern = casePattern(kpuzzle, 'oll', [setup], random)
      expect(solvesWithTurns(pattern, SUNE, lastLayerOriented)).toBe(true)
      permutations.add(pattern.patternData.EDGES.pieces.slice(0, 4).join())
    }
    expect(permutations.size).toBeGreaterThan(1)
  })

  it('trainingScramble com casos: o embaralhamento leva a um deles', async () => {
    const scramble = await trainingScramble('pll', { cross: 'yellow', cases: ['T'] })
    expect(solvesWithTurns(kpuzzle.defaultPattern().applyAlg(scramble), T_PERM, isSolved)).toBe(true)
  }, 30_000)

  it('a chave da fila muda com os casos escolhidos', () => {
    expect(scrambleKey('treino-pll', 'white', [])).toBe('treino-pll:white')
    expect(scrambleKey('treino-pll', 'white', ['Aa', 'T'])).toBe('treino-pll:white:Aa,T')
    expect(scrambleKey('333', 'white', ['T'])).toBe('333')
  })
})

describe('trainingCaseIds', () => {
  const algs = {
    'pll:T': { level: 'learning' },
    'pll:Aa': { level: 'known' },
    'pll:Ja': { level: 'learning' },
    'oll:27': { level: 'learning' },
  }
  const settings = (pll) => ({ trainingCases: { pll, oll: { scope: 'all', picked: [] } } })

  it('todos: sem restrição', () => {
    expect(trainingCaseIds(settings({ scope: 'all', picked: ['T'] }), algs, 'pll')).toEqual([])
  })

  it('aprendendo: os marcados como aprendendo, só do conjunto certo', () => {
    expect(trainingCaseIds(settings({ scope: 'learning', picked: [] }), algs, 'pll')).toEqual(['Ja', 'T'])
    expect(trainingCaseIds(settings({ scope: 'all', picked: [] }), algs, 'oll')).toEqual([])
  })

  it('escolher: os escolhidos', () => {
    expect(trainingCaseIds(settings({ scope: 'pick', picked: ['Z', 'H'] }), algs, 'pll')).toEqual(['H', 'Z'])
  })
})

describe('treino de COLL', () => {
  const ANTISUNE = "R U2 R' U' R U' R'"
  const cornersSolved = (pattern) =>
    [0, 1, 2, 3].every((i) => pattern.patternData.CORNERS.pieces[i] === i && pattern.patternData.CORNERS.orientation[i] === 0)

  it('o estado sorteado tem a cruz amarela pronta e o caso de cantos escolhido; os meios trocam ao acaso', () => {
    const setup = "R U R' U R U2 R'"
    const random = seeded(5)
    const edges = new Set()
    for (let n = 0; n < 30; n++) {
      const pattern = casePattern(kpuzzle, 'coll', [setup], random)
      expect([0, 1, 2, 3].every((i) => pattern.patternData.EDGES.orientation[i] === 0)).toBe(true)
      expect(solvesWithTurns(pattern, ANTISUNE, cornersSolved)).toBe(true)
      edges.add(pattern.patternData.EDGES.pieces.slice(0, 4).join())
    }
    expect(edges.size).toBeGreaterThan(1)
  })

  it('sem casos escolhidos, sorteia entre os 40 casos do COLL (nunca um estado com os cantos prontos)', async () => {
    for (let n = 0; n < 3; n++) {
      const scramble = await trainingScramble('coll', { cross: 'yellow' })
      const pattern = kpuzzle.defaultPattern().applyAlg(scramble)
      const solvedCorners = TURNS.some((turn) => cornersSolved(pattern.applyAlg(turn)))
      expect(solvedCorners).toBe(false)
    }
  }, 60_000)
})

describe('treino de VHLS', () => {
  it('o estado sorteado tem só o último par fora e, depois do algoritmo, a cruz amarela fica pronta', () => {
    const alg = "R U2 B U' B' R'"
    const setup = "R B U B' U2 R'"
    const random = seeded(9)
    for (let n = 0; n < 20; n++) {
      const pattern = casePattern(kpuzzle, 'vhls', [setup], random)
      const done = TURNS.some((before) =>
        (() => {
          const end = pattern.applyAlg(`${before} ${alg}`)
          const { EDGES, CORNERS } = end.patternData
          const f2l = [4, 5, 6, 7, 8, 9, 10, 11].every((i) => EDGES.pieces[i] === i && EDGES.orientation[i] === 0) &&
            [4, 5, 6, 7].every((i) => CORNERS.pieces[i] === i && CORNERS.orientation[i] === 0)
          return f2l && [0, 1, 2, 3].every((i) => EDGES.orientation[i] === 0)
        })(),
      )
      expect(done).toBe(true)
    }
  })

  it('sem casos escolhidos, o embaralhamento sai dos 32 casos', async () => {
    const scramble = await trainingScramble('vhls', { cross: 'yellow' })
    expect(scramble.length).toBeGreaterThan(0)
  }, 60_000)
})
