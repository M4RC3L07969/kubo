import { ChevronLeft, ChevronRight, Copy, Check, Loader2, RotateCw } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Letra menor para embaralhamentos longos (4x4 em diante, Megaminx…). */
function sizeClass(scramble) {
  if (scramble.length <= 70) return 'text-lg sm:text-2xl'
  if (scramble.length <= 160) return 'text-base sm:text-lg'
  return 'text-sm sm:text-base'
}

/**
 * Embaralhamento atual com os botões de anterior/próximo. As quebras de linha
 * do embaralhamento (Megaminx) são mantidas.
 */
export function ScrambleBar({ scramble, loading, error, hasPrevious, disabled, onPrevious, onNext, onRetry }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)

  async function copy() {
    if (!scramble) return
    try {
      await navigator.clipboard.writeText(scramble)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="flex items-center gap-1 border-b px-2 py-3 sm:gap-2 sm:px-4" aria-label={t('scramble.label')}>
      <Button
        variant="ghost"
        size="icon"
        onClick={onPrevious}
        disabled={disabled || !hasPrevious}
        aria-label={t('scramble.previous')}
        title={t('scramble.previous')}
      >
        <ChevronLeft />
      </Button>

      <div className="flex min-h-16 flex-1 items-center justify-center text-center">
        {error ? (
          <div className="flex items-center gap-3 text-sm text-destructive">
            <span>{t(error)}</span>
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RotateCw /> {t('scramble.retry')}
            </Button>
          </div>
        ) : scramble ? (
          <p
            data-testid="scramble"
            className={cn(
              'font-mono leading-relaxed tracking-wide break-words whitespace-pre-line',
              sizeClass(scramble),
              loading && 'opacity-60',
            )}
          >
            {scramble}
          </p>
        ) : (
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="animate-spin" /> {t('scramble.loading')}
          </span>
        )}
      </div>

      <div className="flex items-center gap-0.5 sm:gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={copy}
          disabled={!scramble}
          aria-label={t('scramble.copy')}
          title={t('scramble.copy')}
        >
          {copied ? <Check /> : <Copy />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onNext}
          disabled={disabled || loading}
          aria-label={t('scramble.next')}
          title={t('scramble.next')}
        >
          {loading && scramble ? <Loader2 className="animate-spin" /> : <ChevronRight />}
        </Button>
      </div>
    </section>
  )
}
