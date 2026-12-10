import { useState } from 'react'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useElementWidth } from '@/hooks/use-element-width'
import { linearScale, niceTicks } from '@/lib/chart-scale'
import { formatMs } from '@/lib/time'

const HEIGHT = 220
const MARGIN = { top: 12, right: 8, bottom: 28, left: 40 }
const MAX_BAR = 24
const GAP = 2
const PERCENT = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 })
const COUNT = new Intl.NumberFormat('pt-BR')

function seconds(ms) {
  return formatMs(ms, { decimals: 0 })
}

function rangeLabel(bucket) {
  if (bucket.openStart) return `até ${seconds(bucket.to)}`
  if (bucket.openEnd) return `${seconds(bucket.from)} ou mais`
  return `${seconds(bucket.from)} a ${seconds(bucket.to)}`
}

/** Coluna com o topo arredondado (4 px) e a base reta no eixo. */
function columnPath(x, y, width, height) {
  const radius = Math.min(4, width / 2, height)
  return `M${x},${y + height}V${y + radius}Q${x},${y} ${x + radius},${y}H${x + width - radius}Q${x + width},${y} ${x + width},${y + radius}V${y + height}Z`
}

/**
 * Quantos tempos caíram em cada faixa (1 s, 2 s, 5 s…, conforme o
 * espalhamento) e, na tabela, quantos ficaram abaixo de cada marca.
 *
 * @param {{ data: ReturnType<typeof import('@/lib/stats').distribution> }} props
 */
export function DistributionChart({ data }) {
  const [wrapperRef, width] = useElementWidth()
  const [hover, setHover] = useState(null)

  if (data.total === 0) {
    return (
      <div ref={wrapperRef}>
        <p className="py-16 text-center text-sm text-muted-foreground">Nenhum tempo válido nesse trecho.</p>
      </div>
    )
  }

  const plotWidth = Math.max(10, width - MARGIN.left - MARGIN.right)
  const plotBottom = HEIGHT - MARGIN.bottom
  const slot = plotWidth / data.buckets.length
  const barWidth = Math.max(2, Math.min(MAX_BAR, slot - GAP))
  const ticks = niceTicks(0, Math.max(...data.buckets.map((bucket) => bucket.count)), 4)
  const y = linearScale([0, ticks.at(-1)], [plotBottom, MARGIN.top])
  const labelEvery = Math.ceil(data.buckets.length / Math.max(1, Math.floor(plotWidth / 44)))
  const hovered = hover === null ? null : data.buckets[hover]

  return (
    <div ref={wrapperRef} className="grid min-w-0 gap-4 overflow-hidden [&>*]:min-w-0">
      <div className="relative" data-testid="distribution-chart">
        <svg width={width} height={HEIGHT} className="block" role="img" aria-label="Distribuição dos tempos por faixa">
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={MARGIN.left}
                x2={MARGIN.left + plotWidth}
                y1={y(tick)}
                y2={y(tick)}
                stroke="var(--chart-grid)"
                strokeWidth="1"
              />
              <text
                x={MARGIN.left - 8}
                y={y(tick)}
                dy="0.32em"
                textAnchor="end"
                className="fill-muted-foreground text-[11px] tabular-nums"
              >
                {COUNT.format(tick)}
              </text>
            </g>
          ))}
          {data.buckets.map((bucket, index) => {
            const x = MARGIN.left + index * slot + (slot - barWidth) / 2
            const top = y(bucket.count)
            return (
              <g
                key={bucket.from}
                onPointerEnter={() => setHover(index)}
                onPointerLeave={() => setHover(null)}
                onPointerDown={() => setHover(index)}
              >
                <rect x={MARGIN.left + index * slot} y={MARGIN.top} width={slot} height={plotBottom - MARGIN.top} fill="transparent" />
                {bucket.count > 0 && (
                  <path
                    d={columnPath(x, top, barWidth, plotBottom - top)}
                    fill="var(--series-1)"
                    opacity={hover === null || hover === index ? 1 : 0.55}
                  />
                )}
                {index % labelEvery === 0 && (
                  <text
                    x={MARGIN.left + index * slot + slot / 2}
                    y={plotBottom + 18}
                    textAnchor="middle"
                    className="fill-muted-foreground text-[11px] tabular-nums"
                  >
                    {seconds(bucket.from)}
                  </text>
                )}
              </g>
            )
          })}
        </svg>

        {hovered && (
          <div
            className="pointer-events-none absolute top-2 z-10 grid gap-0.5 rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md tabular-nums"
            style={
              MARGIN.left + hover * slot > width / 2
                ? { right: width - (MARGIN.left + hover * slot) + 8 }
                : { left: MARGIN.left + (hover + 1) * slot + 8 }
            }
          >
            <span className="font-medium">{rangeLabel(hovered)} s</span>
            <span>
              {COUNT.format(hovered.count)} tempo(s) · {PERCENT.format(hovered.count / data.total)}
            </span>
            <span className="text-muted-foreground">
              abaixo de {seconds(hovered.to)} s: {PERCENT.format(hovered.below / data.total)}
            </span>
          </div>
        )}
      </div>

      <Table className="text-xs tabular-nums" data-testid="distribution-table">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8">faixa (s)</TableHead>
            <TableHead className="h-8 text-right">tempos</TableHead>
            <TableHead className="h-8 text-right">acumulado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.buckets.map((bucket) => (
            <TableRow key={bucket.from} className="hover:bg-transparent">
              <TableCell className="py-1">{rangeLabel(bucket)}</TableCell>
              <TableCell className="py-1 text-right">
                {COUNT.format(bucket.count)} ({PERCENT.format(bucket.count / data.total)})
              </TableCell>
              <TableCell className="py-1 text-right">
                {bucket.openEnd
                  ? 'todos'
                  : (
                    <>
                      abaixo de {seconds(bucket.to)} s:{' '}
                      <span className="hidden sm:inline">{COUNT.format(bucket.below)} </span>
                      {PERCENT.format(bucket.below / data.total)}
                    </>
                  )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
