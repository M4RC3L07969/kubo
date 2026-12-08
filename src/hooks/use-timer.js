import { useCallback, useEffect, useRef, useState } from 'react'

import { HOLD_MS } from '@/lib/constants'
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

function overlayIsOpen() {
  return Boolean(
    document.querySelector('[role="dialog"], [data-radix-popper-content-wrapper]'),
  )
}

/**
 * Liga a máquina de estados do cronômetro ao teclado, ao toque e ao relógio.
 *
 * - Barra de espaço: segurar 0,3 s e soltar para começar; apertar para parar.
 * - Com inspeção: o primeiro toque começa a inspeção; depois, segurar e soltar.
 * - Esc cancela antes de começar; durante a resolução, registra DNF.
 * - Na tela de toque, o painel do cronômetro funciona como a barra de espaço.
 * - Teclas são ignoradas enquanto uma janela ou lista de opções estiver aberta.
 *
 * @param {{
 *   useInspection: boolean,
 *   onSolve: (result: { ms: number, inspectionMs: number|null, forcedDnf: boolean }) => void,
 *   onInspectionWarning?: (warning: '8s'|'12s') => void,
 * }} options
 */
export function useTimer({ useInspection, onSolve, onInspectionWarning }) {
  const [state, setState] = useState(initialTimerState)
  const [now, setNow] = useState(() => performance.now())
  const stateRef = useRef(initialTimerState)
  const optionsRef = useRef({ useInspection, onSolve, onInspectionWarning })
  const lastWarningRef = useRef(null)

  useEffect(() => {
    optionsRef.current = { useInspection, onSolve, onInspectionWarning }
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
    if (state.phase !== PHASE.holding) return undefined
    const id = setTimeout(() => dispatch({ type: 'holdComplete' }), HOLD_MS)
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
      if (isTypingTarget(event.target) || overlayIsOpen()) return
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
      if (event.code !== 'Space' || isTypingTarget(event.target) || overlayIsOpen()) return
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

  const touchHandlers = {
    onPointerDown(event) {
      if (event.pointerType !== 'touch') return
      event.preventDefault()
      press()
    },
    onPointerUp(event) {
      if (event.pointerType !== 'touch') return
      event.preventDefault()
      release()
    },
    onPointerCancel(event) {
      if (event.pointerType === 'touch') dispatch({ type: 'abortHold' })
    },
  }

  return { state, now, touchHandlers }
}
