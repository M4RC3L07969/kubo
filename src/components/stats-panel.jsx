import { ChartLine } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { STAT_DEFS } from '@/lib/stats'
import { formatMs } from '@/lib/time'

const ROWS = [{ key: 'single' }, ...STAT_DEFS]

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
  const { t } = useTranslation()
  const rows = ROWS.filter((row) => !row.minSolves || stats.count >= row.minSolves)
  const lastIndex = stats.count - 1

  return (
    <div className="px-3 pt-3">
      <Table className="tabular-nums">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8 px-0">
              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={onOpenChart} data-testid="open-chart">
                <ChartLine /> {t('stats.chart')}
              </Button>
            </TableHead>
            <TableHead className="h-8 text-right">{t('stats.current')}</TableHead>
            <TableHead className="h-8 text-right">{t('stats.best')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.key} className="hover:bg-transparent">
              <TableCell className="py-1 font-medium text-muted-foreground">{row.label ?? t('stats.single')}</TableCell>
              <TableCell className="py-1 text-right">
                <StatButton
                  value={stats.current[row.key]}
                  testId={`stat-current-${row.key}`}
                  label={t('stats.viewCurrent', { label: row.label ?? t('stats.single') })}
                  onClick={() => onOpen({ key: row.key, index: lastIndex, kind: 'current' })}
                />
              </TableCell>
              <TableCell className="py-1 text-right">
                <StatButton
                  value={stats.best[row.key]}
                  testId={`stat-best-${row.key}`}
                  label={t('stats.viewBest', { label: row.label ?? t('stats.single') })}
                  onClick={() => onOpen({ key: row.key, index: stats.bestIndex[row.key], kind: 'best' })}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="mt-2 flex flex-wrap justify-between gap-x-3 px-2 text-xs text-muted-foreground tabular-nums">
        <span>{t('stats.solved', { valid: stats.validCount, total: stats.count })}</span>
        <span>{t('stats.mean', { value: formatMs(stats.sessionMean) })}</span>
        <span title={t('stats.sigmaHint')}>{t('stats.sigma', { value: formatMs(stats.sigma) })}</span>
      </p>
    </div>
  )
})
