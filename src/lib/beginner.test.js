import { cube3x3x3 } from 'cubing/puzzles'
import { beforeAll, describe, expect, it } from 'vitest'

import { BEGINNER_ALGS, BEGINNER_STEPS, caseSetup, invertAlg } from './beginner'

/**
 * Posições (cubing.js, vistas com o cubo na mão): meios UF UR UB UL · DF DR DB
 * DL · FR FL BR BL (0–11) e cantos UFR URB UBL ULF · DRF DFL DLB DBR (0–7).
 * Com `z2`, o branco fica embaixo (D) e o amarelo em cima (U).
 */
const U_EDGES = [0, 1, 2, 3]
const D_EDGES = [4, 5, 6, 7]
const MIDDLE_EDGES = [8, 9, 10, 11]
const U_CORNERS = [0, 1, 2, 3]
const D_CORNERS = [4, 5, 6, 7]
const UB = 2
const FR = 8
const FL = 9
const ULF = 3

let kpuzzle
let reference

beforeAll(async () => {
  kpuzzle = await cube3x3x3.kpuzzle()
  reference = kpuzzle.defaultPattern().applyAlg('z2')
})

function state(setup) {
  return kpuzzle.defaultPattern().applyAlg(setup)
}

function placed(pattern, orbit, position) {
  const piece = pattern.patternData[orbit]
  const solved = reference.patternData[orbit]
  return piece.pieces[position] === solved.pieces[position] && piece.orientation[position] === solved.orientation[position]
}

const edgesPlaced = (pattern, positions) => positions.filter((i) => placed(pattern, 'EDGES', i)).length
const cornersPlaced = (pattern, positions) => positions.filter((i) => placed(pattern, 'CORNERS', i)).length
const f2lSolved = (pattern) =>
  edgesPlaced(pattern, [...D_EDGES, ...MIDDLE_EDGES]) === 8 && cornersPlaced(pattern, D_CORNERS) === 4
const orientedEdges = (pattern) => U_EDGES.filter((i) => pattern.patternData.EDGES.orientation[i] === 0)
function yellowUp(pattern, position) {
  const { pieces, orientation } = pattern.patternData.CORNERS
  const yellowPieces = U_CORNERS.map((i) => reference.patternData.CORNERS.pieces[i])
  return yellowPieces.includes(pieces[position]) && orientation[position] === 0
}

function isSolved(pattern) {
  return JSON.stringify(pattern.patternData) === JSON.stringify(reference.patternData)
}

function random(seed) {
  let value = seed
  return () => {
    value = (value * 1103515245 + 12345) % 2147483648
    return value / 2147483648
  }
}

/** Estados aleatórios com as duas primeiras camadas prontas (só a de cima embaralhada). */
function randomLastLayer(rand) {
  const moves = ["F R U R' U' F'", "R U R' U R U2 R'", "R' F R' B2 R F' R' B2 R2", "R U' R U R U R U' R' U' R2", 'U', 'U2', "U'"]
  let alg = 'z2'
  for (let i = 0; i < 14; i++) alg += ` ${moves[Math.floor(rand() * moves.length)]}`
  return state(alg)
}


/** Regra da cruz amarela: L atrás à esquerda ou linha deitada, e o algoritmo. */
function solveYellowCross(start) {
  let pattern = start
  for (let guard = 0; orientedEdges(pattern).length < 4; guard++) {
    expect(guard).toBeLessThan(6)
    let oriented = orientedEdges(pattern)
    if (oriented.length === 2) {
      for (let turn = 0; turn < 4 && !['1,3', '2,3'].includes(oriented.join()); turn++) {
        pattern = pattern.applyAlg('U')
        oriented = orientedEdges(pattern)
      }
    }
    pattern = pattern.applyAlg(BEGINNER_ALGS.YELLOW_CROSS)
  }
  return pattern
}

/**
 * Regra da face amarela, de cabeça para baixo: R U R' U' até o canto amarelo da
 * frente à direita (DRF) ficar com o amarelo embaixo; depois D.
 */
