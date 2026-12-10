import { useCallback, useEffect, useRef, useState } from 'react'

import { nextScramble } from '@/lib/scramble'

const MAX_HISTORY = 500
const EMPTY = { list: [], index: -1 }

/**
 * Histórico de embaralhamentos por modalidade, com anterior/próximo.
 *
 * "Próximo" anda pelo histórico se você tinha voltado; no fim dele, gera um
 * novo. Cada modalidade (e, nos treinos, cada cor de cruz) tem o próprio
 * histórico, guardado enquanto a página estiver aberta.
 *
 * @param {string} eventId chave de `scrambleKey` em `lib/scramble.js`
 */
export function useScrambles(eventId) {
  const [store, setStore] = useState({})
  const [loadingEvents, setLoadingEvents] = useState(() => new Set())
  const [errors, setErrors] = useState({})
  const inFlight = useRef(new Set())

  const entry = store[eventId] ?? EMPTY
  const error = errors[eventId] ?? null

  const setLoading = useCallback((id, isLoading) => {
    setLoadingEvents((current) => {
      const next = new Set(current)
      if (isLoading) next.add(id)
      else next.delete(id)
      return next
    })
  }, [])

  const generate = useCallback(async () => {
    const id = eventId
    if (inFlight.current.has(id)) return
    inFlight.current.add(id)
    setLoading(id, true)
    setErrors((current) => ({ ...current, [id]: null }))
    try {
      const text = await nextScramble(id)
      setStore((current) => {
        const previous = current[id] ?? EMPTY
        const list = [...previous.list, text].slice(-MAX_HISTORY)
        return { ...current, [id]: { list, index: list.length - 1 } }
      })
    } catch {
      setErrors((current) => ({ ...current, [id]: 'Não foi possível gerar o embaralhamento.' }))
    } finally {
      inFlight.current.delete(id)
      setLoading(id, false)
    }
  }, [eventId, setLoading])

  useEffect(() => {
    if (entry.list.length === 0 && !error) generate()
  }, [entry.list.length, error, generate])

  const move = useCallback(
    (step) => {
      setStore((all) => {
        const current = all[eventId] ?? EMPTY
        const index = current.index + step
        if (index < 0 || index >= current.list.length) return all
        return { ...all, [eventId]: { ...current, index } }
      })
    },
    [eventId],
  )

  const next = useCallback(() => {
    if (entry.index < entry.list.length - 1) move(1)
    else generate()
  }, [entry.index, entry.list.length, generate, move])

  const previous = useCallback(() => move(-1), [move])

  return {
    scramble: entry.list[entry.index] ?? null,
    hasPrevious: entry.index > 0,
    loading: loadingEvents.has(eventId),
    error,
    next,
    previous,
    retry: generate,
  }
}
