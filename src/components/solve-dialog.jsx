import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PenaltyButtons } from '@/components/penalty-buttons'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatDate } from '@/i18n'
import { eventName } from '@/lib/constants'
import { describeSolve, formatMs } from '@/lib/time'

/**
 * Detalhes de uma resolução: tempo, embaralhamento, data e inspeção,
 * com opção de mudar a penalidade ou apagar.
 */
export function SolveDialog({ solve, number, onClose, onPenalty, onDelete }) {
  const { t } = useTranslation()
  const [confirming, setConfirming] = useState(false)

  return (
    <Dialog
      open={Boolean(solve)}
      onOpenChange={(open) => {
        if (!open) {
          setConfirming(false)
          onClose()
        }
      }}
    >
      {solve && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-timer text-3xl tabular-nums">{describeSolve(solve)}</DialogTitle>
            <DialogDescription>
              {t('solve.title', {
                number,
                event: eventName(solve.event),
                date: formatDate(new Date(solve.date), { dateStyle: 'short', timeStyle: 'medium' }),
              })}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 text-sm">
            <div>
              <p className="mb-1 text-muted-foreground">{t('solve.scramble')}</p>
              <p className="rounded-md bg-muted px-3 py-2 font-mono break-words">{solve.scramble || '-'}</p>
            </div>
            <p className="text-muted-foreground">
              {t('solve.inspection')}{' '}
              <span className="text-foreground">
                {solve.inspectionMs === null ? t('solve.inspectionOff') : `${formatMs(solve.inspectionMs)} s`}
              </span>
            </p>
            <PenaltyButtons value={solve.penalty} onChange={(penalty) => onPenalty(solve.id, penalty)} />
          </div>

          <DialogFooter>
            {confirming ? (
              <>
                <Button variant="ghost" onClick={() => setConfirming(false)}>
                  {t('solve.cancel')}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setConfirming(false)
                    onDelete(solve.id)
                  }}
                >
                  {t('solve.deleteConfirm')}
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={() => setConfirming(true)}>
                <Trash2 /> {t('solve.delete')}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  )
}
