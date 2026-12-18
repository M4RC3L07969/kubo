import { Bluetooth, Cable, Unplug } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { EXTERNAL_PHASE } from '@/lib/external-timer'
import { formatMs, formatSolve } from '@/lib/time'
import { cn } from '@/lib/utils'

const RUNNING_DECIMALS = { hundredths: 2, tenths: 1 }

const TONE = {
  [EXTERNAL_PHASE.hands]: 'text-timer-hold',
  [EXTERNAL_PHASE.ready]: 'text-timer-ready',
}

function useNow(active) {
  const [now, setNow] = useState(() => performance.now())
  useEffect(() => {
    if (!active) return undefined
    let frame = 0
    const tick = () => {
      setNow(performance.now())
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active])
  return now
}

function displayText(timer, now, settings, lastSolve, t) {
  if (timer.phase === EXTERNAL_PHASE.running) {
    if (settings.runningDisplay === 'hidden') return t('timer.running')
    return formatMs(Math.max(0, now - timer.startedAt), { decimals: RUNNING_DECIMALS[settings.runningDisplay] })
  }
  if (timer.phase === EXTERNAL_PHASE.stopped) return formatMs(timer.ms)
  if (timer.phase === EXTERNAL_PHASE.idle && lastSolve) return formatSolve(lastSolve)
  return '0.00'
}

/**
 * Timer físico ligado ao kubo: o botão de conectar, como está a conexão e o
 * tempo do timer (enquanto corre, o kubo conta junto; ao parar, vale o tempo
 * do timer).
 *
 * @param {{
 *   kind: 'stackmat' | 'gan',
 *   controller: { status: string, timer: object, devices?: MediaDeviceInfo[], connect: (deviceId?: string) => void, disconnect: () => void },
 *   settings: object,
 *   lastSolve: object | null,
 * }} props
 */
export function ExternalTimerPanel({ kind, controller, settings, lastSolve }) {
  const { t } = useTranslation()
  const { status, timer, devices = [], connect, disconnect } = controller
  const [deviceId, setDeviceId] = useState('')
  const now = useNow(timer.phase === EXTERNAL_PHASE.running)
  const connected = status === 'connected' || status === 'waiting'
  const Icon = kind === 'gan' ? Bluetooth : Cable

  return (
    <div className="flex flex-col items-center gap-4" data-no-timer>
      <div
        className={cn(
          'font-timer text-7xl leading-none font-semibold tracking-tight tabular-nums sm:text-9xl lg:text-[10rem]',
          TONE[timer.phase] ?? 'text-foreground',
        )}
        data-testid="timer-display"
      >
        {displayText(timer, now, settings, lastSolve, t)}
      </div>

      <p className="text-center text-sm text-muted-foreground" data-testid="external-status" aria-live="polite">
        {t(`timerInput.${kind}.status.${status}`)}
      </p>

      {timer.phase !== EXTERNAL_PHASE.running && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {kind === 'stackmat' && devices.length > 1 && (
            <Select
              value={deviceId}
              onValueChange={(value) => {
                setDeviceId(value)
                connect(value)
              }}
            >
              <SelectTrigger className="w-56" aria-label={t('timerInput.stackmat.device')}>
                <SelectValue placeholder={t('timerInput.stackmat.device')} />
              </SelectTrigger>
              <SelectContent>
                {devices.map((device, index) => (
                  <SelectItem key={device.deviceId || index} value={device.deviceId || `device-${index}`}>
                    {device.label || t('timerInput.stackmat.unnamedDevice', { n: index + 1 })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {connected ? (
            <Button variant="outline" onClick={disconnect} data-testid="external-disconnect">
              <Unplug /> {t('timerInput.disconnect')}
            </Button>
          ) : (
            <Button onClick={() => connect(deviceId || undefined)} disabled={status === 'connecting'} data-testid="external-connect">
              <Icon /> {t(`timerInput.${kind}.connect`)}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
