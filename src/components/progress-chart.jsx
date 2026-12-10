import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useElementWidth } from '@/hooks/use-element-width'
import { formatDate } from '@/i18n'
import { linearScale, niceTicks, spreadLabels } from '@/lib/chart-scale'
import { formatMs, formatSolve } from '@/lib/time'

const HEIGHT = 300
const MARGIN = { top: 12, right: 92, bottom: 28, left: 48 }
const NARROW_RIGHT = 12

const LINES = [
  { key: 'ao5', label: 'ao5', color: 'var(--series-1)', minSolves: 5 },
  { key: 'ao12', label: 'ao12', color: 'var(--series-2)', minSolves: 12 },
  { key: 'ao100', label: 'ao100', color: 'var(--series-3)', minSolves: 100 },
]

function finite(value) {
  return value !== null && value !== undefined && value !== Infinity
}

function quantile(sorted, q) {
  return sorted[Math.min(sorted.length - 1, Math.floor(q * (sorted.length - 1)))]
}

function linePath(indexes, rows, key, x, y) {
  let path = ''
  let drawing = false
  for (const index of indexes) {
    const value = rows[index][key]
    if (!finite(value)) {
      drawing = false
      continue
    }
    path += `${drawing ? 'L' : 'M'}${x(index).toFixed(1)},${y(value).toFixed(1)}`
    drawing = true
  }
  return path
}

function dotsPath(points) {
  return points.map(([px, py]) => `M${px.toFixed(1)},${py.toFixed(1)}h0`).join('')
}

/**
 * Evolução dos tempos: um ponto por resolução (recordes em vermelho) e as
 * linhas do ao5, ao12 e ao100. DNFs ficam de fora e abrem um buraco nas
 * linhas. Tempos muito fora da curva são presos no topo para não achatar o
 * resto. Passar o mouse (ou o dedo) mostra os números daquela resolução.
 */
