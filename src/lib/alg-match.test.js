import { cube3x3x3 } from 'cubing/puzzles'
import { beforeAll, describe, expect, it } from 'vitest'

import { algMatchesCase, caseSignature } from './alg-match'
import { findAlgSet, setCases } from './algorithms'

let kpuzzle

beforeAll(async () => {
  kpuzzle = await cube3x3x3.kpuzzle()
})

const T = "R U R' U' R' F R2 U' R' U' R U R' F'"

describe('algMatchesCase', () => {
  it('aceita outro algoritmo do mesmo caso, com giro do U antes e depois', () => {
    expect(algMatchesCase(kpuzzle, 'pll', `U ${T} U2`, T)).toBe(true)
    expect(algMatchesCase(kpuzzle, 'pll', "R U R' U' R' F R2 U' R' U F' L' U L", T)).toBe(true)
  })

  it('aceita algoritmo com rotação no começo', () => {
    expect(algMatchesCase(kpuzzle, 'oll', "y2 L' U' L U' L' U2 L", "R U2 R' U' R U' R'")).toBe(true)
  })

  it('recusa algoritmo de outro caso', () => {
    expect(algMatchesCase(kpuzzle, 'pll', "R U R' F' R U R' U' R' F R2 U' R'", T)).toBe(false)
    expect(algMatchesCase(kpuzzle, 'oll', "R U R' U R U2 R'", "R U2 R' U' R U' R'")).toBe(false)
  })

  it('recusa algoritmo que estraga o resto do cubo', () => {
    expect(caseSignature(kpuzzle, 'pll', "R U R' U' D")).toBeNull()
    expect(caseSignature(kpuzzle, 'f2l', 'R U')).toBeNull()
  })

  it('recusa texto que não é algoritmo', () => {
    expect(caseSignature(kpuzzle, 'pll', 'olá mundo')).toBeNull()
    expect(caseSignature(kpuzzle, 'pll', '')).toBeNull()
  })

  it('cada caso do banco casa com os próprios algoritmos e com nenhum outro do conjunto', () => {
    for (const id of ['pll', 'oll']) {
      const set = findAlgSet(id)
      const cases = setCases(set)
      const signatures = new Set(cases.map((item) => caseSignature(kpuzzle, id, item.algs[0])))
      expect(signatures.size).toBe(cases.length)
      for (const item of cases) {
        for (const alg of item.algs) expect(algMatchesCase(kpuzzle, id, alg, item.algs[0]), `${item.name}: ${alg}`).toBe(true)
      }
    }
  })

  it('F2L: casa só com o mesmo par', () => {
    const cases = setCases(findAlgSet('f2l'))
    expect(new Set(cases.map((item) => caseSignature(kpuzzle, 'f2l', item.algs[0]))).size).toBe(41)
    expect(algMatchesCase(kpuzzle, 'f2l', "U R U' R'", cases[0].algs[0])).toBe(true)
    expect(algMatchesCase(kpuzzle, 'f2l', "R U R'", cases[0].algs[0])).toBe(false)
  })
})

describe('COLL', () => {
  it('aceita outro algoritmo do mesmo caso e recusa o de outro caso do mesmo grupo', () => {
    const cases = setCases(findAlgSet('coll'))
    const as1 = cases.find((item) => item.id === 'AS1')
    const as2 = cases.find((item) => item.id === 'AS2')
    expect(algMatchesCase(kpuzzle, 'coll', "U R' U' R U' R' U2 R U2", as1.algs[0])).toBe(true)
    expect(algMatchesCase(kpuzzle, 'coll', as2.algs[0], as1.algs[0])).toBe(false)
  })

  it('cada caso casa com os próprios algoritmos e os 40 são diferentes', () => {
    const cases = setCases(findAlgSet('coll'))
    expect(new Set(cases.map((item) => caseSignature(kpuzzle, 'coll', item.algs[0]))).size).toBe(40)
    for (const item of cases) {
      for (const alg of item.algs) expect(algMatchesCase(kpuzzle, 'coll', alg, item.algs[0]), `${item.name}: ${alg}`).toBe(true)
    }
  })

  it('recusa algoritmo que mexe na orientação dos meios (uma OLL)', () => {
    expect(caseSignature(kpuzzle, 'coll', "F R U R' U' F'")).toBeNull()
  })
})

describe('VHLS', () => {
  it('cada caso casa com os próprios algoritmos e os 32 são diferentes', () => {
    const cases = setCases(findAlgSet('vhls'))
    expect(new Set(cases.map((item) => caseSignature(kpuzzle, 'vhls', item.algs[0]))).size).toBe(32)
    for (const item of cases) {
      for (const alg of item.algs) expect(algMatchesCase(kpuzzle, 'vhls', alg, item.algs[0]), `${item.name}: ${alg}`).toBe(true)
    }
  })

  it('aceita o algoritmo do caso e recusa um que encaixa o par com outro amarelo nos meios', () => {
    const vhls17 = setCases(findAlgSet('vhls')).find((item) => item.id === '17')
    expect(algMatchesCase(kpuzzle, 'vhls', "R U R'", vhls17.algs[0])).toBe(true)
    expect(algMatchesCase(kpuzzle, 'vhls', "R U R' U R U' R' U' R' F R F'", vhls17.algs[0])).toBe(false)
  })
})
