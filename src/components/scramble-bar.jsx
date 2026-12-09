import { ChevronLeft, ChevronRight, Copy, Check, Loader2, RotateCw } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * Embaralhamento atual com os botões de anterior/próximo.
 */
export function ScrambleBar({ scramble, eventId, loading, error, hasPrevious, disabled, onPrevious, onNext, onRetry }) {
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
    <section className="flex items-center gap-2 border-b px-3 py-3 sm:px-4" aria-label="Embaralhamento">
      <Button
        variant="ghost"
        size="icon"
        onClick={onPrevious}
        disabled={disabled || !hasPrevious}
        aria-label="Embaralhamento anterior"
        title="Embaralhamento anterior"
      >
        <ChevronLeft />
      </Button>

      <div className="flex min-h-16 flex-1 items-center justify-center text-center">
        {error ? (
          <div className="flex items-center gap-3 text-sm text-destructive">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RotateCw /> Tentar de novo
            </Button>
          </div>
        ) : scramble ? (
          <p
            data-testid="scramble"
            className={cn(
              'font-mono leading-relaxed tracking-wide break-words',
              eventId === '444' ? 'text-base sm:text-lg' : 'text-lg sm:text-2xl',
              loading && 'opacity-60',
            )}
          >
            {scramble}
          </p>
        ) : (
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="animate-spin" /> Gerando embaralhamento…
          </span>
        )}
      </div>

      <div className="flex flex-col items-center gap-1 sm:flex-row">
        <Button
          variant="ghost"
          size="icon"
          onClick={copy}
          disabled={!scramble}
          aria-label="Copiar embaralhamento"
          title="Copiar embaralhamento"
        >
          {copied ? <Check /> : <Copy />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onNext}
          disabled={disabled || loading}
          aria-label="Próximo embaralhamento"
          title="Próximo embaralhamento"
        >
          {loading && scramble ? <Loader2 className="animate-spin" /> : <ChevronRight />}
        </Button>
      </div>
    </section>
  )
}
