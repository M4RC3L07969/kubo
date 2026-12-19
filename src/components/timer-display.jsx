import { useTranslation } from 'react-i18next'

import { inspectionLabel, inspectionWarning } from '@/lib/inspection'
import { formatMs, formatSolve } from '@/lib/time'
import { isInspectionPhase, PHASE } from '@/lib/timer-machine'
import { cn } from '@/lib/utils'

const RUNNING_DECIMALS = { hundredths: 2, tenths: 1 }

function displayFor(state, now, settings, lastSolve, t) {
  const { phase } = state

  if (phase === PHASE.arming || phase === PHASE.armed) {
    return { text: inspectionLabel(0, settings.inspectionDirection), tone: phase === PHASE.armed ? 'ready' : 'hold' }
  }

  if (isInspectionPhase(state)) {
    const elapsed = now - state.inspectionStart
    const tone = phase === PHASE.ready ? 'ready' : phase === PHASE.holding ? 'inspectHold' : 'hold'
    return {
      text: inspectionLabel(elapsed, settings.inspectionDirection),
      tone,
      warning: inspectionWarning(elapsed),
    }
  }

  if (phase === PHASE.holding) return { text: '0.00', tone: 'hold' }
  if (phase === PHASE.ready) return { text: '0.00', tone: 'ready' }

  if (phase === PHASE.running) {
    if (settings.runningDisplay === 'hidden') return { text: t('timer.running'), tone: 'muted', small: true }
    return {
      text: formatMs(now - state.startTime, { decimals: RUNNING_DECIMALS[settings.runningDisplay] }),
      tone: 'default',
    }
  }

  return { text: lastSolve ? formatSolve(lastSolve) : '0.00', tone: 'default' }
}

const TONE_CLASS = {
  default: 'text-foreground',
  hold: 'text-timer-hold',
  inspectHold: 'text-timer-inspect-hold',
  ready: 'text-timer-ready',
  muted: 'text-muted-foreground',
}

/**
 * Mostrador grande do cronômetro. As cores seguem o csTimer:
 * vermelho segurando, amarelo segurando na inspeção, verde pode soltar.
 */
export function TimerDisplay({ state, now, settings, lastSolve }) {
  const { t } = useTranslation()
  const { text, tone, warning, small } = displayFor(state, now, settings, lastSolve, t)

  return (
    <div className="relative flex flex-col items-center select-none" aria-live="off">
      <div
        className={cn(
          'font-timer leading-none font-semibold tabular-nums tracking-tight transition-colors duration-75',
          small ? 'text-5xl sm:text-7xl' : 'text-7xl sm:text-9xl lg:text-[10rem]',
          TONE_CLASS[tone],
        )}
        data-testid="timer-display"
      >
        {text}
      </div>
      <div className="mt-3 h-8 text-2xl font-semibold text-timer-hold" aria-live="assertive">
        {warning ? `${warning.replace('s', '')} s!` : ''}
      </div>
    </div>
  )
}
