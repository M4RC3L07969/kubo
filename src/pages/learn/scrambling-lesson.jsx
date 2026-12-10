import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CubePlayer } from '@/components/cube-player'
import { RichText } from '@/components/rich-text'
import { ScrambleImage } from '@/components/scramble-image'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { Figure, LessonHeading, LessonList } from './lesson-parts'

const EXAMPLE = "D2 F' L2 U2 B2 U' R2 D' L2 F2 R' B' L' U2 F D' R F2 L D'".split(' ')

/**
 * Como embaralhar, com um embaralhamento de exemplo feito movimento por
 * movimento no cubo 3D; no fim aparece o desenho para comparar.
 */
export function ScramblingLesson() {
  const { t } = useTranslation()
  const playerRef = useRef(null)
  const [done, setDone] = useState(0)

  function go(count) {
    const next = Math.max(0, Math.min(EXAMPLE.length, count))
    setDone(next)
    if (next === done + 1) requestAnimationFrame(() => playerRef.current?.replay())
  }

  const setup = EXAMPLE.slice(0, Math.max(0, done - 1)).join(' ')
  const alg = done > 0 ? EXAMPLE[done - 1] : ''

  return (
    <>
      <RichText k="learn.scrambling.intro" />

      <LessonHeading>{t('learn.scrambling.stepsTitle')}</LessonHeading>
      <ol className="my-2 grid list-decimal gap-1.5 pl-5">
        <RichText as="li" k="learn.scrambling.steps.hold" />
        <RichText as="li" k="learn.scrambling.steps.read" />
        <RichText as="li" k="learn.scrambling.steps.keep" />
        <RichText as="li" k="learn.scrambling.steps.check" />
      </ol>

      <LessonHeading>{t('learn.scrambling.tryTitle')}</LessonHeading>
      <p>{t('learn.scrambling.try')}</p>
      <Figure>
        <p className="mb-3 flex flex-wrap justify-center gap-x-2 gap-y-1 font-mono text-lg" data-testid="example-scramble">
          {EXAMPLE.map((move, index) => (
            <span
              key={`${move}-${index}`}
              className={cn(
                'rounded px-1',
                index < done - 1 && 'text-muted-foreground',
                index === done - 1 && 'bg-primary text-primary-foreground',
              )}
            >
              {move}
            </span>
          ))}
        </p>
        <CubePlayer ref={playerRef} setup={setup} alg={alg} tempo={0.8} position="end" className="mx-auto max-w-64" />
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => go(0)} disabled={done === 0}>
            <RotateCcw /> {t('learn.scrambling.start')}
          </Button>
          <Button variant="outline" size="sm" onClick={() => go(done - 1)} disabled={done === 0}>
            <ChevronLeft /> {t('learn.scrambling.previousMove')}
          </Button>
          <Button size="sm" onClick={() => go(done + 1)} disabled={done === EXAMPLE.length} data-testid="next-move">
            {t('learn.scrambling.nextMove')} <ChevronRight />
          </Button>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground" data-testid="scramble-progress">
          {t('learn.scrambling.progress', { current: done, total: EXAMPLE.length })}
        </p>
        {done === EXAMPLE.length && (
          <div className="mt-4 grid justify-items-center gap-2 text-center">
            <p className="text-sm">{t('learn.scrambling.ready')}</p>
            <ScrambleImage eventId="333" scramble={EXAMPLE.join(' ')} className="h-40 w-56" />
          </div>
        )}
      </Figure>

      <LessonHeading>{t('learn.scrambling.mistakesTitle')}</LessonHeading>
      <LessonList>
        <li>{t('learn.scrambling.mistakes.prime')}</li>
        <li>{t('learn.scrambling.mistakes.double')}</li>
        <li>{t('learn.scrambling.mistakes.rotate')}</li>
        <li>{t('learn.scrambling.mistakes.back')}</li>
      </LessonList>
    </>
  )
}
