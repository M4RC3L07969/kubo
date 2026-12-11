import { cube3x3x3 } from 'cubing/puzzles'
import { beforeAll, describe, expect, it } from 'vitest'

import { cornerView, lastLayerArrows, lastLayerView, stickerAt } from './cube-facelets'

let solved

beforeAll(async () => {
  solved = (await cube3x3x3.kpuzzle()).defaultPattern()
})

describe('stickerAt', () => {
  it('confere com o cubo de verdade depois de R, F, U e S', () => {
    expect(['D', 'F', 'R'].map((face) => stickerAt(solved.applyAlg('R'), 'DRF', face).face)).toEqual(['B', 'D', 'R'])
    expect(['D', 'F', 'L'].map((face) => stickerAt(solved.applyAlg('F'), 'DFL', face).face)).toEqual(['R', 'F', 'D'])
    const r = solved.applyAlg('R')
    expect(['UFR', 'UR', 'URB'].map((p) => stickerAt(r, p, 'U').face)).toEqual(['F', 'F', 'F'])
    expect(stickerAt(r, 'UFR', 'F').face).toBe('D')
    expect(stickerAt(r, 'URB', 'B').face).toBe('U')
    expect(stickerAt(r, 'DR', 'D').face).toBe('B')

    const f = solved.applyAlg('F')
    expect(['ULF', 'UF', 'UFR'].map((p) => stickerAt(f, p, 'U').face)).toEqual(['L', 'L', 'L'])
    expect(stickerAt(f, 'FR', 'R').face).toBe('U')
    expect(stickerAt(f, 'ULF', 'L').face).toBe('D')

    const u = solved.applyAlg('U')
    expect(['ULF', 'UF', 'UFR'].map((p) => stickerAt(u, p, 'F').face)).toEqual(['R', 'R', 'R'])

    const s = solved.applyAlg('S')
    expect(stickerAt(s, 'UR', 'R')).toEqual({ face: 'U', piece: 'UL' })
  })
})

describe('lastLayerView', () => {
  it('cubo resolvido: tudo da cor da própria face', () => {
    expect(lastLayerView(solved)).toEqual({
      top: Array(9).fill('U'),
      back: ['B', 'B', 'B'],
      right: ['R', 'R', 'R'],
      front: ['F', 'F', 'F'],
      left: ['L', 'L', 'L'],
    })
  })

  it('depois de U: cada lado mostra a cor do lado da direita', () => {
    const view = lastLayerView(solved.applyAlg('U'))
    expect(view.front).toEqual(['R', 'R', 'R'])
    expect(view.left).toEqual(['F', 'F', 'F'])
  })
})

describe('cornerView', () => {
  it('marca as peças da última camada e mostra o resto colorido', () => {
    const view = cornerView(solved.applyAlg("R U R'"))
    expect(view.F.slice(6).map((s) => s.lastLayer)).toEqual([false, false, true])
    expect(view.F[8].face).toBe('F')
    expect(view.R[6].face).toBe('U')
    expect(view.U[6]).toEqual({ face: 'F', lastLayer: false })
    expect(view.U[8].lastLayer).toBe(true)
    expect(view.R[3].lastLayer).toBe(true)
  })
})

describe('lastLayerArrows', () => {
  it('T: uma troca de cantos à direita e uma de meios entre direita e esquerda', () => {
    const t = solved.applyAlg("R U R' U' R' F R2 U' R' U' R U R' F'")
    const arrows = lastLayerArrows(t)
    expect(arrows).toHaveLength(2)
    expect(arrows.every((arrow) => arrow.both)).toBe(true)
    expect(arrows).toContainEqual({ from: [2, 2], to: [2, 0], both: true })
    expect(arrows).toContainEqual({ from: [2, 1], to: [0, 1], both: true })
    expect(lastLayerArrows(t, 'corners')).toHaveLength(1)
  })

  it('Ua: três meios em ciclo, três setas de uma ponta', () => {
    const arrows = lastLayerArrows(solved.applyAlg("R U' R U R U R U' R' U' R2"))
    expect(arrows).toHaveLength(3)
    expect(arrows.every((arrow) => !arrow.both)).toBe(true)
  })
})
