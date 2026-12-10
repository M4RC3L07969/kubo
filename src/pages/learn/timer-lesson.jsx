import { useTranslation } from 'react-i18next'

import { RichText } from '@/components/rich-text'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { Figure, LessonHeading } from './lesson-parts'

const INSPECTION_ROWS = [
  ['under15', 'none'],
  ['from15', 'plusTwo'],
  ['over17', 'dnf'],
]

/** Como usar o timer: começar, cores, inspeção, penalidades, médias e sessões. */
export function TimerLesson() {
  const { t } = useTranslation()

  return (
    <>
      <p>{t('learn.timer.intro')}</p>

      <LessonHeading>{t('learn.timer.startTitle')}</LessonHeading>
      <RichText k="learn.timer.start" />

      <LessonHeading>{t('learn.timer.colorsTitle')}</LessonHeading>
      <ul className="my-2 grid gap-2">
        {[
          ['red', 'text-timer-hold'],
          ['yellow', 'text-timer-inspect-hold'],
          ['green', 'text-timer-ready'],
        ].map(([color, className]) => (
          <li key={color} className="flex items-center gap-3">
            <span className={`font-timer text-2xl font-semibold tabular-nums ${className}`}>0.00</span>
            <RichText as="span" k={`learn.timer.colors.${color}`} />
          </li>
        ))}
      </ul>

      <LessonHeading>{t('learn.timer.inspectionTitle')}</LessonHeading>
      <p>{t('learn.timer.inspection')}</p>
      <Figure>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>{t('learn.timer.inspectionHeader')}</TableHead>
              <TableHead>{t('learn.timer.resultHeader')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {INSPECTION_ROWS.map(([when, result]) => (
              <TableRow key={when} className="hover:bg-transparent">
                <TableCell>{t(`learn.timer.inspectionRows.${when}`)}</TableCell>
                <TableCell className="font-medium">{t(`learn.timer.inspectionRows.${result}`)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Figure>

      <LessonHeading>{t('learn.timer.penaltiesTitle')}</LessonHeading>
      <RichText k="learn.timer.penalties" />

      <LessonHeading>{t('learn.timer.averagesTitle')}</LessonHeading>
      <RichText k="learn.timer.averages" />
      <RichText k="learn.timer.averagesExample" className="my-3 rounded-md bg-muted px-3 py-2 font-mono text-sm" />
      <RichText k="learn.timer.averagesMore" />

      <LessonHeading>{t('learn.timer.sessionsTitle')}</LessonHeading>
      <p>{t('learn.timer.sessions')}</p>
    </>
  )
}
