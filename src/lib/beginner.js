/**
 * Método iniciante (camadas), com a cruz branca embaixo e o amarelo em cima.
 *
 * Cada passo tem casos de exemplo: o cubo começa no caso (`setup`) e o
 * algoritmo (`alg`) resolve aquela parte. Todo `setup` é o inverso do `alg`,
 * precedido de `z2` (virar o cubo para o branco ficar embaixo e o verde
 * continuar na frente); os testes conferem que cada caso mostra a situação
 * descrita e que as regras do texto funcionam em qualquer cubo.
 *
 * Os cantos amarelos vêm antes dos meios. Para o algoritmo de 3 cantos sempre
 * bastar, a regra procura a posição do U com exatamente um canto certo; depois,
 * com os cantos prontos, os meios se resolvem sem girar o U.
 */

const YELLOW_CROSS = "F R U R' U' F'"
const SEXY = "R U R' U'"
const TWIST = "R' D' R D"
const A_PERM = "R' F R' B2 R F' R' B2 R2"
const U_PERM = "R U' R U R U R U' R' U' R2"

function repeat(alg, times) {
  return Array(times).fill(alg).join(' ')
}

export const BEGINNER_ALGS = { YELLOW_CROSS, SEXY, TWIST, A_PERM, U_PERM }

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
    cases: [{ id: 'twoCorners', alg: `${repeat(TWIST, 2)} U ${repeat(TWIST, 4)} U'` }],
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

/** Estado de partida do caso: branco embaixo (`z2`) e o inverso do algoritmo. */
export function caseSetup(alg) {
  return `z2 ${invertAlg(alg)}`
}
