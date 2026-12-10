import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

let twistyModule = null

function loadTwisty() {
  twistyModule ??= import('cubing/twisty')
  return twistyModule
}

/**
 * Cubo 3D animado (twisty-player do cubing.js), carregado só quando aparece.
 * Só existe enquanto está perto da área visível da tela: assim uma página com
 * muitos exemplos não abre dezenas de desenhos 3D ao mesmo tempo (o navegador
 * tem limite). Gira com o mouse ou o dedo. `setup` é o estado de partida e `alg`, os
 * movimentos animados; `position` diz se o cubo aparece antes ou depois do
 * `alg`. Pelo `ref` dá para chamar `replay()`.
 *
 * @param {{
 *   alg?: string,
 *   setup?: string,
 *   puzzle?: string,
 *   stickering?: string,
 *   backView?: 'none' | 'side-by-side' | 'top-right',
 *   controls?: boolean,
 *   tempo?: number,
 *   position?: 'start' | 'end',
 *   className?: string,
 *   label?: string,
 * }} props
 */
export const CubePlayer = forwardRef(function CubePlayer(
  { alg = '', setup = '', puzzle = '3x3x3', stickering, backView = 'none', controls = false, tempo = 1, position = 'start', className, label },
  ref,
) {
  const { t } = useTranslation()
  const containerRef = useRef(null)
  const playerRef = useRef(null)
  const pendingReplay = useRef(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return undefined
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '300px' })
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  useImperativeHandle(ref, () => ({
    replay() {
      const player = playerRef.current
      if (!player) {
        pendingReplay.current = true
        return
      }
      player.jumpToStart()
      setTimeout(() => player.play(), 120)
    },
  }))

  useEffect(() => {
    const container = containerRef.current
    if (!container || !visible) return undefined
    let cancelled = false

    loadTwisty().then(({ TwistyPlayer }) => {
      if (cancelled) return
      const player = new TwistyPlayer({
        puzzle,
        background: 'none',
        hintFacelets: 'floating',
        controlPanel: controls ? 'bottom-row' : 'none',
        backView,
        viewerLink: 'none',
      })
      player.style.width = '100%'
      player.style.height = '100%'
      container.replaceChildren(player)
      playerRef.current = player
    })

    return () => {
      cancelled = true
      playerRef.current = null
      container.replaceChildren()
    }
  }, [puzzle, controls, backView, visible])

  useEffect(() => {
    let frame = 0
    function apply() {
      const player = playerRef.current
      if (!player) {
        frame = requestAnimationFrame(apply)
        return
      }
      player.experimentalStickering = stickering ?? 'full'
      player.tempoScale = tempo
      player.experimentalSetupAlg = setup
      player.alg = alg
      if (position === 'end') player.jumpToEnd()
      else player.jumpToStart()
      if (pendingReplay.current) {
        pendingReplay.current = false
        setTimeout(() => player.play(), 120)
      }
    }
    if (visible) apply()
    return () => cancelAnimationFrame(frame)
  }, [alg, setup, stickering, tempo, position, puzzle, controls, backView, visible])

  return (
    <div
      ref={containerRef}
      className={cn('aspect-square w-full', className)}
      role="img"
      aria-label={label ?? t('learn.cubeLabel')}
      data-testid="cube-player"
    />
  )
})
