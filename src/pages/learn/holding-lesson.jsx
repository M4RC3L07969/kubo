import { useTranslation } from 'react-i18next'

import { CubePlayer } from '@/components/cube-player'
import { RichText } from '@/components/rich-text'

import { Figure, LessonHeading, LessonList } from './lesson-parts'

const COLOR_PAIRS = [
  ['#ffffff', '#ffd500'],
  ['#009b48', '#0045ad'],
  ['#b71234', '#ff5800'],
]

/** Cores, peças e a posição padrão (branco em cima, verde na frente). */
export function HoldingLesson() {
  const { t } = useTranslation()

  return (
    <>
      <RichText k="learn.holding.intro" />
      <div className="my-4 flex flex-wrap gap-4" aria-hidden="true">
        {COLOR_PAIRS.map(([a, b]) => (
          <div key={a} className="flex items-center gap-1.5">
            <span className="size-6 rounded border" style={{ background: a }} />
            <span className="text-muted-foreground">↔</span>
            <span className="size-6 rounded border" style={{ background: b }} />
          </div>
        ))}
      </div>

      <LessonHeading>{t('learn.holding.orientationTitle')}</LessonHeading>
      <RichText k="learn.holding.orientation" />
      <Figure caption={t('learn.holding.playerCaption')}>
        <CubePlayer backView="side-by-side" className="mx-auto aspect-[2/1] max-w-xl" />
      </Figure>

      <LessonHeading>{t('learn.holding.centersTitle')}</LessonHeading>
      <RichText k="learn.holding.centers" />

      <LessonHeading>{t('learn.holding.piecesTitle')}</LessonHeading>
      <LessonList>
        <RichText as="li" k="learn.holding.pieces.centers" />
        <RichText as="li" k="learn.holding.pieces.edges" />
        <RichText as="li" k="learn.holding.pieces.corners" />
      </LessonList>

      <LessonHeading>{t('learn.holding.solvingTitle')}</LessonHeading>
      <RichText k="learn.holding.solving" />
    </>
  )
}
