import { RotateCcw } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CubePlayer } from '@/components/cube-player'
import { RichText } from '@/components/rich-text'
import { Button } from '@/components/ui/button'

import { LessonHeading } from './lesson-parts'

const FACES = ['R', 'L', 'U', 'D', 'F', 'B']
const GROUPS = {
  faces: FACES,
  prime: FACES.map((face) => `${face}'`),
  double: FACES.map((face) => `${face}2`),
  wide: ['Rw', 'Lw', 'Uw', "Rw'", 'r', "r'"],
  slices: ['M', "M'", 'E', "E'", 'S', "S'"],
  rotations: ['x', "x'", 'y', "y'", 'z', "z'"],
}
const EXAMPLE = "R U R' U'"

function MoveButtons({ moves, current, onPick }) {
  return (
    <div className="my-3 flex flex-wrap gap-1.5">
      {moves.map((move) => (
        <Button
          key={move}
          variant={current === move ? 'secondary' : 'outline'}
          size="sm"
          className="min-w-12 font-mono"
          onClick={() => onPick(move)}
          data-testid="move-button"
        >
          {move}
        </Button>
      ))}
    </div>
  )
}

/**
 * Notação: um cubo 3D fixo no topo (no celular, logo abaixo do texto) e
 * botões de cada movimento; clicar anima aquele movimento a partir do cubo
 * resolvido. Um cubo só, para não abrir vários desenhos 3D de uma vez.
 */
export function NotationLesson() {
  const { t } = useTranslation()
  const playerRef = useRef(null)
  const [move, setMove] = useState('R')

  function pick(next) {
    setMove(next)
    requestAnimationFrame(() => playerRef.current?.replay())
  }

  return (
    <div className="grid gap-x-8 md:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="sticky top-0 z-10 -mx-4 border-b bg-background/95 px-4 py-2 backdrop-blur md:static md:col-start-2 md:row-span-6 md:row-start-1 md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <div className="flex items-center gap-4 md:sticky md:top-4 md:my-4 md:flex-col md:rounded-lg md:border md:bg-muted/30 md:p-3">
          <CubePlayer ref={playerRef} alg={move} tempo={0.8} className="size-28 shrink-0 md:h-auto md:w-full md:max-w-56" />
          <div className="grid gap-1 md:w-full md:justify-items-center">
            <p className="font-mono text-lg" data-testid="current-move">
              {move}
            </p>
            <Button variant="ghost" size="sm" className="-ml-3 md:ml-0" onClick={() => playerRef.current?.replay()}>
              <RotateCcw /> {t('learn.notation.replay')}
            </Button>
          </div>
        </div>
      </div>

      <div className="min-w-0">
        <RichText k="learn.notation.intro" />

        <LessonHeading>{t('learn.notation.facesTitle')}</LessonHeading>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3">
          {FACES.map((face) => (
            <li key={face}>{t(`learn.notation.faces.${face}`)}</li>
          ))}
        </ul>
        <MoveButtons moves={GROUPS.faces} current={move} onPick={pick} />

        <LessonHeading>{t('learn.notation.modifiersTitle')}</LessonHeading>
        <RichText k="learn.notation.prime" />
        <MoveButtons moves={GROUPS.prime} current={move} onPick={pick} />
        <RichText k="learn.notation.double" />
        <MoveButtons moves={GROUPS.double} current={move} onPick={pick} />

        <LessonHeading>{t('learn.notation.wideTitle')}</LessonHeading>
        <RichText k="learn.notation.wide" />
        <MoveButtons moves={GROUPS.wide} current={move} onPick={pick} />

        <LessonHeading>{t('learn.notation.slicesTitle')}</LessonHeading>
        <RichText k="learn.notation.slices" />
        <MoveButtons moves={GROUPS.slices} current={move} onPick={pick} />

        <LessonHeading>{t('learn.notation.rotationsTitle')}</LessonHeading>
        <RichText k="learn.notation.rotations" />
        <MoveButtons moves={GROUPS.rotations} current={move} onPick={pick} />

        <LessonHeading>{t('learn.notation.exampleTitle')}</LessonHeading>
        <RichText k="learn.notation.example" />
        <Button
          variant={move === EXAMPLE ? 'secondary' : 'outline'}
          className="my-3 font-mono"
          onClick={() => pick(EXAMPLE)}
        >
          {EXAMPLE}
        </Button>
      </div>
    </div>
  )
}
