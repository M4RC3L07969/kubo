/**
 * Estado de um timer físico ligado ao kubo (pelo cabo ou por Bluetooth), a
 * partir do que ele manda. Cada função recebe o estado anterior e a mensagem
 * e devolve o novo estado e, quando uma resolução termina, o tempo (`solveMs`)
 * para salvar. Um tempo só é salvo se o kubo viu o timer correndo antes de
 * parar: ao ligar, o tempo que já estava no visor não vira resolução.
 *
 * Fases: `idle` (zerado), `hands` (mãos no timer), `ready` (luz verde),
 * `running`, `stopped` (mostrando o último tempo).
 */

export const EXTERNAL_PHASE = {
  idle: 'idle',
  hands: 'hands',
  ready: 'ready',
  running: 'running',
  stopped: 'stopped',
}

/** Estado inicial: `ms` é o tempo do visor; `startedAt` é quando começou a correr (relógio do kubo). */
export const initialExternalState = { phase: EXTERNAL_PHASE.idle, ms: 0, startedAt: null, sawRunning: false }

/**
 * Timer com fio: cada pacote traz o estado e o tempo do visor.
 *
 * @param {typeof initialExternalState} state
 * @param {{ status: string, ms: number }} packet
 * @param {number} now relógio do kubo (`performance.now()`)
 * @returns {{ state: typeof initialExternalState, solveMs: number | null }}
 */
export function stackmatTransition(state, packet, now) {
  const { status, ms } = packet
  if (status === ' ') {
    const startedAt = state.phase === EXTERNAL_PHASE.running ? state.startedAt : now - ms
    return { state: { phase: EXTERNAL_PHASE.running, ms, startedAt, sawRunning: true }, solveMs: null }
  }
  if (status === 'S' || (ms > 0 && state.phase === EXTERNAL_PHASE.running)) {
    const solveMs = state.sawRunning && ms > 0 ? ms : null
    return { state: { phase: EXTERNAL_PHASE.stopped, ms, startedAt: null, sawRunning: false }, solveMs }
  }
  if (status === 'I') return { state: { ...initialExternalState }, solveMs: null }
  if (ms > 0) return { state: { ...state, phase: EXTERNAL_PHASE.stopped, ms, sawRunning: false }, solveMs: null }
  const phase = status === 'A' ? EXTERNAL_PHASE.ready : status === 'L' || status === 'R' || status === 'C' ? EXTERNAL_PHASE.hands : EXTERNAL_PHASE.idle
  return { state: { phase, ms: 0, startedAt: null, sawRunning: false }, solveMs: null }
}

/** Estados do GAN Smart Timer (mesma numeração da biblioteca `gan-web-bluetooth`). */
export const GAN_STATE = {
  disconnect: 0,
  getSet: 1,
  handsOff: 2,
  running: 3,
  stopped: 4,
  idle: 5,
  handsOn: 6,
  finished: 7,
}

/**
 * GAN Smart Timer por Bluetooth: ele avisa quando começa e manda o tempo só
 * ao parar. Enquanto corre, o kubo mostra o próprio relógio.
 *
 * @param {typeof initialExternalState} state
 * @param {{ state: number, recordedTime?: { asTimestamp: number } }} event
 * @param {number} now relógio do kubo (`performance.now()`)
 * @returns {{ state: typeof initialExternalState, solveMs: number | null }}
 */
export function ganTransition(state, event, now) {
  switch (event.state) {
    case GAN_STATE.running:
      return { state: { phase: EXTERNAL_PHASE.running, ms: 0, startedAt: now, sawRunning: true }, solveMs: null }
    case GAN_STATE.stopped: {
      const ms = Math.round(event.recordedTime?.asTimestamp ?? 0)
      const solveMs = state.sawRunning && ms > 0 ? ms : null
      return { state: { phase: EXTERNAL_PHASE.stopped, ms, startedAt: null, sawRunning: false }, solveMs }
    }
    case GAN_STATE.handsOn:
      return { state: { ...state, phase: EXTERNAL_PHASE.hands }, solveMs: null }
    case GAN_STATE.getSet:
      return { state: { ...state, phase: EXTERNAL_PHASE.ready }, solveMs: null }
    case GAN_STATE.idle:
      return { state: { ...initialExternalState }, solveMs: null }
    case GAN_STATE.handsOff:
      return { state: { ...state, phase: state.ms > 0 ? EXTERNAL_PHASE.stopped : EXTERNAL_PHASE.idle }, solveMs: null }
    default:
      return { state, solveMs: null }
  }
}
