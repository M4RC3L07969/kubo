/**
 * Leitura dos adesivos de um estado do cubo 3x3 do cubing.js (`KPattern`).
 *
 * Posições do cubing.js: meios UF UR UB UL DF DR DB DL FR FL BR BL e cantos
 * UFR URB UBL ULF DRF DFL DLB DBR. Cada peça é nomeada pelas faces onde fica
 * quando resolvida; com orientação `o`, o adesivo que aparece na face de índice
 * `j` do nome da posição é o de índice `(j + o) mod n` do nome da peça.
 *
 * As faces vêm como letras (U, D, F, B, R, L): a face U é a de cima.
 */

export const EDGE_NAMES = ['UF', 'UR', 'UB', 'UL', 'DF', 'DR', 'DB', 'DL', 'FR', 'FL', 'BR', 'BL']
export const CORNER_NAMES = ['UFR', 'URB', 'UBL', 'ULF', 'DRF', 'DFL', 'DLB', 'DBR']

/** Peça que está na posição e a face de origem do adesivo virado para `face`. */
export function stickerAt(pattern, position, face) {
  const corner = position.length === 3
  const names = corner ? CORNER_NAMES : EDGE_NAMES
  const orbit = pattern.patternData[corner ? 'CORNERS' : 'EDGES']
  const index = names.indexOf(position)
  const piece = names[orbit.pieces[index]]
  const size = position.length
  const sticker = (position.indexOf(face) + orbit.orientation[index]) % size
  return { face: piece[sticker], piece }
}

const TOP_GRID = ['UBL', 'UB', 'URB', 'UL', null, 'UR', 'ULF', 'UF', 'UFR']

/**
 * Última camada vista de cima, com a frente embaixo: a face U (9 adesivos, da
 * fileira de trás para a da frente) e as bordas dos 4 lados, cada uma da
 * esquerda para a direita (trás e frente) ou de cima para baixo (laterais).
 */
export function lastLayerView(pattern) {
  const side = (positions, face) => positions.map((position) => stickerAt(pattern, position, face).face)
  return {
    top: TOP_GRID.map((position) => (position ? stickerAt(pattern, position, 'U').face : 'U')),
    back: side(['UBL', 'UB', 'URB'], 'B'),
    right: side(['URB', 'UR', 'UFR'], 'R'),
    front: side(['ULF', 'UF', 'UFR'], 'F'),
    left: side(['UBL', 'UL', 'ULF'], 'L'),
  }
}

const FACE_GRIDS = {
  U: TOP_GRID,
  F: ['ULF', 'UF', 'UFR', 'FL', null, 'FR', 'DFL', 'DF', 'DRF'],
  R: ['UFR', 'UR', 'URB', 'FR', null, 'BR', 'DRF', 'DR', 'DBR'],
}

/**
 * Faces U, F e R (como no desenho de canto do cubo), cada adesivo com a face de
 * origem e se a peça é da última camada (`lastLayer`), para poder apagá-la.
 */
export function cornerView(pattern) {
  const view = {}
  for (const [face, grid] of Object.entries(FACE_GRIDS)) {
    view[face] = grid.map((position) => {
      if (!position) return { face, lastLayer: face === 'U' }
      const { face: color, piece } = stickerAt(pattern, position, face)
      return { face: color, lastLayer: piece.includes('U') }
    })
  }
  return view
}

const EDGE_CELLS = [
  [1, 2],
  [2, 1],
  [1, 0],
  [0, 1],
]
const CORNER_CELLS = [
  [2, 2],
  [2, 0],
  [0, 0],
  [0, 2],
]

function cycles(pieces, cells) {
  const result = []
  const seen = new Set()
  for (let start = 0; start < 4; start++) {
    if (seen.has(start) || pieces[start] === start) continue
    const cycle = []
    for (let position = start; !seen.has(position); position = pieces[position]) {
      seen.add(position)
      cycle.push(position)
    }
    if (cycle.length === 2) {
      result.push({ from: cells[cycle[0]], to: cells[cycle[1]], both: true })
    } else {
      for (const position of cycle) result.push({ from: cells[position], to: cells[pieces[position]], both: false })
    }
  }
  return result
}

/**
 * Setas da PLL: de onde cada peça da última camada está para onde ela vai, em
 * coordenadas da grade de cima ([coluna, linha], 0–2). Trocas de duas peças
 * viram uma seta com duas pontas. `which` escolhe meios, cantos ou ambos.
 */
export function lastLayerArrows(pattern, which = 'all') {
  const edges = pattern.patternData.EDGES.pieces.slice(0, 4)
  const corners = pattern.patternData.CORNERS.pieces.slice(0, 4)
  return [
    ...(which === 'edges' ? [] : cycles(corners, CORNER_CELLS)),
    ...(which === 'corners' ? [] : cycles(edges, EDGE_CELLS)),
  ]
}
