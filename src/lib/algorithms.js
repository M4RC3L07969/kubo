/**
 * Banco de algoritmos do CFOP: F2L, OLL e PLL (completos e em 2 etapas).
 *
 * Cada caso tem um nome curto (sem `name`, o nome vem do dicionário:
 * `learn.algs.<conjunto>.cases.<id>`) e uma lista de algoritmos; o primeiro é
 * o principal e os outros são alternativas. Na F2L, nas OLL, PLL (completas e
 * em 2 etapas) e no COLL, o principal é o do J Perm (jperm.net e o documento
 * "Best F2L Algorithms") quando ele tem o caso; as outras opções dele vêm logo
 * depois. As demais alternativas e a numeração da F2L (1 a 41) vêm do
 * SpeedCubeDB. Os testes conferem, no cubo
 * virtual, que cada algoritmo resolve o caso com o nome dele, que cada conjunto
 * cobre todos os casos e que nenhum se repete.
 *
 * Todos começam com o amarelo em cima e o verde na frente; os casos de F2L são
 * para o slot da frente à direita.
 */

/**
 * `kind` diz como o caso é desenhado: `f2l` (canto do cubo), `oll` (só o
 * amarelo), `oll-edges` (só os meios amarelos), `pll` (cores e setas),
 * `pll-corners` (setas só dos cantos) ou `coll` (amarelo em cima e as cores
 * dos cantos; a posição dos meios não importa).
 */
