/**
 * Método iniciante (camadas), com a cruz branca embaixo e o amarelo em cima.
 *
 * Cada passo tem casos de exemplo: o cubo começa no caso (`setup`) e o
 * algoritmo (`alg`) resolve aquela parte. Todo `setup` é o inverso do `alg`,
 * precedido de `z2` (virar o cubo para o branco ficar embaixo e o verde
 * continuar na frente); os testes conferem que cada caso mostra a situação
 * descrita e que as regras do texto funcionam em qualquer cubo.
 *
 * Passos com `upsideDown` são feitos com o cubo de cabeça para baixo (amarelo
 * embaixo, verde ainda na frente): o caso aparece sem o `z2`.
 *
 * Os cantos amarelos vêm antes dos meios. Para o algoritmo de 3 cantos sempre
 * bastar, a regra procura a posição do U com exatamente um canto certo; depois,
 * com os cantos prontos, os meios se resolvem sem girar o U.
 */

const YELLOW_CROSS = "F R U R' U' F'"
const SEXY = "R U R' U'"
const A_PERM = "R' F R' B2 R F' R' B2 R2"
const U_PERM = "R U' R U R U R U' R' U' R2"

function repeat(alg, times) {
  return Array(times).fill(alg).join(' ')
}

export const BEGINNER_ALGS = { YELLOW_CROSS, SEXY, A_PERM, U_PERM }

/**
 * Passos do método, na ordem. `cases[].id` vira o texto do caso no dicionário
 * (`learn.beginner.<passo>.cases.<id>`).
 */
export const BEGINNER_STEPS = [
  {
    id: 'cross',
    cases: [
      { id: 'top', alg: 'F2' },
      { id: 'side', alg: "U' R' F R" },
    ],
  },
  {
    id: 'corners',
    cases: [
      { id: 'once', alg: SEXY },
      { id: 'three', alg: repeat(SEXY, 3) },
      { id: 'five', alg: repeat(SEXY, 5) },
    ],
  },
  {
    id: 'middle',
    cases: [
      { id: 'right', alg: "F' R U R' U' R' F R" },
      { id: 'left', alg: "F L' U' L U L F' L'" },
    ],
  },
  {
    id: 'yellowCross',
    cases: [
      { id: 'line', alg: YELLOW_CROSS },
      { id: 'l', alg: repeat(YELLOW_CROSS, 2) },
      { id: 'dot', alg: `${YELLOW_CROSS} U2 ${repeat(YELLOW_CROSS, 2)}` },
    ],
  },
  {
    id: 'yellowFace',
    upsideDown: true,
    cases: [{ id: 'twoCorners', alg: `${repeat(SEXY, 2)} D ${repeat(SEXY, 4)} D'` }],
  },
  {
    id: 'yellowCorners',
    cases: [{ id: 'cycle', alg: A_PERM }],
  },
  {
    id: 'yellowEdges',
    cases: [{ id: 'cycle', alg: U_PERM }],
  },
]

/** Inverte uma sequência simples de movimentos (sem parênteses). */
export function invertAlg(alg) {
  return alg
    .trim()
    .split(/\s+/)
    .reverse()
    .map((move) => {
      if (move.endsWith('2')) return move
      return move.endsWith("'") ? move.slice(0, -1) : `${move}'`
    })
    .join(' ')
}

/**
 * Estado de partida do caso: o inverso do algoritmo, com o branco embaixo
 * (`z2`) ou, nos passos `upsideDown`, com o cubo de cabeça para baixo.
 */
export function caseSetup(alg, { upsideDown = false } = {}) {
  const setup = invertAlg(alg)
  return upsideDown ? setup : `z2 ${setup}`
}
