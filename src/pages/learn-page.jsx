import { ChevronLeft, ChevronRight, Timer } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { AppHeader } from '@/components/app-header'
import { AppNav } from '@/components/app-nav'
import { SiteFooter } from '@/components/site-footer'
import { Button } from '@/components/ui/button'
import { routeHref } from '@/hooks/use-route'
import { cn } from '@/lib/utils'

import { AlgSetLesson } from './learn/alg-set-lesson'
import { BeginnerLesson } from './learn/beginner-lesson'
import { HoldingLesson } from './learn/holding-lesson'
import { NotationLesson } from './learn/notation-lesson'
import { ScramblingLesson } from './learn/scrambling-lesson'
import { TimerLesson } from './learn/timer-lesson'

const algLesson = (id) => ({
  id,
  group: 'algorithms',
  Component: (props) => <AlgSetLesson setId={id} {...props} />,
})

/**
 * Lições na ordem em que aparecem. `id` vira o endereço (`#/learn/notation`);
 * `group` abre um bloco com título na lista.
 */
const LESSONS = [
  { id: 'holding', Component: HoldingLesson },
  { id: 'notation', Component: NotationLesson },
  { id: 'scrambling', Component: ScramblingLesson },
  { id: 'beginner', Component: BeginnerLesson },
  { id: 'timer', Component: TimerLesson },
  algLesson('f2l'),
  algLesson('oll2'),
  algLesson('pll2'),
  algLesson('oll'),
  algLesson('pll'),
  algLesson('vhls'),
  algLesson('coll'),
]

/**
 * Página Aprender: lista de lições (ao lado no computador, em abas roláveis no
 * celular) e a lição aberta, com anterior/próxima no fim.
 */
export default function LearnPage({ section, headerRight, progress, onProgress }) {
  const { t } = useTranslation()
  const index = Math.max(
    0,
    LESSONS.findIndex((lesson) => lesson.id === section),
  )
  const lesson = LESSONS[index]
  const previous = LESSONS[index - 1]
  const next = LESSONS[index + 1]

  useEffect(() => {
    document.title = `${t(`learn.sections.${lesson.id}`)} · kubo`
    return () => {
      document.title = t('app.title')
    }
  }, [lesson.id, t])

  return (
    <div className="flex min-h-full flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))] sm:pb-0">
      <AppHeader page="learn" right={headerRight} />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row md:gap-10">
        <nav aria-label={t('learn.lessons')} className="md:w-52 md:shrink-0">
          <ol className="-mx-4 flex gap-1 overflow-x-auto px-4 md:sticky md:top-4 md:mx-0 md:flex-col md:px-0">
            {LESSONS.map((item, position) => (
              <li key={item.id} className="shrink-0">
                {item.group && item.group !== LESSONS[position - 1]?.group && (
                  <div className="hidden px-3 pt-4 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase md:block">
                    {t(`learn.groups.${item.group}`)}
                  </div>
                )}
                <a
                  href={routeHref('learn', item.id)}
                  aria-current={item.id === lesson.id ? 'page' : undefined}
                  data-testid={`lesson-${item.id}`}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors hover:bg-muted',
                    item.id === lesson.id ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground',
                  )}
                >
                  <span className="tabular-nums text-muted-foreground">{position + 1}.</span>
                  {t(`learn.sections.${item.id}`)}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="min-w-0 flex-1 leading-relaxed" data-testid="lesson">
          <h1 className="mb-4 text-2xl font-semibold tracking-tight">{t(`learn.sections.${lesson.id}`)}</h1>
          <lesson.Component key={lesson.id} progress={progress} onProgress={onProgress} />

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            {previous ? (
              <Button variant="ghost" asChild>
                <a href={routeHref('learn', previous.id)}>
                  <ChevronLeft /> {t(`learn.sections.${previous.id}`)}
                </a>
              </Button>
            ) : (
              <span />
            )}
            {next ? (
              <Button variant="outline" asChild>
                <a href={routeHref('learn', next.id)} data-testid="next-lesson">
                  {t(`learn.sections.${next.id}`)} <ChevronRight />
                </a>
              </Button>
            ) : (
              <Button asChild>
                <a href={routeHref('timer')}>
                  <Timer /> {t('learn.goToTimer')}
                </a>
              </Button>
            )}
          </div>
        </article>
      </div>

      <SiteFooter />
      <AppNav current="learn" variant="bottom" />
    </div>
  )
}
