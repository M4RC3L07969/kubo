import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { findEvent } from '@/lib/constants'
import { cn } from '@/lib/utils'

let twistyModule = null

function loadTwisty() {
  twistyModule ??= import('cubing/twisty')
  return twistyModule
}

/**
 * Desenho planificado (faces abertas) de como o quebra-cabeça fica depois do
 * embaralhamento. Usa o `twisty-player` do cubing.js, carregado só quando o
 * primeiro desenho aparece. Se o embaralhamento não puder ser desenhado, o
 * desenho fica invisível.
 */
export function ScrambleImage({ eventId, scramble, className }) {
  const { t } = useTranslation()
  const containerRef = useRef(null)
  const playerRef = useRef(null)
  const [failed, setFailed] = useState(null)
  const puzzle = findEvent(eventId)?.puzzle ?? null

  useEffect(() => {
    const container = containerRef.current
    if (!puzzle || !container) return undefined
    let cancelled = false

    loadTwisty()
      .then(({ TwistyPlayer }) => {
        if (cancelled) return
        const player = new TwistyPlayer({
          puzzle,
          visualization: '2D',
          background: 'none',
          controlPanel: 'none',
          hintFacelets: 'none',
          experimentalDragInput: 'none',
        })
        player.style.width = '100%'
        player.style.height = '100%'
        container.replaceChildren(player)
        playerRef.current = player
      })
      .catch(() => !cancelled && setFailed(puzzle))

    return () => {
      cancelled = true
      playerRef.current = null
      container.replaceChildren()
    }
  }, [puzzle])

  useEffect(() => {
    let frame = 0
    function apply() {
      const player = playerRef.current
      if (!player) {
        frame = requestAnimationFrame(apply)
        return
      }
      try {
        player.experimentalSetupAlg = scramble ?? ''
        player.alg = ''
        setFailed(null)
      } catch {
        setFailed(puzzle)
      }
    }
    apply()
    return () => cancelAnimationFrame(frame)
  }, [scramble, puzzle])

  if (!puzzle) return null

  return (
    <div
      ref={containerRef}
      className={cn('pointer-events-none', (!scramble || failed === puzzle) && 'invisible', className)}
      data-testid="scramble-image"
      role="img"
      aria-label={t('scramble.drawing')}
    />
  )
}
