import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { DistributionChart } from '@/components/distribution-chart'
import { ProgressChart } from '@/components/progress-chart'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { eventName } from '@/lib/constants'
import { distribution } from '@/lib/stats'
import { cn } from '@/lib/utils'

function rangeOptions(count, t) {
  const options = []
  if (count > 100) options.push({ id: 100, label: t('chart.last100') })
  if (count > 1000) options.push({ id: 1000, label: t('chart.last1000') })
  options.push({ id: 'all', label: t('chart.all') })
  return options
}

function Segmented({ items, value, onChange, label }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex rounded-md bg-muted p-0.5">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={value === item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            'rounded px-3 py-1 text-sm text-muted-foreground transition-colors',
            value === item.id && 'bg-background text-foreground shadow-sm',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

/**
 * Gráficos da sessão: evolução dos tempos e distribuição por faixa. O trecho
 * escolhido (últimos 100, últimos 1000 ou todos) vale para os dois.
 */
export function ChartDialog({ open, onOpenChange, session, stats }) {
  const { t } = useTranslation()
  const [tab, setTab] = useState('progress')
  const [range, setRange] = useState(100)
  const count = session.solves.length
  const options = rangeOptions(count, t)
  const tabs = [
    { id: 'progress', label: t('chart.progress') },
    { id: 'distribution', label: t('chart.distribution') },
  ]
  const active = options.some((option) => option.id === range) ? range : 'all'
  const start = active === 'all' ? 0 : Math.max(0, count - active)

  const histogram = useMemo(
    () => distribution(stats.rows.slice(start).map((row) => row.single)),
    [stats.rows, start],
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] grid-cols-[minmax(0,1fr)] overflow-y-auto sm:max-w-4xl" data-testid="chart-dialog">
        <DialogHeader>
          <DialogTitle>{t('chart.title')}</DialogTitle>
          <DialogDescription>
            {t('chart.description', {
              session: session.name,
              event: eventName(session.event),
              from: count === 0 ? 0 : start + 1,
              to: count,
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Segmented items={tabs} value={tab} onChange={setTab} label={t('chart.tabs')} />
          {options.length > 1 && <Segmented items={options} value={active} onChange={setRange} label={t('chart.range')} />}
        </div>

        {count === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">{t('chart.empty')}</p>
        ) : tab === 'progress' ? (
          <ProgressChart solves={session.solves} rows={stats.rows} start={start} />
        ) : (
          <DistributionChart data={histogram} />
        )}

        <div className="flex justify-end">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t('chart.close')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
