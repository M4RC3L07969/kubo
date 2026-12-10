import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ScrambleImage } from '@/components/scramble-image'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { eventName } from '@/lib/constants'
import { cn } from '@/lib/utils'

/**
 * Desenho pequeno do embaralhamento no canto da área do cronômetro. Um clique
 * (ou toque) abre o desenho grande. Fica fora da área de toque do cronômetro
 * (`data-no-timer`), então tocar nele não inicia a inspeção.
 */
export function ScramblePreview({ eventId, scramble, hidden, className }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        data-no-timer
        data-testid="scramble-preview"
        onClick={() => setOpen(true)}
        disabled={hidden || !scramble}
        aria-label={t('scramble.enlarge')}
        title={t('scramble.enlarge')}
        className={cn(
          'rounded-md p-1 transition-opacity hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
          hidden && 'pointer-events-none opacity-0',
          className,
        )}
      >
        <ScrambleImage eventId={eventId} scramble={scramble} className="size-full" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('scramble.drawing')}</DialogTitle>
            <DialogDescription>{eventName(eventId)}</DialogDescription>
          </DialogHeader>
          <ScrambleImage eventId={eventId} scramble={scramble} className="aspect-[3/2] w-full" />
          <p className="font-mono text-sm break-words whitespace-pre-line text-muted-foreground">{scramble}</p>
        </DialogContent>
      </Dialog>
    </>
  )
}
