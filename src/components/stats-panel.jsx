import { memo } from 'react'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatMs } from '@/lib/time'

const ROWS = [
  { key: 'single', label: 'tempo' },
  { key: 'mo3', label: 'mo3' },
  { key: 'ao5', label: 'ao5' },
  { key: 'ao12', label: 'ao12' },
  { key: 'ao100', label: 'ao100', minSolves: 100 },
]

/**
 * Quadro "atual / melhor" da sessão. O ao100 só aparece a partir de 100 tempos.
 */
export const StatsPanel = memo(function StatsPanel({ stats }) {
  const rows = ROWS.filter((row) => !row.minSolves || stats.count >= row.minSolves)

  return (
    <div className="px-3 pt-3">
      <Table className="tabular-nums">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8" />
            <TableHead className="h-8 text-right">atual</TableHead>
            <TableHead className="h-8 text-right">melhor</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.key} className="hover:bg-transparent">
              <TableCell className="py-1.5 font-medium text-muted-foreground">{row.label}</TableCell>
              <TableCell className="py-1.5 text-right">{formatMs(stats.current[row.key])}</TableCell>
              <TableCell className="py-1.5 text-right">{formatMs(stats.best[row.key])}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="mt-2 flex justify-between px-2 text-xs text-muted-foreground tabular-nums">
        <span>
          resolvidos: {stats.validCount}/{stats.count}
        </span>
        <span>média: {formatMs(stats.sessionMean)}</span>
      </p>
    </div>
  )
})
