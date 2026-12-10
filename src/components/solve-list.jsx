import { memo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatMs, formatSolve } from '@/lib/time'
import { cn } from '@/lib/utils'

const PAGE = 100

const AVERAGE_COLUMNS = [
  { key: 'mo3', label: 'mo3' },
  { key: 'ao5', label: 'ao5' },
  { key: 'ao12', label: 'ao12' },
  { key: 'ao100', label: 'ao100', minSolves: 100 },
]

function Value({ record, recordTitle, children }) {
  return (
    <span
      className={cn(record && 'font-semibold text-record')}
      title={record ? recordTitle : undefined}
      data-record={record ? 'true' : undefined}
    >
      {children}
    </span>
  )
}

/**
 * Lista de tempos da sessão, do mais novo para o mais antigo.
 * Tempo ou média que foi recorde no momento em que aconteceu aparece em vermelho.
 */
export const SolveList = memo(function SolveList({ solves, stats, onSelect }) {
  const { t } = useTranslation()
  const [limit, setLimit] = useState(PAGE)
  const columns = AVERAGE_COLUMNS.filter((column) => !column.minSolves || stats.count >= column.minSolves)

  if (solves.length === 0) {
    return (
      <p className="px-5 py-8 text-center text-sm text-muted-foreground">
        {t('list.empty')}
      </p>
    )
  }

  const indexes = []
  for (let i = solves.length - 1; i >= 0 && indexes.length < limit; i--) indexes.push(i)

  return (
    <div className="px-3 pb-3">
      <Table className="tabular-nums">
        <TableHeader className="sticky top-0 z-10 bg-background">
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8 w-10">#</TableHead>
            <TableHead className="h-8 text-right">{t('list.single')}</TableHead>
            {columns.map((column) => (
              <TableHead key={column.key} className="h-8 text-right">
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {indexes.map((index) => {
            const solve = solves[index]
            const row = stats.rows[index]
            return (
              <TableRow
                key={solve.id}
                data-testid="solve-row"
                className="cursor-pointer"
                onClick={() => onSelect(solve.id)}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') onSelect(solve.id)
                }}
              >
                <TableCell className="py-1.5 text-muted-foreground">{index + 1}</TableCell>
                <TableCell className="py-1.5 text-right">
                  <Value record={row.records.single} recordTitle={t('list.record')}>{formatSolve(solve)}</Value>
                </TableCell>
                {columns.map((column) => (
                  <TableCell key={column.key} className="py-1.5 text-right">
                    <Value record={row.records[column.key]} recordTitle={t('list.record')}>{formatMs(row[column.key])}</Value>
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      {solves.length > limit && (
        <div className="flex justify-center pt-2">
          <Button variant="ghost" size="sm" onClick={() => setLimit((value) => value + PAGE)}>
            {t('list.more', { count: solves.length - limit })}
          </Button>
        </div>
      )}
    </div>
  )
})
