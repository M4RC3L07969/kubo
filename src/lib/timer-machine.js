/**
 * Máquina de estados do cronômetro, no mesmo modelo do csTimer.
 *
 * Fases:
 * - `idle`        parado, mostrando o último tempo
 * - `arming`      espaço pressionado para começar a inspeção, esperando o tempo mínimo
 * - `armed`       pode soltar; soltar começa a inspeção
 * - `inspecting`  inspeção correndo
 * - `holding`     espaço pressionado, esperando o tempo mínimo (vermelho, ou amarelo na inspeção)
 * - `ready`       pode soltar (verde); soltar inicia a resolução
 * - `running`     resolução em andamento
 * - `stopped`     acabou de parar; espera soltar a tecla para voltar a `idle`
 *
 * A função é pura: recebe o estado e uma ação e devolve o próximo estado.
 * Quem chama cuida dos efeitos (temporizador do "segurar", salvar o tempo).
 * Quando uma resolução termina, o estado novo traz `result`.
 */

export const PHASE = {
  idle: 'idle',
  arming: 'arming',
  armed: 'armed',
  inspecting: 'inspecting',
  holding: 'holding',
  ready: 'ready',
  running: 'running',
  stopped: 'stopped',
}

export const initialTimerState = {
  phase: PHASE.idle,
  inspectionStart: null,
  startTime: null,
  inspectionMs: null,
  result: null,
}

/**
 * @typedef {{ type: 'press', now: number, useInspection: boolean }
 *   | { type: 'release', now: number }
 *   | { type: 'holdComplete' }
 *   | { type: 'stopKey', now: number }
 *   | { type: 'cancel', now: number }
 *   | { type: 'abortHold' }} TimerAction
 *
 * `press`/`release` = barra de espaço (ou toque na tela).
 * `stopKey` = qualquer outra tecla durante a resolução (para sem esperar soltar).
 * `cancel` = Esc: antes de começar, volta ao início; durante a resolução, para com DNF.
 * `abortHold` = a janela perdeu o foco com a tecla pressionada: desfaz o "segurar"
 * sem iniciar a resolução (a inspeção, se estiver correndo, continua).
 */

/**
 * @param {typeof initialTimerState} state
 * @param {TimerAction} action
 * @returns {typeof initialTimerState}
 */
export function timerTransition(state, action) {
  const { phase } = state

  if (phase === PHASE.running && action.type === 'press') {
    return finish(state, action.now, { forcedDnf: false, next: PHASE.stopped })
  }
  if (phase === PHASE.running && action.type === 'stopKey') {
    return finish(state, action.now, { forcedDnf: false, next: PHASE.idle })
  }

  switch (action.type) {
    case 'press':
      if (phase === PHASE.idle) {
        return action.useInspection
          ? { ...initialTimerState, phase: PHASE.arming }
          : { ...initialTimerState, phase: PHASE.holding }
      }
      if (phase === PHASE.inspecting) return { ...state, phase: PHASE.holding }
      return state

    case 'release':
      if (phase === PHASE.arming) return { ...initialTimerState }
      if (phase === PHASE.armed) {
        return { ...state, phase: PHASE.inspecting, inspectionStart: action.now }
      }
      if (phase === PHASE.holding) {
        return { ...state, phase: state.inspectionStart === null ? PHASE.idle : PHASE.inspecting }
      }
      if (phase === PHASE.ready) {
        return {
          ...state,
          phase: PHASE.running,
          startTime: action.now,
          inspectionMs: state.inspectionStart === null ? null : action.now - state.inspectionStart,
        }
      }
      if (phase === PHASE.stopped) return { ...state, phase: PHASE.idle, result: null }
      return state

    case 'holdComplete':
      if (phase === PHASE.arming) return { ...state, phase: PHASE.armed }
      return phase === PHASE.holding ? { ...state, phase: PHASE.ready } : state

    case 'abortHold':
      if (phase === PHASE.arming || phase === PHASE.armed) return { ...initialTimerState }
      if (phase === PHASE.holding || phase === PHASE.ready) {
        return { ...state, phase: state.inspectionStart === null ? PHASE.idle : PHASE.inspecting }
      }
      return state

    case 'cancel':
      if (phase === PHASE.running) {
        return finish(state, action.now, { forcedDnf: true, next: PHASE.idle })
      }
      if ([PHASE.arming, PHASE.armed, PHASE.inspecting, PHASE.holding, PHASE.ready].includes(phase)) {
        return { ...initialTimerState }
      }
      return state

    default:
      return state
  }
}

function finish(state, now, { forcedDnf, next }) {
  return {
    ...state,
    phase: next,
    result: {
      ms: Math.max(0, now - state.startTime),
      inspectionMs: state.inspectionMs,
      forcedDnf,
    },
  }
}

/** Fases em que a inspeção está correndo e o mostrador exibe a contagem dela. */
export function isInspectionPhase(state) {
  return (
    state.inspectionStart !== null &&
    [PHASE.inspecting, PHASE.holding, PHASE.ready].includes(state.phase)
  )
}
