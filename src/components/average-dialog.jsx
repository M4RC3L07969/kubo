import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { eventName } from '@/lib/constants'
import { formatAverageText } from '@/lib/share'
import { formatMs, formatSolve } from '@/lib/time'
import { cn } from '@/lib/utils'

/**
 * Mostra os tempos que formam uma média (descartados entre parênteses) e
 * permite copiar tudo como texto. Clicar num tempo abre os detalhes dele.
 */
export function AverageDialog({ detail, kind, eventId, onClose, onSelectSolve }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(formatAverageText(detail, { eventLabel: eventName(eventId) }))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Dialog open={Boolean(detail)} onOpenChange={(open) => !open && onClose()}>
      {detail && (
        <DialogContent className="max-h-[85vh] grid-rows-[auto_minmax(0,1fr)_auto]" data-testid="average-dialog">
          <DialogHeader>
            <DialogTitle className="font-timer text-3xl tabular-nums">
              {detail.label}: {formatMs(detail.value)}
            </DialogTitle>
            <DialogDescription>
              {kind === 'best' ? t('average.best') : t('average.current')} · {eventName(eventId)} ·{' '}
              {t('average.range', { from: detail.start + 1, to: detail.end + 1 })}
              {detail.sigma !== null && ` · σ = ${formatMs(detail.sigma)}`}
            </DialogDescription>
          </DialogHeader>

          <ol className="-mx-2 overflow-y-auto text-sm tabular-nums">
            {detail.items.map((item) => (
              <li key={item.solve.id ?? item.index}>
                <button
                  type="button"
                  data-testid="average-item"
                  data-trimmed={item.trimmed ? 'true' : undefined}
                  onClick={() => onSelectSolve(item.solve.id)}
                  className="flex w-full gap-3 rounded px-2 py-1.5 text-left hover:bg-muted"
                >
                  <span className="w-10 shrink-0 text-muted-foreground">{item.index + 1}.</span>
                  <span className={cn('w-20 shrink-0 font-medium', item.trimmed && 'text-muted-foreground')}>
                    {item.trimmed ? `(${formatSolve(item.solve)})` : formatSolve(item.solve)}
                  </span>
                  <span className="min-w-0 font-mono text-xs leading-5 break-words text-muted-foreground">
                    {item.solve.scramble}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <DialogFooter>
            <Button variant="outline" onClick={copy} data-testid="copy-average">
              {copied ? <Check /> : <Copy />} {copied ? t('average.copied') : t('average.copy')}
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  )
}
