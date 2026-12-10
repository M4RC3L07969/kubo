import { ChartLine } from 'lucide-react'
import { memo } from 'react'

import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { STAT_DEFS } from '@/lib/stats'
import { formatMs } from '@/lib/time'

const ROWS = [{ key: 'single', label: 'tempo' }, ...STAT_DEFS]

function StatButton({ value, onClick, testId, label }) {
  if (value === null) return <span className="px-1.5">-</span>
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testId}
      aria-label={label}
      className="rounded px-1.5 py-0.5 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {formatMs(value)}
    </button>
  )
}

/**
 * Quadro "atual / melhor" da sessão. ao50, ao100 e ao1000 só aparecem a
 * partir de 50, 100 e 1000 tempos. Clicar num número abre os tempos que o
 * formam: `onOpen({ key, index, kind })`, com `kind` = `current` ou `best`.
 * O botão "Gráfico" chama `onOpenChart`.
 */
export const StatsPanel = memo(function StatsPanel({ stats, onOpen, onOpenChart }) {
  const rows = ROWS.filter((row) => !row.minSolves || stats.count >= row.minSolves)
  const lastIndex = stats.count - 1

  return (
    <div className="px-3 pt-3">
      <Table className="tabular-nums">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8 px-0">
              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={onOpenChart} data-testid="open-chart">
                <ChartLine /> Gráfico
              </Button>
            </TableHead>
            <TableHead className="h-8 text-right">atual</TableHead>
            <TableHead className="h-8 text-right">melhor</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.key} className="hover:bg-transparent">
              <TableCell className="py-1 font-medium text-muted-foreground">{row.label}</TableCell>
              <TableCell className="py-1 text-right">
                <StatButton
                  value={stats.current[row.key]}
                  testId={`stat-current-${row.key}`}
                  label={`Ver ${row.label} atual`}
                  onClick={() => onOpen({ key: row.key, index: lastIndex, kind: 'current' })}
                />
              </TableCell>
              <TableCell className="py-1 text-right">
                <StatButton
                  value={stats.best[row.key]}
                  testId={`stat-best-${row.key}`}
                  label={`Ver melhor ${row.label}`}
                  onClick={() => onOpen({ key: row.key, index: stats.bestIndex[row.key], kind: 'best' })}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="mt-2 flex flex-wrap justify-between gap-x-3 px-2 text-xs text-muted-foreground tabular-nums">
        <span>
          resolvidos: {stats.validCount}/{stats.count}
        </span>
        <span>média: {formatMs(stats.sessionMean)}</span>
        <span title="Desvio padrão: o quanto seus tempos variam. Quanto menor, mais constante.">
          σ: {formatMs(stats.sigma)}
        </span>
      </p>
    </div>
  )
})
