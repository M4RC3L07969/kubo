/**
 * Banco de algoritmos do CFOP: F2L, OLL e PLL (completos e em 2 etapas).
 *
 * Cada caso tem um nome curto (sem `name`, o nome vem do dicionário:
 * `learn.algs.<conjunto>.cases.<id>`) e uma lista de algoritmos; o primeiro é
 * o principal e os outros são alternativas. A numeração de F2L e OLL segue a wiki
 * do speedsolving.com (na F2L, o 37 é o par já resolvido e não aparece). Os
 * testes conferem, no cubo virtual, que cada algoritmo resolve o caso com o
 * nome dele, que cada conjunto cobre todos os casos e que nenhum se repete.
 *
 * Todos começam com o amarelo em cima e o verde na frente; os casos de F2L são
 * para o slot da frente à direita.
 */

/**
 * `kind` diz como o caso é desenhado: `f2l` (canto do cubo), `oll` (só o
 * amarelo), `oll-edges` (só os meios amarelos), `pll` (cores e setas) ou
 * `pll-corners` (setas só dos cantos).
 */
export const ALG_SETS = [
  {
    id: 'f2l',
    kind: 'f2l',
    groups: [
      {
        id: 'basic',
        cases: [
          { id: '1', name: 'F2L 1', algs: ["U R U' R'"] },
          { id: '2', name: 'F2L 2', algs: ["U' F' U F", "y' U' R' U R"] },
          { id: '3', name: 'F2L 3', algs: ["F' U' F"] },
          { id: '4', name: 'F2L 4', algs: ["R U R'"] },
        ],
      },
      {
        id: 'repositionEdge',
        cases: [
          { id: '5', name: 'F2L 5', algs: ["U' R U R' U2 R U' R'"] },
          { id: '6', name: 'F2L 6', algs: ["U F' U' F U2 F' U F", "d R' U' R U2 R' U R"] },
          { id: '7', name: 'F2L 7', algs: ["U' R U2 R' U2 R U' R'"] },
          { id: '8', name: 'F2L 8', algs: ["U F' U2 F U2 F' U F", "d R' U2 R U2 R' U R"] },
        ],
      },
      {
        id: 'flipCorner',
        cases: [
          { id: '9', name: 'F2L 9', algs: ["U' R U' R' U F' U' F", "U' R U' R' d R' U' R"] },
          { id: '10', name: 'F2L 10', algs: ["U' R U R' U R U R'"] },
          { id: '11', name: 'F2L 11', algs: ["U' R U2 R' U F' U' F", "U' R U2 R' d R' U' R"] },
          { id: '12', name: 'F2L 12', algs: ["R U' R' U R U' R' U2 R U' R'"] },
          { id: '13', name: 'F2L 13', algs: ["U F' U F U' F' U' F", "d R' U R U' R' U' R"] },
          { id: '14', name: 'F2L 14', algs: ["U' R U' R' U R U R'"] },
        ],
      },
      {
        id: 'splitPair',
        cases: [
          { id: '15', name: 'F2L 15', algs: ["R' D' R U' R' D R U R U' R'"] },
          { id: '16', name: 'F2L 16', algs: ["R U' R' U2 F' U' F", "R U' R' U d R' U' R"] },
          { id: '17', name: 'F2L 17', algs: ["R U2 R' U' R U R'"] },
          { id: '18', name: 'F2L 18', algs: ["F' U2 F U F' U' F", "y' R' U2 R U R' U' R"] },
        ],
      },
      {
        id: 'pairOnSide',
        cases: [
          { id: '19', name: 'F2L 19', algs: ["U R U2 R' U R U' R'"] },
          { id: '20', name: 'F2L 20', algs: ["U' F' U2 F U' F' U F", "y' U' R' U2 R U' R' U R"] },
          { id: '21', name: 'F2L 21', algs: ["U2 R U R' U R U' R'", "R U' R' U2 R U R'"] },
          { id: '22', name: 'F2L 22', algs: ["U2 F' U' F U' F' U F", "F' U F U2 F' U' F"] },
        ],
      },
      {
        id: 'weird',
        cases: [
          { id: '23', name: 'F2L 23', algs: ["U R U' R' U' R U' R' U R U' R'", "U2 R2 U2 R' U' R U' R2"] },
          { id: '24', name: 'F2L 24', algs: ["U F' U F U F' U F U' F' U F", "R U R' d R' U R U' R' U R"] },
        ],
      },
      {
        id: 'cornerInSlot',
        cases: [
          { id: '25', name: 'F2L 25', algs: ["U' R' F R F' R U R'"] },
          { id: '26', name: 'F2L 26', algs: ["U R U' R' F R' F' R", "y' R U R U R U' R' U' R'"] },
          { id: '27', name: 'F2L 27', algs: ["R U' R' U R U' R'"] },
          { id: '28', name: 'F2L 28', algs: ["R U R' U' F R' F' R"] },
          { id: '29', name: 'F2L 29', algs: ["F' U' F U F' U' F", "y' R' U' R U R' U' R"] },
          { id: '30', name: 'F2L 30', algs: ["R U R' U' R U R'"] },
        ],
      },
      {
        id: 'edgeInSlot',
        cases: [
          { id: '31', name: 'F2L 31', algs: ["R U' R' U F' U F", "R U' R' d R' U R"] },
          { id: '32', name: 'F2L 32', algs: ["R U R' U' R U R' U' R U R'"] },
          { id: '33', name: 'F2L 33', algs: ["U' R U' R' U2 R U' R'"] },
          { id: '34', name: 'F2L 34', algs: ["U F' U F U2 F' U F"] },
          { id: '35', name: 'F2L 35', algs: ["U' R U R' U F' U' F"] },
          { id: '36', name: 'F2L 36', algs: ["U F' U' F U' R U R'"] },
        ],
      },
      {
        id: 'bothInSlot',
        cases: [
          { id: '38', name: 'F2L 38', algs: ["R' F R F' R U' R' U R U' R' U2 R U' R'"] },
          { id: '39', name: 'F2L 39', algs: ["R U' R' U' R U R' U2 R U' R'"] },
          { id: '40', name: 'F2L 40', algs: ["R U' R' U R U2 R' U R U' R'"] },
          { id: '41', name: 'F2L 41', algs: ["r U' r' U2 r U r' R U R'"] },
          { id: '42', name: 'F2L 42', algs: ["R U' R' r U' r' U2 r U r'"] },
        ],
      },
    ],
  },
  {
    id: 'oll2',
    groups: [
      {
        id: 'edges',
        kind: 'oll-edges',
        cases: [
          { id: 'line', algs: ["F R U R' U' F'"] },
          { id: 'l', algs: ["F U R U' R' F'", "f R U R' U' f'"] },
          { id: 'dot', algs: ["F R U R' U' F' f R U R' U' f'"] },
        ],
      },
      {
        id: 'corners',
        cases: [
          { id: 'sune', name: 'Sune', algs: ["R U R' U R U2 R'"] },
          { id: 'antisune', name: 'Anti-Sune', algs: ["R U2 R' U' R U' R'"] },
          { id: 'h', name: 'H', algs: ["R U2 R' U' R U R' U' R U' R'", "R U R' U R U' R' U R U2 R'"] },
          { id: 'pi', name: 'Pi', algs: ["R U2 R2 U' R2 U' R2 U2 R"] },
          { id: 'headlights', name: 'U', algs: ["R2 D' R U2 R' D R U2 R"] },
          { id: 't', name: 'T', algs: ["r U R' U' r' F R F'"] },
          { id: 'bowtie', name: 'L', algs: ["F' r U R' U' r' F R"] },
        ],
      },
    ],
  },
  {
    id: 'pll2',
    groups: [
      {
        id: 'corners',
        kind: 'pll-corners',
        cases: [
          { id: 'headlights', algs: ["R U R' U' R' F R2 U' R' U' R U R' F'"] },
          { id: 'diagonal', algs: ["F R U' R' U' R U R' F' R U R' U' R' F R F'"] },
        ],
      },
      {
        id: 'edges',
        cases: [
          { id: 'Ua', name: 'Ua', algs: ["M2 U M U2 M' U M2", "R U' R U R U R U' R' U' R2"] },
          { id: 'Ub', name: 'Ub', algs: ["M2 U' M U2 M' U' M2", "R2 U R U R' U' R' U' R' U R'"] },
          { id: 'H', name: 'H', algs: ['M2 U M2 U2 M2 U M2'] },
          { id: 'Z', name: 'Z', algs: ["M' U M2 U M2 U M' U2 M2 U'"] },
        ],
      },
    ],
  },
  {
    id: 'oll',
    kind: 'oll',
    groups: [
      {
        id: 'cross',
        cases: [
          { id: '21', name: 'OLL 21', algs: ["R U2 R' U' R U R' U' R U' R'", "R U R' U R U' R' U R U2 R'"] },
          { id: '22', name: 'OLL 22', algs: ["R U2 R2 U' R2 U' R2 U2 R"] },
          { id: '23', name: 'OLL 23', algs: ["R2 D' R U2 R' D R U2 R"] },
          { id: '24', name: 'OLL 24', algs: ["r U R' U' r' F R F'"] },
          { id: '25', name: 'OLL 25', algs: ["F' r U R' U' r' F R"] },
          { id: '26', name: 'OLL 26', algs: ["R U2 R' U' R U' R'"] },
          { id: '27', name: 'OLL 27', algs: ["R U R' U R U2 R'"] },
        ],
      },
      {
        id: 'dot',
        cases: [
          { id: '1', name: 'OLL 1', algs: ["R U2 R2 F R F' U2 R' F R F'"] },
          { id: '2', name: 'OLL 2', algs: ["F R U R' U' F' f R U R' U' f'", "r U r' U2 r U2 R' U2 R U' r'"] },
          { id: '3', name: 'OLL 3', algs: ["f R U R' U' f' U' F R U R' U' F'", "r' R2 U R' U r U2 r' U M'"] },
          { id: '4', name: 'OLL 4', algs: ["f R U R' U' f' U F R U R' U' F'", "M U' r U2 r' U' R U' R' M'"] },
          { id: '17', name: 'OLL 17', algs: ["R U R' U R' F R F' U2 R' F R F'", "F R' F' R2 r' U R U' R' U' M'"] },
          { id: '18', name: 'OLL 18', algs: ["r U R' U R U2 r2 U' R U' R' U2 r", "R U2 R2 F R F' U2 M' U R U' r'"] },
          { id: '19', name: 'OLL 19', algs: ["r' R U R U R' U' M' R' F R F'"] },
          { id: '20', name: 'OLL 20', algs: ["r U R' U' M2 U R U' R' U' M'"] },
        ],
      },
      {
        id: 'line',
        cases: [
          { id: '51', name: 'OLL 51', algs: ["F U R U' R' U R U' R' F'"] },
          { id: '52', name: 'OLL 52', algs: ["R U R' U R U' B U' B' R'", "R' U' R U' R' U F' U F R"] },
          { id: '55', name: 'OLL 55', algs: ["R' F R U R U' R2 F' R2 U' R' U R U R'", "R U2 R2 U' R U' R' U2 F R F'"] },
          { id: '56', name: 'OLL 56', algs: ["r' U' r U' R' U R U' R' U R r' U r", "r U r' U R U' R' U R U' R' r U' r'"] },
        ],
      },
      {
        id: 't',
        cases: [
          { id: '33', name: 'OLL 33', algs: ["R U R' U' R' F R F'"] },
          { id: '45', name: 'OLL 45', algs: ["F R U R' U' F'"] },
        ],
      },
      {
        id: 'p',
        cases: [
          { id: '31', name: 'OLL 31', algs: ["R' U' F U R U' R' F' R"] },
          { id: '32', name: 'OLL 32', algs: ["L U F' U' L' U L F L'", "S R U R' U' R' F R f'"] },
          { id: '43', name: 'OLL 43', algs: ["F' U' L' U L F", "R' U' F' U F R"] },
          { id: '44', name: 'OLL 44', algs: ["F U R U' R' F'"] },
        ],
      },
      {
        id: 'c',
        cases: [
          { id: '34', name: 'OLL 34', algs: ["R U R2 U' R' F R U R U' F'"] },
          { id: '46', name: 'OLL 46', algs: ["R' U' R' F R F' U R"] },
        ],
      },
      {
        id: 'square',
        cases: [
          { id: '5', name: 'OLL 5', algs: ["r' U2 R U R' U r"] },
          { id: '6', name: 'OLL 6', algs: ["r U2 R' U' R U' r'"] },
        ],
      },
      {
        id: 'smallLightning',
        cases: [
          { id: '7', name: 'OLL 7', algs: ["r U R' U R U2 r'"] },
          { id: '8', name: 'OLL 8', algs: ["r' U' R U' R' U2 r", "l' U' L U' L' U2 l"] },
          { id: '11', name: 'OLL 11', algs: ["r U R' U R' F R F' R U2 r'"] },
          { id: '12', name: 'OLL 12', algs: ["M' R' U' R U' R' U2 R U' R r'"] },
        ],
      },
      {
        id: 'bigLightning',
        cases: [
          { id: '39', name: 'OLL 39', algs: ["L F' L' U' L U F U' L'"] },
          { id: '40', name: 'OLL 40', algs: ["R' F R U R' U' F' U R"] },
        ],
      },
      {
        id: 'fish',
        cases: [
          { id: '9', name: 'OLL 9', algs: ["R U R' U' R' F R2 U R' U' F'"] },
          { id: '10', name: 'OLL 10', algs: ["R U R' U R' F R F' R U2 R'"] },
          { id: '35', name: 'OLL 35', algs: ["R U2 R2 F R F' R U2 R'"] },
          { id: '37', name: 'OLL 37', algs: ["F R' F' R U R U' R'"] },
        ],
      },
      {
        id: 'knight',
        cases: [
          { id: '13', name: 'OLL 13', algs: ["F U R U2 R' U' R U R' F'", "r U' r' U' r U r' F' U F"] },
          { id: '14', name: 'OLL 14', algs: ["R' F R U R' F' R F U' F'"] },
          { id: '15', name: 'OLL 15', algs: ["r' U' r R' U' R U r' U r"] },
          { id: '16', name: 'OLL 16', algs: ["r U r' R U R' U' r U' r'"] },
        ],
      },
      {
        id: 'w',
        cases: [
          { id: '36', name: 'OLL 36', algs: ["L' U' L U' L' U L U L F' L' F"] },
          { id: '38', name: 'OLL 38', algs: ["R U R' U R U' R' U' R' F R F'"] },
        ],
      },
      {
        id: 'l',
        cases: [
          { id: '47', name: 'OLL 47', algs: ["R' U' R' F R F' R' F R F' U R", "F' L' U' L U L' U' L U F"] },
          { id: '48', name: 'OLL 48', algs: ["F R U R' U' R U R' U' F'"] },
          { id: '49', name: 'OLL 49', algs: ["r U' r2 U r2 U r2 U' r"] },
          { id: '50', name: 'OLL 50', algs: ["r' U r2 U' r2 U' r2 U r'", "R' F R2 B' R2 F' R2 B R'"] },
          { id: '53', name: 'OLL 53', algs: ["r' U' R U' R' U R U' R' U2 r"] },
          { id: '54', name: 'OLL 54', algs: ["r U R' U R U' R' U R U2 r'"] },
        ],
      },
      {
        id: 'awkward',
        cases: [
          { id: '29', name: 'OLL 29', algs: ["R U R' U' R U' R' F' U' F R U R'"] },
          { id: '30', name: 'OLL 30', algs: ["F R' F R2 U' R' U' R U R' F2", "F U R U2 R' U' R U2 R' U' F'"] },
          { id: '41', name: 'OLL 41', algs: ["R U R' U R U2 R' F R U R' U' F'"] },
          { id: '42', name: 'OLL 42', algs: ["R' U' R U' R' U2 R F R U R' U' F'"] },
        ],
      },
      {
        id: 'cornersOriented',
        cases: [
          { id: '28', name: 'OLL 28', algs: ["r U R' U' r' R U R U' R'"] },
          { id: '57', name: 'OLL 57', algs: ["R U R' U' M' U R U' r'"] },
        ],
      },
    ],
  },
  {
    id: 'pll',
    kind: 'pll',
    groups: [
      {
        id: 'edges',
        cases: [
          { id: 'Ua', name: 'Ua', algs: ["M2 U M U2 M' U M2", "R U' R U R U R U' R' U' R2"] },
          { id: 'Ub', name: 'Ub', algs: ["M2 U' M U2 M' U' M2", "R2 U R U R' U' R' U' R' U R'"] },
          { id: 'H', name: 'H', algs: ["M2 U M2 U2 M2 U M2"] },
          { id: 'Z', name: 'Z', algs: ["M' U M2 U M2 U M' U2 M2 U'", "M2 U M2 U M' U2 M2 U2 M' U2"] },
        ],
      },
      {
        id: 'corners',
        cases: [
          { id: 'Aa', name: 'Aa', algs: ["x L2 D2 L' U' L D2 L' U L' x'", "x R' U R' D2 R U' R' D2 R2 x'"] },
          { id: 'Ab', name: 'Ab', algs: ["x R2 D2 R U R' D2 R U' R x'", "x L U' L D2 L' U L D2 L2 x'"] },
          { id: 'E', name: 'E', algs: ["x' L' U L D' L' U' L D L' U' L D' L' U L D x"] },
        ],
      },
      {
        id: 'adjacent',
        cases: [
          { id: 'T', name: 'T', algs: ["R U R' U' R' F R2 U' R' U' R U R' F'"] },
          { id: 'F', name: 'F', algs: ["R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R"] },
          { id: 'Ja', name: 'Ja', algs: ["x R2 F R F' R U2 r' U r U2 x'", "L' U' L F L' U' L U L F' L2 U L"] },
          { id: 'Jb', name: 'Jb', algs: ["R U R' F' R U R' U' R' F R2 U' R'"] },
          { id: 'Ra', name: 'Ra', algs: ["R U' R' U' R U R D R' U' R D' R' U2 R'"] },
          { id: 'Rb', name: 'Rb', algs: ["R2 F R U R U' R' F' R U2 R' U2 R"] },
        ],
      },
      {
        id: 'g',
        cases: [
          { id: 'Ga', name: 'Ga', algs: ["R2 U R' U R' U' R U' R2 U' D R' U R D'"] },
          { id: 'Gb', name: 'Gb', algs: ["R' U' R U D' R2 U R' U R U' R U' R2 D"] },
          { id: 'Gc', name: 'Gc', algs: ["R2 U' R U' R U R' U R2 U D' R U' R' D"] },
          { id: 'Gd', name: 'Gd', algs: ["R U R' U' D R2 U' R U' R' U R' U R2 D'"] },
        ],
      },
      {
        id: 'diagonal',
        cases: [
          { id: 'V', name: 'V', algs: ["R' U R' U' y R' F' R2 U' R' U R' F R F", "R' U R' U' R D' R' D R' U D' R2 U' R2 D R2"] },
          { id: 'Y', name: 'Y', algs: ["F R U' R' U' R U R' F' R U R' U' R' F R F'"] },
          { id: 'Na', name: 'Na', algs: ["R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'"] },
          { id: 'Nb', name: 'Nb', algs: ["R' U R U' R' F' U' F R U R' F R' F' R U' R"] },
        ],
      },
    ],
  },
]

