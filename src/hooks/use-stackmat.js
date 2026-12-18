import { useCallback, useEffect, useRef, useState } from 'react'

import { initialExternalState, stackmatTransition } from '@/lib/external-timer'
import { StackmatDecoder } from '@/lib/stackmat'

/** Repassa o áudio do microfone, em blocos, para a página. */
const TAP_WORKLET = `
class KuboStackmatTap extends AudioWorkletProcessor {
  constructor() {
    super()
    this.buffer = new Float32Array(1024)
    this.size = 0
  }
  process(inputs) {
    const channel = inputs[0] && inputs[0][0]
    if (channel) {
      for (let i = 0; i < channel.length; i++) {
        this.buffer[this.size++] = channel[i]
        if (this.size === this.buffer.length) {
          this.port.postMessage(this.buffer.slice(0))
          this.size = 0
        }
      }
    }
    return true
  }
}
registerProcessor('kubo-stackmat-tap', KuboStackmatTap)
`

const SIGNAL_TIMEOUT_MS = 1500

/**
 * Timer com fio ligado na entrada de microfone. `connect` pede permissão
 * para o microfone e começa a ler; `status` diz como está:
 *
 * - `off`: desligado; `connecting`: pedindo permissão;
 * - `waiting`: microfone ligado, mas sem sinal do timer (cabo, volume?);
 * - `connected`: recebendo pacotes;
 * - `denied`: permissão negada; `unsupported`: navegador sem suporte;
 *   `error`: outro erro (ex.: nenhum microfone).
 *
 * @param {{ onSolve: (ms: number) => void }} options
 */
export function useStackmat({ onSolve }) {
  const [status, setStatus] = useState('off')
  const [timer, setTimer] = useState(initialExternalState)
  const [devices, setDevices] = useState([])
  const stateRef = useRef(initialExternalState)
  const onSolveRef = useRef(onSolve)
  const sessionRef = useRef(null)
  const lastPacketRef = useRef(0)

  useEffect(() => {
    onSolveRef.current = onSolve
  })

  const disconnect = useCallback(() => {
    const session = sessionRef.current
    sessionRef.current = null
    if (session) {
      clearInterval(session.watchdog)
      session.stream.getTracks().forEach((track) => track.stop())
      session.context.close().catch(() => {})
      URL.revokeObjectURL(session.moduleUrl)
    }
    stateRef.current = initialExternalState
    setTimer(initialExternalState)
    setStatus('off')
  }, [])

  const connect = useCallback(
    async (deviceId) => {
      disconnect()
      if (!navigator.mediaDevices?.getUserMedia || typeof AudioWorkletNode === 'undefined') {
        setStatus('unsupported')
        return
      }
      setStatus('connecting')
      let stream
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            deviceId: deviceId ? { exact: deviceId } : undefined,
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
            channelCount: 1,
          },
        })
      } catch (error) {
        setStatus(error?.name === 'NotAllowedError' ? 'denied' : 'error')
        return
      }

      const context = new AudioContext()
      const moduleUrl = URL.createObjectURL(new Blob([TAP_WORKLET], { type: 'text/javascript' }))
      try {
        await context.audioWorklet.addModule(moduleUrl)
      } catch {
        stream.getTracks().forEach((track) => track.stop())
        context.close().catch(() => {})
        URL.revokeObjectURL(moduleUrl)
        setStatus('unsupported')
        return
      }

      const decoder = new StackmatDecoder(context.sampleRate, (packet) => {
        lastPacketRef.current = performance.now()
        const { state, solveMs } = stackmatTransition(stateRef.current, packet, performance.now())
        stateRef.current = state
        setTimer(state)
        if (solveMs !== null) onSolveRef.current(solveMs)
      })
      const source = context.createMediaStreamSource(stream)
      const tap = new AudioWorkletNode(context, 'kubo-stackmat-tap')
      const silent = context.createGain()
      silent.gain.value = 0
      tap.port.onmessage = (event) => decoder.push(event.data)
      source.connect(tap).connect(silent).connect(context.destination)
      await context.resume().catch(() => {})

      lastPacketRef.current = 0
      const watchdog = setInterval(() => {
        const receiving = performance.now() - lastPacketRef.current < SIGNAL_TIMEOUT_MS
        setStatus(receiving ? 'connected' : 'waiting')
      }, 500)
      sessionRef.current = { stream, context, moduleUrl, watchdog }
      setStatus('waiting')

      const inputs = await navigator.mediaDevices.enumerateDevices().catch(() => [])
      setDevices(inputs.filter((device) => device.kind === 'audioinput'))
    },
    [disconnect],
  )

  useEffect(() => disconnect, [disconnect])

  return { status, timer, devices, connect, disconnect }
}