export const ALG_SETS = [
  {
    id: 'f2l',
    kind: 'f2l',
    groups: [
      {
        id: 'free',
        cases: [
          { id: '1', name: 'F2L 1', algs: ["U R U' R'", "R' F R F'", "y' r' U' R U M'", "y U F' L F L2 U L"] },
          { id: '2', name: 'F2L 2', algs: ["y U' L' U L", "F R' F' R", "y' U' R' U R", "U' F' U F"] },
          { id: '3', name: 'F2L 3', algs: ["y L' U' L", "F' U' F", "y' R' U' R", "S U R U' R' S'"] },
          { id: '4', name: 'F2L 4', algs: ["R U R'", "y' f R f'", "y F U F'", "y2 L U L'"] },
        ],
      },
      {
        id: 'disconnected',
        cases: [
          { id: '5', name: 'F2L 5', algs: ["U' R U R' U2 R U' R'", "y U l' U L U' L' U' l", "F2 L' U' L U F2", "U' R U R' U' R U2 R'", "U' R U R' U R' F R F'"] },
          { id: '6', name: 'F2L 6', algs: ["y U L' U' L U2 L' U L", "U' r U' R' U R U r'", "y' U R' U' R U2 R' U R", "d R' U' R U2 R' U R"] },
          { id: '7', name: 'F2L 7', algs: ["U' R U2 R' U2 R U' R'", "y l U2 L2 U' L2 U' l'", "U' R U2 R' U' R U2 R'", "M' U' M U2 r U' r'", "U' R U2 R' U R' F R F'"] },
          { id: '8', name: 'F2L 8', algs: ["y U L' U2 L U2 L' U L", "r' U2 R2 U R2 U r", "d R' U2 R U R' U2 R", "y' U R' U2 R U2 R' U R"] },
          { id: '9', name: 'F2L 9', algs: ["y U L' U' L U' L' U' L", "y U2 L' U L U L' U' L", "U' R U' R' U F' U' F", "F R U R' U' F' R U' R'", "U' R U' R' d R' U' R", "d R' U' R U' R' U' R"] },
          { id: '10', name: 'F2L 10', algs: ["U' R U R' U R U R'", "U2 R U' R' U' R U R'", "d R' U R d' R U R'", "y' U R' U R U' f R f'"] },
          { id: '19', name: 'F2L 19', algs: ["U R U2 R' U R U' R'", "U R U2 R2 F R F'", "d f R2 f' U f R' f'", "R U' R' U R U' R' U R U R'"] },
          { id: '20', name: 'F2L 20', algs: ["y U' L' U2 L U' L' U L", "y' U' R' U2 R U' R' U R", "U' R U' R2 F R F' R U' R'", "U' F' U2 F U' F' U F"] },
          { id: '21', name: 'F2L 21', algs: ["U2 R U R' U R U' R'", "y F R U2 R' F'", "R U' R' U2 R U R'", "R B U2 B' R'", "y' f R' f' U2 f R f'"] },
          { id: '22', name: 'F2L 22', algs: ["y U2 L' U' L U' L' U L", "F' L' U2 L F", "r U' r' U2 r U r'", "y' U2 R' U' R U' R' U R"] },
        ],
      },
      {
        id: 'connected',
        cases: [
          { id: '11', name: 'F2L 11', algs: ["y L U2 L2 U' L2 U' L'", "y L' U L U' L' U L U2 L' U L", "U' R U2 R' U y L' U' L", "U' R U2 R' U F' U' F", "y' R U2 R2 U' R2 U' R'", "U' R U2 R' d R' U' R", "F' U L' U2 L U2 F"] },
          { id: '12', name: 'F2L 12', algs: ["R' U2 R2 U R2 U R", "R U' R' U R U' R' U2 R U' R'", "y U L' U2 L U' y' R U R'", "U F' U2 F U' R U R'", "U R U' R' U' R U R' U' R U R'"] },
          { id: '13', name: 'F2L 13', algs: ["y U L' U L U' L' U' L", "y' U R' U R U' R' U' R", "M' U' R U R' U2 R U' r'", "d R' U R U' R' U' R", "R U' R' U R' F R F' R U' R'"] },
          { id: '14', name: 'F2L 14', algs: ["U' R U' R' U R U R'", "R U2 R' U2 R U R' U2 R U' R'", "U' R2 D R' U R D' R2", "U2 R2 U R' U R U2 R2"] },
          { id: '15', name: 'F2L 15', algs: ["M U L F' L' U' M'", "y L' U L y' U2 R U R'", "y' R2 F R F' R U2 R' U R", "y2 f' L f U2 L U L'", "M U r U' r' U' M'", "R U R' U2 R U' R' U R U' R'", "R' D' R U' R' D R U R U' R'", "F' U F U2 R U R'"] },
          { id: '16', name: 'F2L 16', algs: ["y M U' R' F R U M'", "R U' R' y U2 L' U' L", "y2 L2 F' L' F L' U2 L U' L'", "y' f R' f' U2 R' U' R", "R U' R' U2 F' U' F", "R U' R' U2 y' R' U' R", "U M' U R U' r' U' R U R'", "R U' R' U d R' U' R"] },
          { id: '17', name: 'F2L 17', algs: ["R U2 R' U' R U R'", "y2 L U2 L' U' L U L'", "R U R' U' R U2 R' U2 R U R'", "y L F' L' F L' U L U' L' U L"] },
          { id: '18', name: 'F2L 18', algs: ["y L' U2 L U L' U' L", "y' R' U2 R U R' U' R", "F' U2 F U F' U' F", "R' F R F' R U' R' U R U' R'"] },
          { id: '23', name: 'F2L 23', algs: ["U R U' R' U' R U' R' U R U' R'", "U F R' F' R U R U R'", "y U L' U' L2 F' L' F L' U L", "y F' U' L' U L F L' U L", "R U R' U2 R U R' U' R U R'", "U2 R2 U2 R' U' R U' R2", "R U' R2 D' R U2 R' D R"] },
          { id: '24', name: 'F2L 24', algs: ["y U' L' U L U L' U L U' L' U L", "y U' F' L F L' U' L' U' L", "U' R U R2 F R F' R U' R'", "F U R U' R' F' R U' R'", "y' R' U' R U2 R' U' R U R' U' R", "U F' L' U L F R U R'"] },
        ],
      },
      {
        id: 'cornerInSlot',
        cases: [
          { id: '25', name: 'F2L 25', algs: ["U' R' F R F' R U R'", "R' F' R U R U' R' F", "U' F' R U R' U' R' F R", "y U' L' U L F' L F L'", "y2 U' M U L U' M' U L'", "y' U' R' U M U' R U M'", "U' F' U F U R U' R'", "l' U' l U l F' l' F"] },
          { id: '26', name: 'F2L 26', algs: ["y U L F' L' F L' U' L", "y L F L' U' L' U L F'", "y U F L' U' L U L F' L'", "U R U' R' F R' F' R", "y' U M U' R' U M' U' R", "y2 U L U' M U L' U' M'", "R S' R' U R S R'", "U R U R' U' y L' U' L", "U R U' R' U' F' U F"] },
          { id: '27', name: 'F2L 27', algs: ["R U' R' U R U' R'", "F' U' F U2 R U' R'", "y' f R' f' U f R' f'", "y' f R' f' r' U' R U M'"] },
          { id: '28', name: 'F2L 28', algs: ["y L' U L U' L' U L", "R U R' U' F R' F' R", "F' U F U' F' U F", "y' R' U R U' R' U R"] },
          { id: '29', name: 'F2L 29', algs: ["y L' U' L U L' U' L", "M' U R U' R' U R U' r'", "R' F R F' R' F R F'", "R' F R F' U R U' R'", "y' R' U' R U R' U' R"] },
          { id: '30', name: 'F2L 30', algs: ["R U R' U' R U R'", "y M' U' L' U L U' L' U l", "y L F' L' F L F' L' F", "U' R U2 R' U2 R U R'", "U' F R' F' R2 U R'", "U2 F' U F R U R'"] },
        ],
      },
      {
        id: 'edgeInSlot',
        cases: [
          { id: '31', name: 'F2L 31', algs: ["U' R' F R F' R U' R'", "R U' R' F' U2 F", "y' R' U R' F R F' R", "y' U' R' U2 R f R f'", "R U' R' U y' R' U R", "F' U F R U2 R'", "R U' R' U y L' U L"] },
          { id: '32', name: 'F2L 32', algs: ["U R U' R' U R U' R' U R U' R'", "R U R' U' R U R' U' R U R'", "R2 U R2 U R2 U2 R2", "U' F R' F' R U' R U R'"] },
          { id: '33', name: 'F2L 33', algs: ["y U' L' U' L U2 L' U' L", "y U L' U2 L U' L' U' L", "U' R U' R' U2 R U' R'", "y R' D R U' R' D' R", "R U R' U' R U' R' U R U' R'", "U' R U' R' U' R U2 R'"] },
          { id: '34', name: 'F2L 34', algs: ["U R U R' U2 R U R'", "U' R U2 R' U R U R'", "y U L' U L U2 L' U L", "U R' D' R U' R' D R"] },
          { id: '35', name: 'F2L 35', algs: ["y U' F U F' U L' U' L", "U2 R U R' F R' F' R", "U M' U R U' r' R U' R'", "y2 U2 L U L' y' U' L' U L", "y2 U2 L U M U L' U' M'", "y' U' f R f' U R' U' R", "U' R U R' U F' U' F", "U' R U R' d R' U' R", "U' R U R' U y' R' U' R"] },
          { id: '36', name: 'F2L 36', algs: ["U F' U' F U' R U R'", "y U2 L' U' L F' L F L'", "y U' M' U' L' U l L' U L", "y' U2 R' U' R y U R U' R'", "y' U2 R' U' M U' R U M'", "y2 U f' L' f U' L U L'", "U2 R' F R F' U2 R U R'", "R U R' U R U R' U' F' U' F", "R2 u R U R' U' u' R' U R'"] },
        ],
      },
      {
        id: 'bothInSlot',
        cases: [
          { id: '37', name: 'F2L 37', algs: ["R2 U2 F R2 F' U2 R' U R'", "y L2 U2 F' L2 F U2 L U' L", "y' f R' f' U R' U2 R U R' U2 R", "y2 f' L f U' L U2 L' U' L U2 L'", "R' F R F' R U' R' U R U' R' U2 R U' R'", "R U2 R' U R U2 R' U F' U' F", "R U R' U2 R U2 R' U y' R' U' R"] },
          { id: '38', name: 'F2L 38', algs: ["y L' U L U' L' U2 L U' L' U L", "R U' R' U' R U R' U2 R U' R'", "R U R' U' R U2 R' U' R U R'", "R2 U2 R' U' R U' R' U2 R'", "R U' R' U' R U R' U' R U2 R'"] },
          { id: '39', name: 'F2L 39', algs: ["R U' R' U R U2 R' U R U' R'", "y L' U L U L' U' L U2 L' U L", "R U2 R U R' U R U2 R2", "R U R' U2 R U' R' U R U R'", "R U2 R' U R U' R' U R U R'"] },
          { id: '40', name: 'F2L 40', algs: ["y L' U L F R U2 R' F'", "F' L' U2 L F R U R'", "y' R2 F' U' F U R U' R", "y2 L U' L U F U' F' L2", "r U' r' U2 r U r' R U R'", "R U' R' F R U R' U' F' R U' R'", "R U' R' U' R U' R' U y' R' U' R"] },
          { id: '41', name: 'F2L 41', algs: ["R U' R' F' L' U2 L F", "y F R U2 R' F' L' U' L", "y2 L2 F U F' U' L' U L'", "y' R' U R' U' F' U F R2", "R U' R' r U' r' U2 r U r'", "R U R' U' y M U' R' F R U M'", "R U R' U' R U' R' U2 y' R' U' R"] },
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
          { id: 'l', algs: ["f R U R' U' f'", "F U R U' R' F'"] },
          { id: 'dot', algs: ["F R U R' U' F' f R U R' U' f'"] },
        ],
      },
      {
        id: 'corners',
        cases: [
          { id: 'sune', ref: 'oll:27', name: 'Sune', algs: ["R U R' U R U2 R'", "y' R' U2 R U R' U R", "y L' U2 L U L' U L", "y2 L U L' U L U2 L'"] },
          { id: 'antisune', ref: 'oll:26', name: 'Anti-Sune', algs: ["R U2 R' U' R U' R'", "y R U2 R' U' R U' R'", "R' U' R U' R' U2 R", "y2 L' U' L U' L' U2 L", "y2 L' U R U' L U R'"] },
          { id: 'h', ref: 'oll:21', name: 'H', algs: ["R U R' U R U' R' U R U2 R'", "y R U2 R' U' R U R' U' R U' R'", "y F R U R' U' R U R' U' R U R' U' F'", "R' U' R U' R' U R U' R' U2 R"] },
          { id: 'pi', ref: 'oll:22', name: 'Pi', algs: ["R U2 R2 U' R2 U' R2 U2 R", "f R U R' U' S' R U R' U' F'", "R' U2 R2 U R2 U R2 U2 R'", "f R U R' U' f' F R U R' U' F'"] },
          { id: 'headlights', ref: 'oll:23', name: 'U', algs: ["R2 D R' U2 R D' R' U2 R'", "y2 R2 D' R U2 R' D R U2 R", "R U R' U R U2 R2 U' R U' R' U2 R", "y R U R' U' R U' R' U2 R U' R' U2 R U R'"] },
          { id: 't', ref: 'oll:24', name: 'T', algs: ["r U R' U' r' F R F'", "y2 R' F' r U R U' r' F", "y R U R D R' U' R D' R2", "y' x' R U R' D R U' R' D' x"] },
          { id: 'bowtie', ref: 'oll:25', name: 'L', algs: ["F R' F' r U R U' r'", "y F' r U R' U' r' F R", "R U2 R D R' U2 R D' R2", "x R' U R D' R' U' R D x'"] },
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
          { id: 'headlights', ref: 'pll:T', algs: ["R U R' U' R' F R2 U' R' U' R U R' F'", "R U R' U' R' F R2 U' R' U F' L' U L", "R2 u R2 u' R2 F2 u' F2 u F2"] },
          { id: 'diagonal', ref: 'pll:Y', algs: ["F R U' R' U' R U R' F' R U R' U' R' F R F'", "F R' F R2 U' R' U' R U R' F' R U R' U' F'", "R2 U' R2 U' R2 U F U F' R2 F U' F'", "F R' F' R U R U' R2 U' R U R f' U' f"] },
        ],
      },
      {
        id: 'edges',
        cases: [
          { id: 'Ua', ref: 'pll:Ua', name: 'Ua', algs: ["R U' R U R U R U' R' U' R2", "y2 M2 U M U2 M' U M2", "R U R' U R' U' R2 U' R' U R' U R", "y R2 U' S' U2 S U' R2", "y2 R U' R U R U R U' R' U' R2"] },
          { id: 'Ub', ref: 'pll:Ub', name: 'Ub', algs: ["R2 U R U R' U' R' U' R' U R'", "y2 M2 U' M U2 M' U' M2", "R' U R' U' R' U' R' U R U R2", "y2 R2 U R U R' U' R' U' R' U R'"] },
          { id: 'H', ref: 'pll:H', name: 'H', algs: ["M2 U M2 U2 M2 U M2", "M2 U' M2 U2 M2 U' M2", "R2 S2 R2 U' R2 S2 R2", "M2 U2 M2 U M2 U2 M2"] },
          { id: 'Z', ref: 'pll:Z', name: 'Z', algs: ["M' U M2 U M2 U M' U2 M2", "M2 U M2 U M' U2 M2 U2 M'", "M' U' M2 U' M2 U' M' U2 M2", "y M' U M2 U M2 U M' U2 M2", "y M2 U' M2 U' M' U2 M2 U2 M'"] },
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
          { id: '21', name: 'OLL 21', algs: ["R U2 R' U' R U R' U' R U' R'", "R U R' U R U' R' U R U2 R'", "y R U2 R' U' R U R' U' R U' R'", "y F R U R' U' R U R' U' R U R' U' F'", "R' U' R U' R' U R U' R' U2 R"] },
          { id: '22', name: 'OLL 22', algs: ["R U2 R2 U' R2 U' R2 U2 R", "f R U R' U' S' R U R' U' F'", "R' U2 R2 U R2 U R2 U2 R'", "f R U R' U' f' F R U R' U' F'"] },
          { id: '23', name: 'OLL 23', algs: ["R2 D' R U2 R' D R U2 R", "R2 D R' U2 R D' R' U2 R'", "y2 R2 D' R U2 R' D R U2 R", "R U R' U R U2 R2 U' R U' R' U2 R", "y R U R' U' R U' R' U2 R U' R' U2 R U R'"] },
          { id: '24', name: 'OLL 24', algs: ["r U R' U' r' F R F'", "y2 R' F' r U R U' r' F", "y R U R D R' U' R D' R2", "y' x' R U R' D R U' R' D' x"] },
          { id: '25', name: 'OLL 25', algs: ["F' r U R' U' r' F R", "y F' r U R' U' r' F R", "R U2 R D R' U2 R D' R2", "F R' F' r U R U' r'", "x R' U R D' R' U' R D x'"] },
          { id: '26', name: 'OLL 26', algs: ["R U2 R' U' R U' R'", "y R U2 R' U' R U' R'", "R' U' R U' R' U2 R", "y2 L' U' L U' L' U2 L", "y2 L' U R U' L U R'"] },
          { id: '27', name: 'OLL 27', algs: ["R U R' U R U2 R'", "y' R' U2 R U R' U R", "y L' U2 L U L' U L", "y2 L U L' U L U2 L'"] },
        ],
      },
      {
        id: 'dot',
        cases: [
          { id: '1', name: 'OLL 1', algs: ["R U2 R2 F R F' U2 R' F R F'", "y R U' R2 D' r U' r' D R2 U R'", "f R U R' U' R f' U' r' U' R U M'", "L' U2 L2 F' L' F U2 L F' L' F"] },
          { id: '2', name: 'OLL 2', algs: ["r U r' U2 r U2 R' U2 R U' r'", "F R U R' U' F' f R U R' U' f'", "y' R U' R2 D' r U r' D R2 U R'", "F R U R' U' S R U R' U' f'", "y r U r' U2 R U2 R' U2 r U' r'"] },
          { id: '3', name: 'OLL 3', algs: ["r' R2 U R' U r U2 r' U M'", "y' f R U R' U' f' U' F R U R' U' F'", "y R' F2 R2 U2 R' F R U2 R2 F2 R", "M R U R' U r U2 r' U M'"] },
          { id: '4', name: 'OLL 4', algs: ["M U' r U2 r' U' R U' R' M'", "y' f R U R' U' f' U F R U R' U' F'", "y' R' F2 R2 U2 R' F' R U2 R2 F2 R", "R' F R F' U' S R' U' R U R S'", "y F U R U' R' F' U' F R U R' U' F'"] },
          { id: '17', name: 'OLL 17', algs: ["F R' F' R2 r' U R U' R' U' M'", "R U R' U R' F R F' U2 R' F R F'", "y2 F R' F' R U S' R U' R' S", "y2 F R' F' R2 r' U R U' R' U' M'", "y' F' r U r' U' S r' F r S'"] },
          { id: '18', name: 'OLL 18', algs: ["r U R' U R U2 r2 U' R U' R' U2 r", "y R U2 R2 F R F' U2 M' U R U' r'", "y F S' R U' R' S R U2 R' U' F'", "R D r' U' r D' R' U' R2 F R F' R"] },
          { id: '19', name: 'OLL 19', algs: ["r' R U R U R' U' M' R' F R F'", "M U R U R' U' M' R' F R F'", "y S' R U R' S U' R' F R F'", "R' U2 F R U R' U' F2 U2 F R", "r' R U R U R' U' r R2 F R F'"] },
          { id: '20', name: 'OLL 20', algs: ["r U R' U' M2 U R U' R' U' M'", "M' U2 M U2 M' U M U2 M' U2 M", "S' R U R' S U' M' U R U' r'", "S R' U' R U R U R U' R' S'"] },
        ],
      },
      {
        id: 'line',
        cases: [
          { id: '51', name: 'OLL 51', algs: ["F U R U' R' U R U' R' F'", "f R U R' U' R U R' U' f'", "y2 F U R U' R' U R U' R' F'", "y' R' U' R' F R F' R U' R' U2 R", "y r' F' U' F U F' U' F U r"] },
          { id: '52', name: 'OLL 52', algs: ["R U R' U R U' B U' B' R'", "y2 R' F' U' F U' R U R' U R", "R U R' U R d' R U' R' F'", "R U R' U R U' y R U' R' F'"] },
          { id: '55', name: 'OLL 55', algs: ["R' F R U R U' R2 F' R2 U' R' U R U R'", "R U2 R2 U' R U' R' U2 F R F'", "y R' F U R U' R2 F' R2 U R' U' R", "y R' F R U R U' R2 F' R2 U' R' U R U R'", "r U2 R2 F R F' U2 r' F R F'"] },
          { id: '56', name: 'OLL 56', algs: ["r' U' r U' R' U R U' R' U R r' U r", "r U r' U R U' R' U R U' R' r U' r'", "r U r' U R U' R' M' U R U2 r'", "F R U R' U' R F' r U R' U' r'"] },
        ],
      },
      {
        id: 't',
        cases: [
          { id: '33', name: 'OLL 33', algs: ["R U R' U' R' F R F'", "y2 L' U' L U L F' L' F", "y2 r' F' r U r U' r' F", "R U R' F' U' F R U' R'"] },
          { id: '45', name: 'OLL 45', algs: ["F R U R' U' F'", "y R' F' U' F U R", "y2 f U R U' R' f'", "y2 F' L' U' L U F"] },
        ],
      },
      {
        id: 'p',
        cases: [
          { id: '31', name: 'OLL 31', algs: ["R' U' F U R U' R' F' R", "y S R U R' U' f' U' F", "y2 S' L' U' L U L F' L' f", "y' F R' F' R U R U R' U' R U' R'"] },
          { id: '32', name: 'OLL 32', algs: ["L U F' U' L' U L F L'", "S R U R' U' R' F R f'", "y2 L U F' U' L' U L F L'", "R U B' U' R' U R B R'", "y' R' F R F' U' r U' r' U r U r'"] },
          { id: '43', name: 'OLL 43', algs: ["F' U' L' U L F", "y R' U' F' U F R", "y2 F' U' L' U L F", "f' L' U' L U f", "B' U' R' U R B"] },
          { id: '44', name: 'OLL 44', algs: ["F U R U' R' F'", "f R U R' U' f'", "y2 F U R U' R' F'", "y R U B U' B' R'", "y' L U F U' F' L'"] },
        ],
      },
      {
        id: 'c',
        cases: [
          { id: '34', name: 'OLL 34', algs: ["R U R2 U' R' F R U R U' F'", "y2 R U R2 U' R' F R U R U' F'", "y f R f' U' r' U' R U M'", "F R U R' U' R' F' r U R U' r'", "y2 R U R' U' B' R' F R F' B"] },
          { id: '46', name: 'OLL 46', algs: ["R' U' R' F R F' U R", "R' F' U' F R U' R' U2 R", "y F R U R' U' F' U' R U R' U R U2 R'", "l' U2 L2 F' L' F U L' U l"] },
        ],
      },
      {
        id: 'square',
        cases: [
          { id: '5', name: 'OLL 5', algs: ["l' U2 L U L' U l", "r' U2 R U R' U r", "y2 l' U2 L U L' U l", "y2 R' F2 r U r' F R", "y2 R' F2 L F L' F R"] },
          { id: '6', name: 'OLL 6', algs: ["r U2 R' U' R U' r'", "F U' R2 D R' U' R D' R2 U F'", "y2 l U2 L' U' L U' l'", "L F2 l' U' l F' L'"] },
        ],
      },
      {
        id: 'smallLightning',
        cases: [
          { id: '7', name: 'OLL 7', algs: ["r U R' U R U2 r'", "S' R U R' U R U2 R' U S", "L' U2 L U2 L F' L' F", "y2 f R U R' U' f' y2 F R' F' r U R U' r'"] },
          { id: '8', name: 'OLL 8', algs: ["l' U' L U' L' U2 l", "y2 r' U' R U' R' U2 r", "R U2 R' U2 R' F R F'", "R' F' r U' r' F2 R"] },
          { id: '11', name: 'OLL 11', algs: ["r U R' U R' F R F' R U2 r'", "M R U R' U R U2 R' U M'", "r' R2 U R' U R U2 R' U M'", "y2 r U R' U R' F R F' R U2 r'", "S R U R' U R U2 R' U2 S'"] },
          { id: '12', name: 'OLL 12', algs: ["M' R' U' R U' R' U2 R U' R r'", "y' M' R' U' R U' R' U2 R U' M", "F R U R' U' F' U F R U R' U' F'", "y' S R' U' R U' R' U2 R U2 S'", "y M L' U' L U' L' U2 L U' M'"] },
        ],
      },
      {
        id: 'bigLightning',
        cases: [
          { id: '39', name: 'OLL 39', algs: ["L F' L' U' L U F U' L'", "y L F' L' U' L U F U' L'", "y' f' r U r' U' r' F r S", "y' R U R' F' U' F U R U2 R'", "y' f' L F L' U' L' U L S"] },
          { id: '40', name: 'OLL 40', algs: ["R' F R U R' U' F' U R", "y R' F R U R' U' F' U R", "y' f R' F' R U R U' R' S'", "R r D r' U r D' r' U' R'", "y' L' U' L F U F' U' L' U2 L"] },
        ],
      },
      {
        id: 'fish',
        cases: [
          { id: '9', name: 'OLL 9', algs: ["R U R' U' R' F R2 U R' U' F'", "y R U R' U' R' F R2 U R' U' F'", "R U2 R' U' S' R U' R' S", "y' L' U' L U' L F' L' F L' U2 L", "y2 F' U' F r U' r' U r U r'"] },
          { id: '10', name: 'OLL 10', algs: ["R U R' U R' F R F' R U2 R'", "y F U F' R' F R U' R' F' R", "y2 L' U' L U L F' L2 U' L U F", "y M' R' U2 R U R' U R U M"] },
          { id: '35', name: 'OLL 35', algs: ["R U2 R2 F R F' R U2 R'", "f R U R' U' f' R U R' U R U2 R'", "R U2 R' d' R' F R U' R' F' R", "y L' U2 L2 F' L' F L' U2 L"] },
          { id: '37', name: 'OLL 37', algs: ["F R' F' R U R U' R'", "F R U' R' U' R U R' F'", "y F' r U r' U' r' F r", "R F R2 F' R U R2 U' R2"] },
        ],
      },
      {
        id: 'knight',
        cases: [
          { id: '13', name: 'OLL 13', algs: ["F U R U' R2 F' R U R U' R'", "r U' r' U' r U r' F' U F", "F U R U2 R' U' R U R' F'", "y2 f R U R2 U' R' U R U' f'"] },
          { id: '14', name: 'OLL 14', algs: ["R' F R U R' F' R F U' F'", "r U R' U' r' F R2 U R' U' F'", "l' U l U l' U' l F U' F'", "S R U R' U' R' F R2 U R' U' f'"] },
          { id: '15', name: 'OLL 15', algs: ["l' U' l L' U' L U l' U l", "r' U' r R' U' R U r' U r", "y2 l' U' l L' U' L U l' U l", "r' U' M' U' R U r' U r", "y2 R' F' R L' U' L U R' F R"] },
          { id: '16', name: 'OLL 16', algs: ["r U r' R U R' U' r U' r'", "r U M U R' U' r U' r'", "y2 R' F R U R' U' F' R U' R' U2 R", "y2 l U l' L U L' U' l U' l'"] },
        ],
      },
      {
        id: 'w',
        cases: [
          { id: '36', name: 'OLL 36', algs: ["L' U' L U' L' U L U L F' L' F", "y2 L' U' L U' L' U L U L F' L' F", "y R U R2 F' U' F U R2 U2 R'", "y2 R U R' F' R U R' U' R' F R U' R' F R F'", "R U R' U' F' U2 F U R U R'"] },
          { id: '38', name: 'OLL 38', algs: ["R U R' U R U' R' U' R' F R F'", "y F R U' R' S U' R U R' f'", "r U R' U' r' F R U R U' R' F'", "y2 L U L' U L U' L' U' L' B L B'"] },
        ],
      },
      {
        id: 'l',
        cases: [
          { id: '47', name: 'OLL 47', algs: ["R' U' R' F R F' R' F R F' U R", "F' L' U' L U L' U' L U F", "y' F R' F' R U2 R U' R' U R U2 R'", "y' R' F' U' F U F' U' F U R"] },
          { id: '48', name: 'OLL 48', algs: ["F R U R' U' R U R' U' F'", "y2 f U R U' R' U R U' R' f'", "F l F l' U' l F l' U' F'", "R U2 R' U' R U R' U2 R' F R F'"] },
          { id: '49', name: 'OLL 49', algs: ["r U' r2 U r2 U r2 U' r", "y2 r U' r2 U r2 U r2 U' r", "l U' l2 U l2 U l2 U' l", "R B' R2 F R2 B R2 F' R", "y2 R' F R' F' R2 U2 B' R B R'"] },
          { id: '50', name: 'OLL 50', algs: ["r' U r2 U' r2 U' r2 U r'", "y2 R' F R2 B' R2 F' R2 B R'", "y' R U2 R' U' R U' R' F R U R' U' F'", "y2 l' U l2 U' l2 U' l2 U l'"] },
          { id: '53', name: 'OLL 53', algs: ["l' U2 L U L' U' L U L' U l", "r' U' R U' R' U R U' R' U2 r", "y r' U2 R U R' U' R U R' U r", "y2 l' U' L U' L' U L U' L' U2 l", "y' l' U2 L U L' U' L U L' U l"] },
          { id: '54', name: 'OLL 54', algs: ["r U2 R' U' R U R' U' R U' r'", "r U R' U R U' R' U R U2 r'", "y' r U2 R' U' R U R' U' R U' r'", "y' r U r' R U R' U' R U R' U' r U' r'", "y2 l U L' U L U' L' U L U2 l'"] },
        ],
      },
      {
        id: 'awkward',
        cases: [
          { id: '29', name: 'OLL 29', algs: ["R U R' U' R U' R' F' U' F R U R'", "y R U R' U' R U' R' F' U' F R U R'", "r2 D' r U r' D r2 U' r' U' r", "y S' R U R' U' R' F R F' U S", "M U R U R' U' R' F R F' M'"] },
          { id: '30', name: 'OLL 30', algs: ["F R' F R2 U' R' U' R U R' F2", "y2 F U R U2 R' U' R U2 R' U' F'", "y' r' D' r U' r' D r2 U' r' U r U r'", "y2 F R' F R2 U' R' U' R U R' F2", "y S' R' U' R f R' U R U' F'"] },
          { id: '41', name: 'OLL 41', algs: ["R U R' U R U2 R' F R U R' U' F'", "y2 R U R' U R U2 R' F R U R' U' F'", "y2 F U R2 D R' U' R D' R2 F'", "y' S U' R' F' U' F U R S'", "M U' F' L' U' L U F M'"] },
          { id: '42', name: 'OLL 42', algs: ["R' U' R U' R' U2 R F R U R' U' F'", "y F S' R U R' U' F' U S", "y R' F R F' R' F R F' R U R' U' R U R'", "y R' U' F2 u' R U R' D R2 B"] },
        ],
      },
      {
        id: 'cornersOriented',
        cases: [
          { id: '28', name: 'OLL 28', algs: ["r U R' U' r' R U R U' R'", "r U R' U' M U R U' R'", "R' F R S R' F' R S'", "y2 M' U M U2 M' U M"] },
          { id: '57', name: 'OLL 57', algs: ["R U R' U' M' U R U' r'", "y R U' R' S' R U R' S", "y R U R' S' R U' R' S", "R U R' U' R' r U R U' r'"] },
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
          { id: 'Ua', name: 'Ua', algs: ["M2 U M U2 M' U M2", "y2 M2 U M U2 M' U M2", "R U R' U R' U' R2 U' R' U R' U R", "y R2 U' S' U2 S U' R2", "y2 R U' R U R U R U' R' U' R2"] },
          { id: 'Ub', name: 'Ub', algs: ["M2 U' M U2 M' U' M2", "y2 M2 U' M U2 M' U' M2", "R' U R' U' R' U' R' U R U R2", "R2 U R U R' U' R' U' R' U R'", "y2 R2 U R U R' U' R' U' R' U R'"] },
          { id: 'H', name: 'H', algs: ["M2 U M2 U2 M2 U M2", "M2 U' M2 U2 M2 U' M2", "R2 S2 R2 U' R2 S2 R2", "M2 U2 M2 U M2 U2 M2"] },
          { id: 'Z', name: 'Z', algs: ["M' U M2 U M2 U M' U2 M2", "M2 U M2 U M' U2 M2 U2 M'", "M' U' M2 U' M2 U' M' U2 M2", "y M' U M2 U M2 U M' U2 M2", "y M2 U' M2 U' M' U2 M2 U2 M'"] },
        ],
      },
      {
        id: 'corners',
        cases: [
          { id: 'Aa', name: 'Aa', algs: ["x L2 D2 L' U' L D2 L' U L'", "x R' U R' D2 R U' R' D2 R2 x'", "y' x L2 D2 L' U' L D2 L' U L'", "l' U R' D2 R U' R' D2 R2 x'", "y x' R2 D2 R' U' R D2 R' U R' x"] },
          { id: 'Ab', name: 'Ab', algs: ["x' L2 D2 L U L' D2 L U' L", "x R2 D2 R U R' D2 R U' R x'", "y' x L U' L D2 L' U L D2 L2", "y x' R U' R D2 R' U R D2 R2 x", "R' B' R U' R D R' U R D' R2 B R"] },
          { id: 'E', name: 'E', algs: ["x' L' U L D' L' U' L D L' U' L D' L' U L D", "y x' R U' R' D R U R' D' R U R' D R U' R' D' x", "y R' U' R' D' R U' R' D R U R' D' R U R' D R2", "R2 U F' R' U R U' R' U R U' R' U R U' F U' R2", "y x' L' U L D' L' U' L D L' U' L D' L' U L D"] },
        ],
      },
      {
        id: 'adjacent',
        cases: [
          { id: 'T', name: 'T', algs: ["R U R' U' R' F R2 U' R' U' R U R' F'", "R U R' U' R' F R2 U' R' U F' L' U L", "R2 u R2 u' R2 F2 u' F2 u F2"] },
          { id: 'F', name: 'F', algs: ["R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R", "y R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R", "y R' F R f' R' F R2 U R' U' R' F' R2 U R' S", "R' U R U' R2 F' U' F U R F R' F' R2", "y R2 F R F' R' U' F' U F R2 U R' U' R"] },
          { id: 'Ja', name: 'Ja', algs: ["x R2 F R F' R U2 r' U r U2", "y R' U L' U2 R U' R' U2 R L", "y2 x R2 F R F' R U2 r' U r U2 x'", "L' U' L F L' U' L U L F' L2 U L", "R U' L' U R' U2 L U' L' U2 L"] },
          { id: 'Jb', name: 'Jb', algs: ["R U R' F' R U R' U' R' F R2 U' R'", "R U2 R' U' R U2 L' U R' U' L", "r' F R F' r U2 R' U R U2 R'", "L' U R U' L U2 R' U R U2 R'"] },
          { id: 'Ra', name: 'Ra', algs: ["R U' R' U' R U R D R' U' R D' R' U2 R'", "y R U' R' U' R U R D R' U' R D' R' U2 R'", "y R U R' F' R U2 R' U2 R' F R U R U2 R'", "L U2 L' U2 L F' L' U' L U L F L2", "y R U' R' U' R U R' U R' D' R U' R' D R2 U R'"] },
          { id: 'Rb', name: 'Rb', algs: ["R2 F R U R U' R' F' R U2 R' U2 R", "R' U2 R U2 R' F R U R' U' R' F' R2", "y R2 F R U R U' R' F' R U2 R' U2 R", "R' U2 R' D' R U' R' D R U R U' R' U' R", "y R' U R U R' U' R' D' R U R' D R U2 R"] },
        ],
      },
      {
        id: 'g',
        cases: [
          { id: 'Ga', name: 'Ga', algs: ["R2 U R' U R' U' R U' R2 U' D R' U R D'", "R2 U R' U R' U' R U' R2 D U' R' U R D'", "y R U R' F' R U R' U' R' F R U' R' F R2 U' R' U' R U R' F'", "R2 u R' U R' U' R u' R2 F' U F", "L2 F2 L' U2 L' U2 L F' L' U' L U L F' L2"] },
          { id: 'Gb', name: 'Gb', algs: ["R' U' R U D' R2 U R' U R U' R U' R2 D", "D R' U' R U D' R2 U R' U R U' R U' R2", "y F' U' F R2 u R' U R U' R u' R2", "R' d' F R2 u R' U R U' R u' R2"] },
          { id: 'Gc', name: 'Gc', algs: ["R2 U' R U' R U R' U R2 U D' R U' R' D", "R2 U' R U' R U R' U R2 D' U R U' R' D", "y2 R2 F2 R U2 R U2 R' F R U R' U' R' F R2", "D R2 U' R U' R U R' U R2 D' U R U' R'", "R2 u' R U' R U R' u R2 f R' f'"] },
          { id: 'Gd', name: 'Gd', algs: ["R U R' U' D R2 U' R U' R' U R' U R2 D'", "D' R U R' U' D R2 U' R U' R' U R' U R2", "R U R' y' R2 u' R U' R' U R' u R2", "y R2 F' R U R U' R' F' R U2 R' U2 R' F2 R2"] },
        ],
      },
      {
        id: 'diagonal',
        cases: [
          { id: 'V', name: 'V', algs: ["R' U R' U' y R' F' R2 U' R' U R' F R F", "R' U R' U' R D' R' D R' U D' R2 U' R2 D R2", "R' U R U' R' f' U' R U2 R' U' R U' R' f R", "y R U' R U R' D R D' R U' D R2 U R2 D' R2"] },
          { id: 'Y', name: 'Y', algs: ["F R U' R' U' R U R' F' R U R' U' R' F R F'", "F R' F R2 U' R' U' R U R' F' R U R' U' F'", "R2 U' R2 U' R2 U F U F' R2 F U' F'", "F R' F' R U R U' R2 U' R U R f' U' f"] },
          { id: 'Na', name: 'Na', algs: ["R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'", "F' R U R' U' R' F R2 F U' R' U' R U F' R'", "R F U' R' U R U F' R2 F' R U R U' R' F", "r' D r U2 r' D r U2 r' D r U2 r' D r U2 r' D r"] },
          { id: 'Nb', name: 'Nb', algs: ["R' U R U' R' F' U' F R U R' F R' F' R U' R", "r' D' F r U' r' F' D r2 U r' U' r' F r F'", "R' U L' U2 R U' L R' U L' U2 R U' L", "R' U R U' R' F' U' F R U R' U' R U' f R f'"] },
        ],
      },
    ],
  },
  {
    id: 'coll',
    kind: 'coll',
    groups: [
      {
        id: 'sune',
        cases: [
          { id: 'S1', name: 'S 1', algs: ["R U R' U R U2 R'", "y' R' U2 R U R' U R", "y L' U2 L U L' U L", "y2 L U L' U L U2 L'"] },
          { id: 'S2', name: 'S 2', algs: ["y2 R U R' U R2 D R' U2 R D' R2", "r' F2 r U2 R U' r' F M'", "L' U2 L U2 R U' L' U L R'", "L' U2 L U2 l F' L' F M'"] },
          { id: 'S3', name: 'S 3', algs: ["L' R U R' U' L U2 R U2 R'", "M F R' F' r U2 R U2 R'", "y2 R2 D' R U2 R' D R2 U R' U R", "f R' F' R U2 R U2 R' U2 S'"] },
          { id: 'S4', name: 'S 4', algs: ["y' R U R' U R U' R D R' U' R D' R2", "R U R' U' R' F R F' r U R' U R U2 r'", "L F' U2 F L' F' L U2 L' F", "r U R' U' r' F R F' R U R' U R U2 R'"] },
          { id: 'S5', name: 'S 5', algs: ["R U' L' U R' U' L", "R U' r' F R' F' r", "l F' L' F l' U' L", "r U' r' F R' F' r U M"] },
          { id: 'S6', name: 'S 6', algs: ["y2 R U R' F' R U R' U R U2 R' F R U' R'", "y2 R U R' U r' F R F' r U2 R'", "y2 R U R' U L' U R U' L U2 R'", "F' R U2 R' U2 R' F2 R U R U' R' F'"] },
        ],
      },
      {
        id: 'antisune',
        cases: [
          { id: 'AS1', name: 'AS 1', algs: ["y R U2 R' U' R U' R'", "R' U' R U' R' U2 R", "y2 L' U' L U' L' U2 L", "y' L U2 L' U' L U' L'"] },
          { id: 'AS2', name: 'AS 2', algs: ["y2 R2 D R' U R D' R' U R' U' R U' R'", "y R' U' R U' R' U R' D' R U R' D R2", "U2 R2 D R' U R D' R' U R' U' R U' R'", "R U R' f' U' R U2 R' U' R U' R' f R U' R'"] },
          { id: 'AS3', name: 'AS 3', algs: ["y2 R2 D R' U2 R D' R2 U' R U' R'", "R' U' F' R U R' U' R' F R2 U' R' U R", "y2 M F' r U R' U2 r' F2 r", "U2 f' L F L' U2 L' U2 L U2 S"] },
          { id: 'AS4', name: 'AS 4', algs: ["y2 R' U' R U' R2 D' R U2 R' D R2", "y2 R U2 R' U2 r' F R F' M'", "R' U' R U R' F R U R' U' R' F' R2", "y2 R U2 R' U2 L' U R U' R' L"] },
          { id: 'AS5', name: 'AS 5', algs: ["y2 r' F R F' r U R'", "R' U L U' R U L'", "y2 L' U R U' L U R'", "U2 R' F R F' r U R' U' M"] },
          { id: 'AS6', name: 'AS 6', algs: ["R U' R' U2 R U' R' U2 R' D' R U R' D R", "R U2 r' F R' F' r U' R U' R'", "R U R' F' R U2 R' U' R U' R' F R U' R'", "y2 L U2 R' U L' U' R U' L U' L'"] },
        ],
      },
      {
        id: 'h',
        cases: [
          { id: 'H1', name: 'H 1', algs: ["R U R' U R U' R' U R U2 R'", "y' R U2 R' U' R U R' U' R U' R'", "y R U2 R' U' R U R' U' R U' R'", "y' R' U2 R U R' U' R U R' U R"] },
          { id: 'H2', name: 'H 2', algs: ["F R U' R' U R U2 R' U' R U R' U' F'", "f R2 S' U' R2 U' R2 U R2 F'", "y2 f R U R' U' R F' R U R' U' R' S'", "f R U R' U' f' R U R' U' R' F R F'"] },
          { id: 'H3', name: 'H 3', algs: ["R U R' U R U L' U R' U' L", "R' F' R U2 R U2 R' F U' R U' R'", "R U R' U R U r' F R' F' r", "R U R2 D' R U2 R' D R U' R U2 R'"] },
          { id: 'H4', name: 'H 4', algs: ["F R U R' U' R U R' U' R U R' U' F'", "y F R U R' U' R U R' U' R U R' U' F'", "y F U R U' R' U R U' R' U R U' R' F'", "U F R U R' U' R U R' U' R U R' U' F'", "y' F R U R' U' R U R' U' R U R' U' F'"] },
        ],
      },
      {
        id: 'pi',
        cases: [
          { id: 'Pi1', name: 'Pi 1', algs: ["R U2 R2 U' R2 U' R2 U2 R", "R' U2 R2 U R2 U R2 U2 R'", "y2 L' U2 L2 U L2 U L2 U2 L'", "R U R' U R U2 R' U' R U R' U R U2 R'"] },
          { id: 'Pi2', name: 'Pi 2', algs: ["R' F2 R U2 R U2 R' F2 U' R U' R'", "y F U R U' R' U R U' R2 F' R U R U' R'", "y2 L' U' L U L F' L2 U' L U L' U' L U F", "R U R' U R' F R2 U' R' U' R U R' F' U R U' R'"] },
          { id: 'Pi3', name: 'Pi 3', algs: ["R' U' F' R U R' U' R' F R2 U2 R' U2 R", "y F U R U' R' U R U2 R' U' R U R' F'", "y F R2 U' R2 U R2 U S R2 f'", "y' R U R' U R U2 R2 F' r U R U' r' F"] },
          { id: 'Pi4', name: 'Pi 4', algs: ["R U R' U' R' F R2 U R' U' R U R' U' F'", "R U2 R' U' R U R' U2 r' F R F' M'", "y F' R U R' U R U' R' U' R' F R U' R U' R' U R U R'", "y' R' U2 R U R' U R2 U' L' U R' U' L"] },
          { id: 'Pi5', name: 'Pi 5', algs: ["R U' L' U R' U L U L' U L", "y' R U2 R' U R' D' R U2 R' D R2 U' R'", "y' R U R' U F' R U2 R' U2 R' F R", "y2 L' U R U' L U' R' U' R U' R'"] },
          { id: 'Pi6', name: 'Pi 6', algs: ["R2 D' R U R' D R U R U' R' U R U R' U R", "R' F' U' F U' R U S' R' U R S", "y' r U R' U R' F R F' R U' R' U R U2 r'", "R U D' R U R' D R2 U' R' U' R2 U2 R"] },
        ],
      },
      {
        id: 'u',
        cases: [
          { id: 'U1', name: 'U 1', algs: ["R' U' R U' R' U2 R2 U R' U R U2 R'", "y2 R U R' U R U2 R2 U' R U' R' U2 R", "y R U2 R' U' R U' R' U' R U R' U R U2 R'", "y' R U R' U' R U' R' U2 R U' R' U2 R U R'"] },
          { id: 'U2', name: 'U 2', algs: ["R' F R U' R' U' R U R' F' R U R' U' R' F R F' R", "y' r U R' U' r' F R2 U' R' U' R U2 R' U' F'", "y' R' U' R F R2 D' R U R' D R2 U' F'", "y F U R U2 R' U R U R2 F' r U R U' r'"] },
          { id: 'U3', name: 'U 3', algs: ["R2 D R' U2 R D' R' U2 R'", "y2 R2 D R' U2 R D' R' U2 R'", "L2 D L' U2 L D' L' U2 L'", "R U' R' U' R U2 R' U' R' D' R U2 R' D R", "R' U R U R' F' R U R' U' R' F R2 U' R' U' R"] },
          { id: 'U4', name: 'U 4', algs: ["F R U' R' U R U R' U R U' R' F'", "y2 R' F2 R U2 R U2 R' F2 R U2 R'", "y' F U2 R' D' R U2 R' D R F'", "y2 R U2 R' U2 L' U2 R U2 R' U2 L"] },
          { id: 'U5', name: 'U 5', algs: ["R2 D' R U2 R' D R U2 R", "y2 L2 D' L U2 L' D L U2 L", "L U' R U' L' U R' U2 L U' L'", "y2 x R' U R D' R' U2 R D R' U R x'"] },
          { id: 'U6', name: 'U 6', algs: ["R2 D' R U R' D R U R U' R' U' R", "R' U2 R F U' R' U' R U F'", "R U' R' U' R U R D R' U R D' R2", "R' U2 R U2 R' F' R U R' U' R' F R2"] },
        ],
      },
      {
        id: 't',
        cases: [
          { id: 'T1', name: 'T 1', algs: ["R U2 R' U' R U' R2 U2 R U R' U R", "y' R U R2 U' R2 U' R2 U2 R U' R U' R'", "R U2 R' r' F2 r U' R U' R' U' r' F r", "y' R U R' U R U2 R' L' U' L U' L' U2 L"] },
          { id: 'T2', name: 'T 2', algs: ["R' U R U2 R' L' U R U' L", "R' U R U2 r' R' F R F' r", "y2 R' F R U R' U' R' F' R2 U' R' U2 R", "y2 R U' R' U2 L R U' R' U L'"] },
          { id: 'T3', name: 'T 3', algs: ["l' U' L U l F' L' F", "y R' F' r U R U' r' F", "y l' U' L U R U' r' F", "y2 R' U' R' D' R U R' D R2", "y l' U' L U l F' L' F"] },
          { id: 'T4', name: 'T 4', algs: ["F R U R' U' R U' R' U' R U R' F'", "y2 F R U R' U' R U' R' U' R U R' F'", "y2 R F R' U R U2 R' U R U F' R'", "y R U2 R' F2 R U2 R' U2 R' F2 R", "x U R2 U L2 U' R2 U L2 U2 x'"] },
          { id: 'T5', name: 'T 5', algs: ["r U R' U' r' F R F'", "y' r U R' U' r' F R F'", "R U R D R' U' R D' R2", "y2 x' D R U' R' D' R U R' x", "R U R' U R' D' R U' R' D R2 U' R'"] },
          { id: 'T6', name: 'T 6', algs: ["R' U R2 D r' U2 r D' R2 U' R", "y2 R U' R2 D' r U2 r' D R2 U R'", "y R' U' R U R2 D' R U2 R' D R2 U' R' U R", "y R U R' U' R2 D R' U2 R D' R2 U R U' R'"] },
        ],
      },
      {
        id: 'l',
        cases: [
          { id: 'L1', name: 'L 1', algs: ["R' U2 R U R' U' R U R' U' R U R' U R", "y' R U R' U R U' R' U R U' R' U R U2 R'", "y' R U2 R' U' R U R' U' R U R' U' R U' R'", "y2 R' U2 R U R' U' R U R' U' R U R' U R", "R' U' R U' R' U2 R U' R U R' U R U2 R'"] },
          { id: 'L2', name: 'L 2', algs: ["R' U2 R' D' R U2 R' D R2", "R U R' U2 L U' R U L' U R'", "y2 L' U2 L' D' L U2 L' D L2", "y' R' U2 R U R2 D' R U R' D R2"] },
          { id: 'L3', name: 'L 3', algs: ["R U2 R D R' U2 R D' R2", "y R U2 R D R' U2 R D' R2", "U2 R U2 R2 D' R U' R' D R2 U' R'", "R' F' R U R' U' R' F R2 U' R' U2 R", "y R' U' R U2 L' U R' U' L U' R"] },
          { id: 'L4', name: 'L 4', algs: ["F R' F' r U R U' r'", "y F R' F' r U R U' r'", "y2 R2 D R' U R D' R' U' R'", "R U R' U' R' F R U R U' R' F'", "y F l' U' L U R U' r'"] },
          { id: 'L5', name: 'L 5', algs: ["x R' U R D' R' U' R D", "y2 F' r U R' U' r' F R", "y x R' U R D' R' U' R D x'", "r U R U' r' F R' F'", "y' R2 D' R U' R' D R U R"] },
          { id: 'L6', name: 'L 6', algs: ["R' U' R U R' F' R U R' U' R' F R2", "y r U2 R2 F R F' R U2 r'", "y' R' U' R U R' F' R U R' U' R' F R2", "U' R' U' R U R' F' R U R' U' R' F R2", "y F R U R2 F R F' R U' R' F'"] },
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

/**
 * Chave do progresso de um caso (`pll:T`, `oll:27`, `f2l:5`…). Os casos das
 * etapas em 2 que também existem nos conjuntos completos (`ref`) dividem o
 * progresso com eles: marcar a Sune é marcar a OLL 27.
 */
export function progressKey(set, item) {
  return item.ref ?? `${set.id}:${item.id}`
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

const FINAL_TURNS = ['', 'U', 'U2', "U'"]

function piecesHome(pattern) {
  const { EDGES, CORNERS } = pattern.patternData
  let count = 0
  for (let i = 0; i < 4; i++) {
    if (EDGES.pieces[i] === i && EDGES.orientation[i] === 0) count++
    if (CORNERS.pieces[i] === i && CORNERS.orientation[i] === 0) count++
  }
  return count
}

/**
 * Estado de partida do caso: o inverso do algoritmo. Se o algoritmo termina
 * com o cubo girado (tem um `y` no meio, por exemplo), o giro é desfeito antes,
 * para o caso aparecer com o amarelo em cima e o verde na frente.
 *
 * Alguns algoritmos terminam pedindo um giro do U (`auf`); entre os quatro
 * possíveis, fica o que deixa mais peças da última camada no lugar, que é como
 * o caso costuma ser desenhado. Para terminar resolvido, faça `alg` e `auf`.
 *
 * @param kpuzzle `cube3x3x3.kpuzzle()` do cubing.js
 * @returns {{ setup: string, pattern: import('cubing/kpuzzle').KPattern, auf: string }}
 */
export function algCase(kpuzzle, alg) {
  const solved = kpuzzle.defaultPattern()
  const centers = JSON.stringify(solved.patternData.CENTERS)
  const after = solved.applyAlg(alg)
  const rotation = ROTATIONS.find((item) => JSON.stringify(after.applyAlg(item).patternData.CENTERS) === centers) ?? ''
  let best = null
  for (const auf of FINAL_TURNS) {
    const setup = invertAlg(`${alg} ${rotation} ${auf}`)
    const pattern = solved.applyAlg(setup)
    const home = piecesHome(pattern)
    if (!best || home > best.home) best = { setup, pattern, auf, home }
  }
  return { setup: best.setup, pattern: best.pattern, auf: best.auf }
}
