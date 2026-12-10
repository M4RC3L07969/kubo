import { Play } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { CubePlayer } from '@/components/cube-player'
import { RichText } from '@/components/rich-text'
import { Button } from '@/components/ui/button'
import { BEGINNER_STEPS, caseSetup } from '@/lib/beginner'

import { LessonHeading } from './lesson-parts'

function CaseDemo({ stepId, item, upsideDown }) {
  const { t } = useTranslation()
  const playerRef = useRef(null)

  return (
    <div className="flex flex-col rounded-lg border bg-muted/30 p-3" data-testid="beginner-case">
      <CubePlayer
        ref={playerRef}
        setup={caseSetup(item.alg, { upsideDown })}
        alg={item.alg}
        tempo={item.alg.split(' ').length > 12 ? 2.5 : 1.5}
        className="mx-auto max-w-52"
      />
      <RichText k={`learn.beginner.steps.${stepId}.cases.${item.id}`} className="mt-2 text-sm" />
      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
        <code className="min-w-0 font-mono text-xs break-words text-muted-foreground">{item.alg}</code>
        <Button size="sm" variant="outline" onClick={() => playerRef.current?.replay()} className="shrink-0">
          <Play /> {t('learn.beginner.play')}
        </Button>
      </div>
    </div>
  )
}

/**
 * Método iniciante em 7 passos. Cada exemplo começa no caso e o botão "Ver"
 * anima o algoritmo que resolve aquela parte.
 */
export function BeginnerLesson() {
  const { t } = useTranslation()

  return (
    <>
      <p>{t('learn.beginner.intro')}</p>
      <RichText k="learn.beginner.hold" className="mt-3 rounded-md border-l-4 border-primary/40 bg-muted/40 px-3 py-2" />

      {BEGINNER_STEPS.map((step, index) => (
        <section key={step.id} id={step.id} className="scroll-mt-4">
          <LessonHeading>
            {index + 1}. {t(`learn.beginner.steps.${step.id}.title`)}
          </LessonHeading>
          <RichText k={`learn.beginner.steps.${step.id}.text`} />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {step.cases.map((item) => (
              <CaseDemo key={item.id} stepId={step.id} item={item} upsideDown={step.upsideDown} />
            ))}
          </div>
        </section>
      ))}

      <p className="mt-8 font-medium">{t('learn.beginner.done')}</p>
    </>
  )
}