function orientCorners(start) {
  let pattern = start.applyAlg('z2')
  const DRF = 4
  const yellowDown = (p) => D_CORNERS.includes(p.patternData.CORNERS.pieces[DRF]) && p.patternData.CORNERS.orientation[DRF] === 0
  for (let corner = 0; corner < 4; corner++) {
    for (let guard = 0; !yellowDown(pattern); guard++) {
      expect(guard).toBeLessThan(5)
      pattern = pattern.applyAlg(BEGINNER_ALGS.SEXY)
    }
    pattern = pattern.applyAlg('D')
  }
  return pattern.applyAlg('z2')
}

describe('invertAlg', () => {
  it('inverte a ordem e o sentido dos movimentos', () => {
    expect(invertAlg("R U R' U2")).toBe("U2 R U' R'")
  })
})

describe('cada caso de exemplo', () => {
  for (const step of BEGINNER_STEPS) {
    for (const item of step.cases) {
      it(`${step.id}/${item.id}: o algoritmo resolve o caso`, () => {
        const frame = step.upsideDown ? 'z2' : ''
        expect(isSolved(state(caseSetup(item.alg, step)).applyAlg(item.alg).applyAlg(frame))).toBe(true)
      })
    }
  }
})

describe('o caso mostra a situação descrita no texto', () => {
  const caseState = (stepId, caseId) => {
    const step = BEGINNER_STEPS.find((item) => item.id === stepId)
    const pattern = state(caseSetup(step.cases.find((item) => item.id === caseId).alg, step))
    return step.upsideDown ? pattern.applyAlg('z2') : pattern
  }

  it('cruz: falta só um meio branco, que está em cima', () => {
    for (const id of ['top', 'side']) {
      const pattern = caseState('cross', id)
      expect(edgesPlaced(pattern, D_EDGES)).toBe(3)
    }
    const top = caseState('cross', 'top').patternData.EDGES
    expect(top.pieces[0]).toBe(reference.patternData.EDGES.pieces[4])
    expect(top.orientation[0]).toBe(0)
    const side = caseState('cross', 'side').patternData.EDGES
    expect(side.pieces[0]).toBe(reference.patternData.EDGES.pieces[4])
    expect(side.orientation[0]).toBe(1)
  })

  it('cantos brancos: cruz pronta e um canto em cima do lugar dele', () => {
    for (const id of ['once', 'three', 'five']) {
      const pattern = caseState('corners', id)
      expect(edgesPlaced(pattern, D_EDGES)).toBe(4)
      expect(cornersPlaced(pattern, D_CORNERS)).toBe(3)
      expect(pattern.patternData.CORNERS.pieces[0]).toBe(reference.patternData.CORNERS.pieces[4])
    }
  })

  it('segunda camada: o meio que falta está atrás, com a cor da frente em cima', () => {
    for (const [id, slot] of [['right', FR], ['left', FL]]) {
      const pattern = caseState('middle', id)
      expect(edgesPlaced(pattern, D_EDGES)).toBe(4)
      expect(cornersPlaced(pattern, D_CORNERS)).toBe(4)
      expect(edgesPlaced(pattern, MIDDLE_EDGES)).toBe(3)
      expect(placed(pattern, 'EDGES', slot)).toBe(false)
      expect(pattern.patternData.EDGES.pieces[UB]).toBe(reference.patternData.EDGES.pieces[slot])
      expect(pattern.patternData.EDGES.orientation[UB]).toBe(0)
    }
  })

  it('cruz amarela: linha deitada, L atrás à esquerda e ponto', () => {
    expect(orientedEdges(caseState('yellowCross', 'line'))).toEqual([1, 3])
    expect(orientedEdges(caseState('yellowCross', 'l'))).toEqual([2, 3])
    expect(orientedEdges(caseState('yellowCross', 'dot'))).toEqual([])
    for (const id of ['line', 'l', 'dot']) expect(f2lSolved(caseState('yellowCross', id))).toBe(true)
  })

  it('face amarela: cruz amarela pronta e dois cantos girados', () => {
    const pattern = caseState('yellowFace', 'twoCorners')
    expect(f2lSolved(pattern)).toBe(true)
    expect(orientedEdges(pattern)).toHaveLength(4)
    expect(U_CORNERS.filter((i) => !yellowUp(pattern, i))).toHaveLength(2)
    const upsideDown = pattern.applyAlg('z2')
    expect(upsideDown.patternData.CORNERS.orientation[4]).not.toBe(0)
  })

  it('cantos amarelos: o canto da frente à esquerda já está no lugar', () => {
    const pattern = caseState('yellowCorners', 'cycle')
    expect(placed(pattern, 'CORNERS', ULF)).toBe(true)
    expect(cornersPlaced(pattern, U_CORNERS)).toBe(1)
    expect(U_CORNERS.every((i) => yellowUp(pattern, i))).toBe(true)
  })

  it('meios amarelos: o meio de trás já está no lugar', () => {
    const pattern = caseState('yellowEdges', 'cycle')
    expect(placed(pattern, 'EDGES', UB)).toBe(true)
    expect(edgesPlaced(pattern, U_EDGES)).toBe(1)
    expect(cornersPlaced(pattern, U_CORNERS)).toBe(4)
  })
})

