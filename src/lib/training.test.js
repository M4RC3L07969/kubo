import { cube3x3x3 } from 'cubing/puzzles'
import { beforeAll, describe, expect, it } from 'vitest'

import {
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