/** Conjunto pelo `id`. */
export function findAlgSet(id) {
  return ALG_SETS.find((set) => set.id === id)
}

/** Como desenhar o caso: o `kind` do grupo, senão o do conjunto, senão pelo nome do conjunto. */
export function caseKind(set, group) {
  return group.kind ?? set.kind ?? (set.id === 'pll2' ? 'pll' : 'oll')
}

/** Todos os casos do conjunto, na ordem. */
export function setCases(set) {
  return set.groups.flatMap((group) => group.cases)
}

function invertMove(move) {
  if (/2'?$/.test(move)) return move.replace(/'$/, '')
  if (move.endsWith('3')) return move.slice(0, -1)
  return move.endsWith("'") ? move.slice(0, -1) : `${move}'`
}

/** Inverte uma sequência de movimentos (aceita R2', R3, r, M, x, y…). */
export function invertAlg(alg) {
  return alg.trim().split(/\s+/).reverse().map(invertMove).join(' ')
}

const ROTATIONS = ['', 'x', 'x2', "x'", 'z', "z'"].flatMap((first) =>
  ['', 'y', 'y2', "y'"].map((second) => `${first} ${second}`.trim()),
)

/**
 * Estado de partida do caso: o inverso do algoritmo. Se o algoritmo termina
 * com o cubo girado (tem um `y` no meio, por exemplo), o giro é desfeito antes,
 * para o caso aparecer com o amarelo em cima e o verde na frente.
 *
 * @param kpuzzle `cube3x3x3.kpuzzle()` do cubing.js
 * @returns {{ setup: string, pattern: import('cubing/kpuzzle').KPattern }}
 */
export function algCase(kpuzzle, alg) {
  const solved = kpuzzle.defaultPattern()
  const centers = JSON.stringify(solved.patternData.CENTERS)
  const after = solved.applyAlg(alg)
  const rotation = ROTATIONS.find((item) => JSON.stringify(after.applyAlg(item).patternData.CENTERS) === centers) ?? ''
  const setup = invertAlg(`${alg} ${rotation}`)
  return { setup, pattern: solved.applyAlg(setup) }
}