export function ProgressChart({ solves, rows, start }) {
  const { t } = useTranslation()
  const [wrapperRef, width] = useElementWidth()
  const [hover, setHover] = useState(null)

  const narrow = width < 480
  const margin = narrow ? { ...MARGIN, right: NARROW_RIGHT } : MARGIN
  const plotWidth = Math.max(10, width - margin.left - margin.right)
  const plotBottom = HEIGHT - margin.bottom
  const lineCount = LINES.filter((line) => rows.length >= line.minSolves).length
  const lines = useMemo(() => LINES.slice(0, lineCount), [lineCount])

  const chart = useMemo(() => {
    const indexes = []
    for (let index = start; index < rows.length; index++) indexes.push(index)

    const singles = indexes.map((index) => rows[index].single).filter(finite).sort((a, b) => a - b)
    const averages = indexes.flatMap((index) => lines.map((line) => rows[index][line.key])).filter(finite)
    if (singles.length === 0) return null

    const low = Math.min(singles[0], ...averages)
    const high = Math.max(quantile(singles, 0.98), ...averages)
    const ticks = niceTicks(low, high, 5)
    const domain = [ticks[0], ticks.at(-1)]
    const x = linearScale([start, Math.max(start + 1, rows.length - 1)], [margin.left, margin.left + plotWidth])
    const y = linearScale(domain, [plotBottom, margin.top])
    const clampY = (value) => y(Math.min(value, domain[1]))

    const normal = []
    const records = []
    for (const index of indexes) {
      const row = rows[index]
      if (!finite(row.single)) continue
      ;(row.records.single ? records : normal).push([x(index), clampY(row.single)])
    }

    const xTicks = niceTicks(start + 1, rows.length, narrow ? 3 : 6).filter(
      (tick) => tick >= start + 1 && tick <= rows.length && Number.isInteger(tick),
    )

    const ends = lines
      .map((line) => ({ line, value: rows.at(-1)[line.key] }))
      .filter((end) => finite(end.value))
      .map((end) => ({ ...end, y: y(end.value) }))
    const endY = spreadLabels(ends, 14)

    return {
      indexes,
      ticks,
      xTicks,
      x,
      y,
      clampY,
      domain,
      dots: dotsPath(normal),
      recordDots: dotsPath(records),
      paths: lines.map((line) => ({ line, d: linePath(indexes, rows, line.key, x, y) })),
      ends: ends.map((end, i) => ({ ...end, labelY: endY[i] })),
    }
  }, [rows, start, lines, margin.left, margin.top, plotWidth, plotBottom, narrow])

  function handlePointer(event) {
    const box = event.currentTarget.getBoundingClientRect()
    const px = event.clientX - box.left
    const span = Math.max(1, rows.length - 1 - start)
    const index = Math.round(start + ((px - margin.left) / plotWidth) * span)
    setHover(Math.min(rows.length - 1, Math.max(start, index)))
  }

  if (!chart) {
    return (
      <div ref={wrapperRef}>
        <p className="py-16 text-center text-sm text-muted-foreground">{t('chart.noValid')}</p>
      </div>
    )
  }

  const hoverRow = hover === null || hover >= rows.length ? null : rows[hover]
  const hoverX = hoverRow ? chart.x(hover) : 0
  const decimals = chart.ticks[1] - chart.ticks[0] < 1000 ? 1 : 0

  return (
    <div ref={wrapperRef} className="grid min-w-0 gap-2 overflow-hidden [&>*]:min-w-0">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label={t('chart.legend')}>
        <li className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-chart-dot" /> {t('chart.single')}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-record" /> {t('chart.record')}
        </li>
        {lines.map((line) => (
          <li key={line.key} className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded-full" style={{ background: line.color }} /> {line.label}
          </li>
        ))}
      </ul>

      <div className="relative" data-testid="progress-chart">
        <svg
          width={width}
          height={HEIGHT}
          className="block touch-none select-none"
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={t('chart.progressLabel')}
        >
          {chart.ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={margin.left}
                x2={margin.left + plotWidth}
                y1={chart.y(tick)}
                y2={chart.y(tick)}
                stroke="var(--chart-grid)"
                strokeWidth="1"
              />
              <text
                x={margin.left - 8}
                y={chart.y(tick)}
                dy="0.32em"
                textAnchor="end"
                className="fill-muted-foreground text-[11px] tabular-nums"
              >
                {formatMs(tick, { decimals })}
              </text>
            </g>
          ))}
          {chart.xTicks.map((tick) => (
            <text
              key={tick}
              x={chart.x(tick - 1)}
              y={plotBottom + 18}
              textAnchor="middle"
              className="fill-muted-foreground text-[11px] tabular-nums"
            >
              {tick}
            </text>
          ))}

          <path d={chart.dots} stroke="var(--chart-dot)" strokeWidth="4" strokeLinecap="round" fill="none" />
          {chart.paths.map(({ line, d }) => (
            <path
              key={line.key}
              d={d}
              stroke={line.color}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="none"
            />
          ))}
          <path d={chart.recordDots} stroke="var(--record)" strokeWidth="6" strokeLinecap="round" fill="none" />

          {!narrow &&
            chart.ends.map((end) => (
              <g key={end.line.key}>
                <line
                  x1={margin.left + plotWidth + 6}
                  x2={margin.left + plotWidth + 16}
                  y1={end.labelY}
                  y2={end.labelY}
                  stroke={end.line.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <text
                  x={margin.left + plotWidth + 20}
                  y={end.labelY}
                  dy="0.32em"
                  className="fill-foreground text-[11px] tabular-nums"
                >
                  {end.line.label} {formatMs(end.value)}
                </text>
              </g>
            ))}

          {hoverRow && (
            <g pointerEvents="none">
              <line x1={hoverX} x2={hoverX} y1={margin.top} y2={plotBottom} stroke="var(--muted-foreground)" strokeWidth="1" />
              {finite(hoverRow.single) && (
                <circle
                  cx={hoverX}
                  cy={chart.clampY(hoverRow.single)}
                  r="4"
                  fill={hoverRow.records.single ? 'var(--record)' : 'var(--muted-foreground)'}
                  stroke="var(--background)"
                  strokeWidth="2"
                />
              )}
              {lines.map((line) =>
                finite(hoverRow[line.key]) ? (
                  <circle
                    key={line.key}
                    cx={hoverX}
                    cy={chart.y(hoverRow[line.key])}
                    r="4"
                    fill={line.color}
                    stroke="var(--background)"
                    strokeWidth="2"
                  />
                ) : null,
              )}
            </g>
          )}
        </svg>

        {hoverRow && (
          <div
            className="pointer-events-none absolute top-2 z-10 grid min-w-36 gap-0.5 rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md tabular-nums"
            style={hoverX > width / 2 ? { right: width - hoverX + 12 } : { left: hoverX + 12 }}
            data-testid="chart-tooltip"
          >
            <span className="text-muted-foreground">
              #{hover + 1} · {formatDate(new Date(solves[hover].date), { dateStyle: 'short', timeStyle: 'short' })}
            </span>
            <span className="flex justify-between gap-4">
              <span>{t('chart.single')}</span>
              <span className={hoverRow.records.single ? 'font-semibold text-record' : 'font-medium'}>
                {formatSolve(solves[hover])}
              </span>
            </span>
            {lines.map((line) => (
              <span key={line.key} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="h-0.5 w-3 rounded-full" style={{ background: line.color }} />
                  {line.label}
                </span>
                <span className="font-medium">{formatMs(hoverRow[line.key])}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
