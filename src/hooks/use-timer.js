import { useCallback, useEffect, useRef, useState } from 'react'

import { HOLD_MS, INSPECTION_HOLD_MS } from '@/lib/constants'
import { inspectionWarning } from '@/lib/inspection'
import { initialTimerState, isInspectionPhase, PHASE, timerTransition } from '@/lib/timer-machine'

const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'])
const ANIMATED_PHASES = new Set([PHASE.running, PHASE.inspecting, PHASE.holding, PHASE.ready])

function isTypingTarget(target) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  )
}

const CONTROLS = 'button, a, input, select, textarea, label, [role="switch"], [role="combobox"], [role="button"], [data-no-timer]'

function startsOnControl(event) {
  return event.target instanceof Element && Boolean(event.target.closest(CONTROLS))
}

function overlayIsOpen() {
  return Boolean(
    document.querySelector('[role="dialog"], [data-radix-popper-content-wrapper]'),
  )
}

/**
 * Liga a máquina de estados do cronômetro ao teclado, ao toque e ao relógio.
 *
 * - Barra de espaço: segurar `holdMs` (0,3 s por padrão) e soltar para começar; apertar para parar.
 * - Com inspeção: segurar 0,1 s e soltar começa a inspeção; depois, segurar `holdMs` e soltar começa o tempo.
 * - Esc cancela antes de começar; durante a resolução, registra DNF.
 * - Na tela de toque, a área do cronômetro funciona como a barra de espaço
 *   (tocar em botões não conta); com o tempo correndo, tocar em qualquer
 *   lugar da tela para.
 * - Teclas são ignoradas enquanto uma janela ou lista de opções estiver aberta.
 *
 * Com `enabled` falso (tempo digitado ou timer físico), o teclado e o toque
 * não mexem no cronômetro.
 *
 * @param {{
 *   enabled?: boolean,
 *   holdMs?: number,
 *   useInspection: boolean,
 *   onSolve: (result: { ms: number, inspectionMs: number|null, forcedDnf: boolean }) => void,
 *   onInspectionWarning?: (warning: '8s'|'12s') => void,
 * }} options
 */
export function useTimer({ enabled = true, holdMs = HOLD_MS, useInspection, onSolve, onInspectionWarning }) {
  const [state, setState] = useState(initialTimerState)
  const [now, setNow] = useState(() => performance.now())
  const stateRef = useRef(initialTimerState)
  const optionsRef = useRef({ enabled, holdMs, useInspection, onSolve, onInspectionWarning })
  const lastWarningRef = useRef(null)

  useEffect(() => {
    optionsRef.current = { enabled, holdMs, useInspection, onSolve, onInspectionWarning }
  })

  const dispatch = useCallback((action) => {
    const previous = stateRef.current
    const next = timerTransition(previous, action)
    if (next === previous) return
    stateRef.current = next
    setState(next)
    setNow(performance.now())
    if (previous.phase === PHASE.running && next.phase !== PHASE.running && next.result) {
      optionsRef.current.onSolve(next.result)
    }
    if (next.phase === PHASE.arming || next.phase === PHASE.idle) lastWarningRef.current = null
  }, [])

  const press = useCallback(() => {
    dispatch({
      type: 'press',
      now: performance.now(),
      useInspection: optionsRef.current.useInspection,
    })
  }, [dispatch])

  const release = useCallback(() => {
    dispatch({ type: 'release', now: performance.now() })
  }, [dispatch])

  useEffect(() => {
    if (state.phase !== PHASE.holding && state.phase !== PHASE.arming) return undefined
    const wait = state.phase === PHASE.arming ? INSPECTION_HOLD_MS : optionsRef.current.holdMs
    const id = setTimeout(() => dispatch({ type: 'holdComplete' }), wait)
    return () => clearTimeout(id)
  }, [state.phase, dispatch])

  useEffect(() => {
    if (!ANIMATED_PHASES.has(state.phase)) return undefined
    let frame = 0
    const tick = () => {
      const current = performance.now()
      setNow(current)
      const timer = stateRef.current
      if (isInspectionPhase(timer)) {
        const warning = inspectionWarning(current - timer.inspectionStart)
        if (warning && warning !== lastWarningRef.current) {
          lastWarningRef.current = warning
          optionsRef.current.onInspectionWarning?.(warning)
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [state.phase])

  useEffect(() => {
    function onKeyDown(event) {
      if (!optionsRef.current.enabled || isTypingTarget(event.target) || overlayIsOpen()) return
      const phase = stateRef.current.phase

      if (event.code === 'Space') {
        event.preventDefault()
        event.stopPropagation()
        if (!event.repeat) press()
        return
      }
      if (event.key === 'Escape') {
        dispatch({ type: 'cancel', now: performance.now() })
        return
      }
      if (phase === PHASE.running && !MODIFIER_KEYS.has(event.key)) {
        event.preventDefault()
        dispatch({ type: 'stopKey', now: performance.now() })
      }
    }

    function onKeyUp(event) {
      if (!optionsRef.current.enabled || event.code !== 'Space' || isTypingTarget(event.target) || overlayIsOpen()) return
      event.preventDefault()
      event.stopPropagation()
      release()
    }

    function onBlur() {
      dispatch({ type: 'abortHold' })
    }

    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('keyup', onKeyUp, true)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('keyup', onKeyUp, true)
      window.removeEventListener('blur', onBlur)
    }
  }, [dispatch, press, release])

  const touchActive = useRef(false)

  useEffect(() => {
    if (state.phase !== PHASE.running) return undefined
    function onTouchAnywhere(event) {
      if (event.pointerType !== 'touch' || overlayIsOpen()) return
      event.preventDefault()
      touchActive.current = true
      press()
    }
    window.addEventListener('pointerdown', onTouchAnywhere, true)
    return () => window.removeEventListener('pointerdown', onTouchAnywhere, true)
  }, [state.phase, press])

  useEffect(() => {
    function onTouchEnd(event) {
      if (event.pointerType !== 'touch' || !touchActive.current) return
      touchActive.current = false
      release()
    }
    function onTouchCancel(event) {
      if (event.pointerType !== 'touch' || !touchActive.current) return
      touchActive.current = false
      dispatch({ type: 'abortHold' })
    }
    window.addEventListener('pointerup', onTouchEnd)
    window.addEventListener('pointercancel', onTouchCancel)
    return () => {
      window.removeEventListener('pointerup', onTouchEnd)
      window.removeEventListener('pointercancel', onTouchCancel)
    }
  }, [dispatch, release])

  const cancel = useCallback(() => {
    dispatch({ type: 'cancel', now: performance.now() })
  }, [dispatch])

  const touchHandlers = {
    onPointerDown(event) {
      if (!optionsRef.current.enabled || event.pointerType !== 'touch' || startsOnControl(event) || overlayIsOpen()) return
      if (stateRef.current.phase === PHASE.running) return
      event.preventDefault()
      touchActive.current = true
      press()
    },
  }

  return { state, now, touchHandlers, cancel }
}
