import { ChevronLeft, ChevronRight, Timer } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { AppHeader } from '@/components/app-header'
import { AppNav } from '@/components/app-nav'
import { SiteFooter } from '@/components/site-footer'
import { Button } from '@/components/ui/button'
import { routeHref } from '@/hooks/use-route'
import { findAlgSet, progressKey, setCases } from '@/lib/algorithms'
import { cn } from '@/lib/utils'

import { AlgSetLesson } from './learn/alg-set-lesson'
import { BeginnerLesson } from './learn/beginner-lesson'
import { HoldingLesson } from './learn/holding-lesson'
import { NotationLesson } from './learn/notation-lesson'
import { ScramblingLesson } from './learn/scrambling-lesson'
import { TimerLesson } from './learn/timer-lesson'

const algLesson = (id) => ({
  id,
  setId: id,
  Component: (props) => <AlgSetLesson setId={id} {...props} />,
})

const LESSON_LIST = [
  { id: 'holding', Component: HoldingLesson },
  { id: 'notation', Component: NotationLesson },
  { id: 'scrambling', Component: ScramblingLesson },
  { id: 'beginner', Component: BeginnerLesson },
  { id: 'timer', Component: TimerLesson },
  ...['f2l', 'oll2', 'pll2', 'oll', 'pll', 'vhls', 'coll'].map(algLesson),
]
const LESSONS = Object.fromEntries(LESSON_LIST.map((lesson) => [lesson.id, lesson]))

/**
 * As duas trilhas do Aprender. Cada lição está em uma trilha só; `blocks` com
 * `id` ganham um título na lista (a trilha de primeiros passos não tem).
 * `id` de lição vira o endereço (`#/learn/notation`).
 */
const TRACKS = [
  { id: 'basics', blocks: [{ lessons: ['holding', 'notation', 'scrambling', 'beginner', 'timer'] }] },
  {
    id: 'cfop',
    blocks: [
      { id: 'start', lessons: ['f2l', 'oll2', 'pll2'] },
      { id: 'full', lessons: ['oll', 'pll'] },
      { id: 'extras', lessons: ['vhls', 'coll'] },
    ],
  },
]

const trackLessons = (track) => track.blocks.flatMap((block) => block.lessons)
const findTrack = (lessonId) => TRACKS.find((track) => trackLessons(track).includes(lessonId))

function caseProgress(setIds, progress) {
  const keys = new Set(
    setIds.flatMap((id) => {
      const set = findAlgSet(id)
      return set ? setCases(set).map((item) => progressKey(set, item)) : []
    }),
  )
  const known = [...keys].filter((key) => progress?.[key]?.level === 'known').length
  return { known, total: keys.size }
}

/**
 * Página Aprender: sem lição escolhida, mostra as duas trilhas; com lição,
 * mostra a lição com a lista da trilha dela (ao lado no computador, em abas
 * roláveis no celular).
 */
export default function LearnPage({ section, headerRight, progress, onProgress }) {
  const { t } = useTranslation()
  const lesson = LESSONS[section] ?? null

  useEffect(() => {
    document.title = `${lesson ? t(`learn.sections.${lesson.id}`) : t('learn.title')} · kubo`
    return () => {
      document.title = t('app.title')
    }
  }, [lesson, t])

  return (
    <div className="flex min-h-full flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))] sm:pb-0">
      <AppHeader page="learn" right={headerRight} />
      {lesson ? <LessonView lesson={lesson} progress={progress} onProgress={onProgress} /> : <LearnHome progress={progress} />}
      <SiteFooter />
      <AppNav current="learn" variant="bottom" />
    </div>
  )
}

function LearnHome({ progress }) {
  const { t } = useTranslation()
  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
      <h1 className="text-2xl font-semibold tracking-tight">{t('learn.title')}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{t('learn.home.intro')}</p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {TRACKS.map((track) => (
          <TrackCard key={track.id} track={track} progress={progress} />
        ))}
      </div>
    </div>
  )
}

