import { useId } from 'react'

import { cornerView, lastLayerArrows, lastLayerView } from '@/lib/cube-facelets'
import { cn } from '@/lib/utils'

/** Cores com o amarelo em cima e o verde na frente. */
const COLORS = {
  U: '#facc15',
  D: '#ffffff',
  F: '#16a34a',
  B: '#2563eb',
  R: '#f97316',
  L: '#dc2626',
}
const MUTED = 'var(--sticker-muted)'
const LINE = 'var(--sticker-line)'

const CELL = 24
const GRID = 14
const STRIP = 8
const CORNER_INDEXES = new Set([0, 2, 6, 8])

const center = ([column, row]) => [GRID + column * CELL + CELL / 2, GRID + row * CELL + CELL / 2]

function stickerFill(face, index, kind, strip) {
  const corner = strip ? index !== 1 : CORNER_INDEXES.has(index)
  if (kind === 'oll-edges' && corner) return MUTED
  if (kind === 'oll' || kind === 'oll-edges') return face === 'U' ? COLORS.U : MUTED
  if (kind === 'coll' && (!corner || !strip)) return face === 'U' ? COLORS.U : MUTED
  return COLORS[face]
}

function Arrow({ from, to, both, markerId }) {
  const [x1, y1] = center(from)
  const [x2, y2] = center(to)
  const length = Math.hypot(x2 - x1, y2 - y1)
  const trim = 6 / length
  return (
    <line
      x1={x1 + (x2 - x1) * trim}
      y1={y1 + (y2 - y1) * trim}
      x2={x2 - (x2 - x1) * trim}
      y2={y2 - (y2 - y1) * trim}
      stroke={LINE}
      strokeWidth={1.8}
      strokeLinecap="round"
      markerEnd={`url(#${markerId})`}
      markerStart={both ? `url(#${markerId})` : undefined}
    />
  )
}

/** Última camada vista de cima (frente embaixo), com setas na PLL. */
function LastLayerDiagram({ pattern, kind, className, title }) {
  const markerId = `arrow-${useId().replace(/:/g, '')}`
  const view = lastLayerView(pattern)
  const arrows = kind === 'pll' ? lastLayerArrows(pattern) : kind === 'pll-corners' ? lastLayerArrows(pattern, 'corners') : []
  const strips = [
    ['back', (i) => [GRID + i * CELL + 1, GRID - STRIP - 2, CELL - 2, STRIP]],
    ['front', (i) => [GRID + i * CELL + 1, GRID + 3 * CELL + 2, CELL - 2, STRIP]],
    ['left', (i) => [GRID - STRIP - 2, GRID + i * CELL + 1, STRIP, CELL - 2]],
    ['right', (i) => [GRID + 3 * CELL + 2, GRID + i * CELL + 1, STRIP, CELL - 2]],
  ]

  return (
    <svg viewBox="0 0 100 100" className={cn('size-24', className)} role="img" aria-label={title}>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={LINE} />
        </marker>
      </defs>
      {view.top.map((face, index) => (
        <rect
          key={`top-${index}`}
          x={GRID + (index % 3) * CELL + 1}
          y={GRID + Math.floor(index / 3) * CELL + 1}
          width={CELL - 2}
          height={CELL - 2}
          rx={2}
          fill={stickerFill(face, index, kind, false)}
          stroke={LINE}
          strokeWidth={0.8}
        />
      ))}
      {strips.map(([side, box]) =>
        view[side].map((face, index) => {
          const [x, y, width, height] = box(index)
          return (
            <rect
              key={`${side}-${index}`}
              x={x}
              y={y}
              width={width}
              height={height}
              rx={1.5}
              fill={stickerFill(face, index, kind, true)}
              stroke={LINE}
              strokeWidth={0.8}
            />
          )
        }),
      )}
      {arrows.map((arrow, index) => (
        <Arrow key={index} {...arrow} markerId={markerId} />
      ))}
    </svg>
  )
}

const SIZE = 15.5
const TOP = [50, 3.5]
const A = [0.866 * SIZE, 0.5 * SIZE]
const B = [-0.866 * SIZE, 0.5 * SIZE]
const DOWN = [0, SIZE]
const add = (...vectors) => vectors.reduce(([x, y], [dx, dy]) => [x + dx, y + dy], [0, 0])
const scale = ([x, y], factor) => [x * factor, y * factor]

/** Origem e direções (coluna, linha) de cada face no desenho de canto. */
const FACES = {
  U: [TOP, A, B],
  F: [add(TOP, scale(B, 3)), A, DOWN],
  R: [add(TOP, scale(A, 3), scale(B, 3)), scale(B, -1), DOWN],
}

function sticker(origin, across, down, index) {
  const column = index % 3
  const row = Math.floor(index / 3)
  const corners = [
    [column, row],
    [column + 1, row],
    [column + 1, row + 1],
    [column, row + 1],
  ].map(([i, j]) => add(origin, scale(across, i), scale(down, j)))
  const middle = scale(add(...corners), 1 / 4)
  return corners
    .map((point) => add(middle, scale(add(point, scale(middle, -1)), 0.86)))
    .map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`)
    .join(' ')
}

const EDGE_INDEXES = new Set([1, 3, 5, 7])

/**
 * Cor de um adesivo no desenho de canto. Na F2L, tudo que é da última camada
 * fica cinza; na VHLS, os meios de cima mostram o amarelo (é o que o caso olha).
 */
function cornerFill(item, index, kind) {
  if (!item.lastLayer) return COLORS[item.face]
  if (kind === 'vhls' && EDGE_INDEXES.has(index) && item.face === 'U') return COLORS.U
  return MUTED
}

/** Canto do cubo (cima, frente e direita); peças da última camada ficam cinza. */
function CornerDiagram({ pattern, kind, className, title }) {
  const view = cornerView(pattern)
  return (
    <svg viewBox="0 0 100 100" className={cn('size-24', className)} role="img" aria-label={title}>
      {Object.entries(FACES).map(([face, [origin, across, down]]) =>
        view[face].map((item, index) => (
          <polygon
            key={`${face}-${index}`}
            points={sticker(origin, across, down, index)}
            fill={cornerFill(item, index, kind)}
            stroke={LINE}
            strokeWidth={0.8}
            strokeLinejoin="round"
          />
        )),
      )}
    </svg>
  )
}

/**
 * Desenho de um caso: `f2l` mostra o canto do cubo; `oll` e `oll-edges` só o
 * amarelo de cima; `pll` e `pll-corners` as cores e as setas; `coll` o
 * amarelo de cima e as cores dos cantos nas laterais; `vhls` o canto do cubo
 * com o amarelo dos meios de cima.
 */
export function CaseDiagram({ kind, pattern, className, title }) {
  if (!pattern) return <div className={cn('size-24 rounded-md bg-muted', className)} />
  if (kind === 'f2l' || kind === 'vhls') return <CornerDiagram pattern={pattern} kind={kind} className={className} title={title} />
  return <LastLayerDiagram pattern={pattern} kind={kind} className={className} title={title} />
}
