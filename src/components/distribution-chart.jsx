import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useElementWidth } from '@/hooks/use-element-width'
import { formatNumber } from '@/i18n'
import { linearScale, niceTicks } from '@/lib/chart-scale'
import { formatMs } from '@/lib/time'

const HEIGHT = 220
const MARGIN = { top: 12, right: 8, bottom: 28, left: 40 }
const MAX_BAR = 24
const GAP = 2

function seconds(ms) {
  return formatMs(ms, { decimals: 0 })
}

function percent(value) {
  return formatNumber(value, { style: 'percent', maximumFractionDigits: 0 })
}

function rangeLabel(bucket, t) {
  if (bucket.openStart) return t('chart.bucketStart', { to: seconds(bucket.to) })
  if (bucket.openEnd) return t('chart.bucketEnd', { from: seconds(bucket.from) })
  return t('chart.bucket', { from: seconds(bucket.from), to: seconds(bucket.to) })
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
  const { t } = useTranslation()
  const [wrapperRef, width] = useElementWidth()
  const [hover, setHover] = useState(null)

  if (data.total === 0) {
    return (
      <div ref={wrapperRef}>
        <p className="py-16 text-center text-sm text-muted-foreground">{t('chart.noValid')}</p>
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
        <svg width={width} height={HEIGHT} className="block" role="img" aria-label={t('chart.distributionLabel')}>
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
                {formatNumber(tick)}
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
            <span className="font-medium">{rangeLabel(hovered, t)} s</span>
            <span>
              {t('chart.count', { count: hovered.count })} ·{' '}
              {percent(hovered.count / data.total)}
            </span>
            <span className="text-muted-foreground">
              {t('chart.below', { to: seconds(hovered.to) })} {percent(hovered.below / data.total)}
            </span>
          </div>
        )}
      </div>

      <Table className="text-xs tabular-nums" data-testid="distribution-table">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8">{t('chart.rangeHeader')}</TableHead>
            <TableHead className="h-8 text-right">{t('chart.countHeader')}</TableHead>
            <TableHead className="h-8 text-right">{t('chart.cumulativeHeader')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.buckets.map((bucket) => (
            <TableRow key={bucket.from} className="hover:bg-transparent">
              <TableCell className="py-1">{rangeLabel(bucket, t)}</TableCell>
              <TableCell className="py-1 text-right">
                {formatNumber(bucket.count)} ({percent(bucket.count / data.total)})
              </TableCell>
              <TableCell className="py-1 text-right">
                {bucket.openEnd ? (
                  t('chart.everything')
                ) : (
                  <>
                    {t('chart.below', { to: seconds(bucket.to) })}{' '}
                    <span className="sm:hidden">{percent(bucket.below / data.total)}</span>
                    <span className="hidden sm:inline">
                      {formatNumber(bucket.below)} ({percent(bucket.below / data.total)})
                    </span>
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
