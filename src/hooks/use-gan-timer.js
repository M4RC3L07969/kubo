import { useCallback, useEffect, useRef, useState } from 'react'

import { GAN_STATE, ganTransition, initialExternalState } from '@/lib/external-timer'

/**
 * GAN Smart Timer (e Halo) por Bluetooth, pela biblioteca `gan-web-bluetooth`
 * (carregada só ao conectar). Funciona no Chrome e no Edge, no computador e
 * no Android; não no iPhone nem no Firefox.
 *
 * `status`: `off`, `connecting` (escolhendo o aparelho), `connected`,
 * `unsupported` (navegador sem Bluetooth) ou `error`.
 *
 * @param {{ onSolve: (ms: number) => void }} options
 */
export function useGanTimer({ onSolve }) {
  const [status, setStatus] = useState('off')
  const [timer, setTimer] = useState(initialExternalState)
  const stateRef = useRef(initialExternalState)
  const onSolveRef = useRef(onSolve)
  const connectionRef = useRef(null)

  useEffect(() => {
    onSolveRef.current = onSolve
  })

  const disconnect = useCallback(() => {
    const connection = connectionRef.current
    connectionRef.current = null
    if (connection) {
      connection.subscription.unsubscribe()
      Promise.resolve()
        .then(() => connection.device.disconnect())
        .catch(() => {})
    }
    stateRef.current = initialExternalState
    setTimer(initialExternalState)
    setStatus('off')
  }, [])

  const connect = useCallback(async () => {
    disconnect()
    if (!navigator.bluetooth) {
      setStatus('unsupported')
      return
    }
    setStatus('connecting')
    try {
      const { connectGanTimer } = await import('gan-web-bluetooth')
      const device = await connectGanTimer()
      const subscription = device.events$.subscribe((event) => {
        if (event.state === GAN_STATE.disconnect) {
          disconnect()
          return
        }
        const { state, solveMs } = ganTransition(stateRef.current, event, performance.now())
        stateRef.current = state
        setTimer(state)
        if (solveMs !== null) onSolveRef.current(solveMs)
      })
      connectionRef.current = { device, subscription }
      setStatus('connected')
    } catch (error) {
      setStatus(error?.name === 'NotFoundError' ? 'off' : 'error')
    }
  }, [disconnect])

  useEffect(() => disconnect, [disconnect])

  return { status, timer, connect, disconnect }
}
