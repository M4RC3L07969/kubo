import { Trash2 } from 'lucide-react'
import { useState } from 'react'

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
import { eventName } from '@/lib/constants'
import { describeSolve, formatMs } from '@/lib/time'

const DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'medium' })

/**
 * Detalhes de uma resolução: tempo, embaralhamento, data e inspeção,
 * com opção de mudar a penalidade ou apagar.
 */
export function SolveDialog({ solve, number, onClose, onPenalty, onDelete }) {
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
              Resolução {number} · {eventName(solve.event)} · {DATE_FORMAT.format(new Date(solve.date))}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 text-sm">
            <div>
              <p className="mb-1 text-muted-foreground">Embaralhamento</p>
              <p className="rounded-md bg-muted px-3 py-2 font-mono break-words">{solve.scramble || '-'}</p>
            </div>
            <p className="text-muted-foreground">
              Inspeção:{' '}
              <span className="text-foreground">
                {solve.inspectionMs === null ? 'desligada' : `${formatMs(solve.inspectionMs)} s`}
              </span>
            </p>
            <PenaltyButtons value={solve.penalty} onChange={(penalty) => onPenalty(solve.id, penalty)} />
          </div>

          <DialogFooter>
            {confirming ? (
              <>
                <Button variant="ghost" onClick={() => setConfirming(false)}>
                  Cancelar
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setConfirming(false)
                    onDelete(solve.id)
                  }}
                >
                  Apagar de vez
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={() => setConfirming(true)}>
                <Trash2 /> Apagar tempo
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  )
}