function TrackCard({ track, progress }) {
  const { t } = useTranslation()
  const lessons = trackLessons(track)
  const setIds = lessons.filter((id) => LESSONS[id].setId)
  const total = setIds.length > 0 ? caseProgress(setIds, progress) : null

  return (
    <section className="flex flex-col rounded-xl border bg-card p-5 shadow-xs" data-testid={`track-${track.id}`}>
      <h2 className="text-lg font-semibold">{t(`learn.tracks.${track.id}.title`)}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t(`learn.tracks.${track.id}.description`)}</p>
      {total && (
        <p className="mt-2 text-sm" data-testid={`track-${track.id}-progress`}>
          {t('learn.home.casesKnown', { known: total.known, total: total.total })}
        </p>
      )}

      <div className="mt-4 flex-1">
        {track.blocks.map((block) => (
          <div key={block.id ?? 'all'}>
            {block.id && (
              <h3 className="px-3 pt-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t(`learn.tracks.${track.id}.blocks.${block.id}`)}
              </h3>
            )}
            <ol>
              {block.lessons.map((id) => {
                const count = LESSONS[id].setId ? caseProgress([id], progress) : null
                return (
                  <li key={id}>
                    <a
                      href={routeHref('learn', id)}
                      className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-muted"
                    >
                      <span className="tabular-nums text-muted-foreground">{lessons.indexOf(id) + 1}.</span>
                      <span className="flex-1">{t(`learn.sections.${id}`)}</span>
                      {count && (
                        <span className="text-xs tabular-nums text-muted-foreground">
                          {count.known}/{count.total}
                        </span>
                      )}
                    </a>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </div>

      <Button asChild className="mt-4 self-start">
        <a href={routeHref('learn', lessons[0])} data-testid={`start-${track.id}`}>
          {t('learn.home.start')} <ChevronRight />
        </a>
      </Button>
    </section>
  )
}

function LessonView({ lesson, progress, onProgress }) {
  const { t } = useTranslation()
  const track = findTrack(lesson.id)
  const lessons = trackLessons(track)
  const index = lessons.indexOf(lesson.id)
  const previous = lessons[index - 1]
  const next = lessons[index + 1]
  const nextTrack = next ? null : TRACKS[TRACKS.indexOf(track) + 1]

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row md:gap-10">
      <nav aria-label={t('learn.lessons')} className="md:w-52 md:shrink-0">
        <div className="md:sticky md:top-4">
          <a
            href={routeHref('learn')}
            className="hidden items-center gap-1 px-3 pb-2 text-sm text-muted-foreground hover:text-foreground md:flex"
            data-testid="learn-home"
          >
            <ChevronLeft className="size-4" /> {t('learn.title')}
          </a>
          <div className="hidden px-3 pb-1 font-medium md:block">{t(`learn.tracks.${track.id}.title`)}</div>
          <ol className="-mx-4 flex gap-1 overflow-x-auto px-4 md:mx-0 md:flex-col md:px-0">
            {track.blocks.map((block) =>
              block.lessons.map((id, position) => (
                <li key={id} className="shrink-0">
                  {block.id && position === 0 && (
                    <div className="hidden px-3 pt-4 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase md:block">
                      {t(`learn.tracks.${track.id}.blocks.${block.id}`)}
                    </div>
                  )}
                  <a
                    href={routeHref('learn', id)}
                    aria-current={id === lesson.id ? 'page' : undefined}
                    data-testid={`lesson-${id}`}
                    className={cn(
                      'flex items-center gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors hover:bg-muted',
                      id === lesson.id ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    <span className="tabular-nums text-muted-foreground">{lessons.indexOf(id) + 1}.</span>
                    {t(`learn.sections.${id}`)}
                  </a>
                </li>
              )),
            )}
          </ol>
        </div>
      </nav>

      <article className="min-w-0 flex-1 leading-relaxed" data-testid="lesson">
        <nav aria-label={t('learn.breadcrumb')} className="mb-2 text-sm text-muted-foreground" data-testid="breadcrumb">
          <a href={routeHref('learn')} className="hover:text-foreground hover:underline">
            {t('learn.title')}
          </a>
          <span className="px-1.5">›</span>
          <span>{t(`learn.tracks.${track.id}.title`)}</span>
        </nav>
        <h1 className="mb-4 text-2xl font-semibold tracking-tight">{t(`learn.sections.${lesson.id}`)}</h1>
        <lesson.Component key={lesson.id} progress={progress} onProgress={onProgress} />

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <Button variant="ghost" asChild>
            {previous ? (
              <a href={routeHref('learn', previous)}>
                <ChevronLeft /> {t(`learn.sections.${previous}`)}
              </a>
            ) : (
              <a href={routeHref('learn')}>
                <ChevronLeft /> {t('learn.title')}
              </a>
            )}
          </Button>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" asChild>
              <a href={routeHref('timer')} data-testid="go-to-timer">
                <Timer /> {t('learn.goToTimer')}
              </a>
            </Button>
            {next && (
              <Button asChild>
                <a href={routeHref('learn', next)} data-testid="next-lesson">
                  {t(`learn.sections.${next}`)} <ChevronRight />
                </a>
              </Button>
            )}
            {nextTrack && (
              <Button asChild>
                <a href={routeHref('learn', trackLessons(nextTrack)[0])} data-testid="next-track">
                  {t('learn.startTrack', { track: t(`learn.tracks.${nextTrack.id}.title`) })} <ChevronRight />
                </a>
              </Button>
            )}
          </div>
        </div>
      </article>
    </div>
  )
}