describe('as regras do texto funcionam em qualquer cubo', () => {
  it('cruz amarela: ponto, L e linha sempre chegam na cruz', () => {
    const rand = random(1)
    for (let n = 0; n < 200; n++) expect(f2lSolved(solveYellowCross(randomLastLayer(rand)))).toBe(true)
  })

  it("face amarela: R U R' U' de cabeça para baixo, girando só o D, resolve sem estragar o resto", () => {
    const rand = random(2)
    for (let n = 0; n < 200; n++) {
      const pattern = orientCorners(solveYellowCross(randomLastLayer(rand)))
      expect(f2lSolved(pattern)).toBe(true)
      expect(U_CORNERS.every((i) => yellowUp(pattern, i))).toBe(true)
    }
  })

  it('cantos e depois meios amarelos: as regras de posição sempre terminam o cubo', () => {
    const rand = random(3)
    const AUF = ['U4', 'U', 'U2', "U'"]
    const EDGE_TO_BACK = { 0: ['y2', 'y2'], 1: ["y'", 'y'], 2: ['', ''], 3: ['y', "y'"] }
    const CORNER_TO_FRONT_LEFT = { 0: ['y', "y'"], 1: ['y2', 'y2'], 2: ["y'", 'y'], 3: ['', ''] }
    const withRotation = ([before, after], alg) => `${before} ${alg} ${after}`.trim()

    for (let n = 0; n < 300; n++) {
      let pattern = orientCorners(solveYellowCross(randomLastLayer(rand)))

      for (let guard = 0; ; guard++) {
        expect(guard).toBeLessThan(6)
        const counts = AUF.map((auf) => cornersPlaced(pattern.applyAlg(auf), U_CORNERS))
        const all = counts.indexOf(4)
        if (all >= 0) {
          pattern = pattern.applyAlg(AUF[all])
          break
        }
        const one = counts.indexOf(1)
        if (one < 0) {
          pattern = pattern.applyAlg(BEGINNER_ALGS.A_PERM)
          continue
        }
        pattern = pattern.applyAlg(AUF[one])
        const solvedCorner = U_CORNERS.find((i) => placed(pattern, 'CORNERS', i))
        pattern = pattern.applyAlg(withRotation(CORNER_TO_FRONT_LEFT[solvedCorner], BEGINNER_ALGS.A_PERM))
      }
      expect(cornersPlaced(pattern, U_CORNERS)).toBe(4)

      for (let guard = 0; edgesPlaced(pattern, U_EDGES) < 4; guard++) {
        expect(guard).toBeLessThan(4)
        const solvedEdge = U_EDGES.find((i) => placed(pattern, 'EDGES', i))
        const alg =
          solvedEdge === undefined
            ? BEGINNER_ALGS.U_PERM
            : withRotation(EDGE_TO_BACK[solvedEdge], BEGINNER_ALGS.U_PERM)
        pattern = pattern.applyAlg(alg)
      }
      expect(isSolved(pattern)).toBe(true)
    }
  })
})
