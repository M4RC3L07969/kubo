import { BookOpenCheck, Check, CircleDashed, Copy, GraduationCap, Play, Star, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CaseDiagram } from '@/components/case-diagram'
import { CubePlayer } from '@/components/cube-player'
import { RichText } from '@/components/rich-text'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useKpuzzle } from '@/hooks/use-kpuzzle'
import { algMatchesCase } from '@/lib/alg-match'
import { algCase, caseKind, findAlgSet, progressKey } from '@/lib/algorithms'
import { cleanAlgText } from '@/lib/storage'
import { cn } from '@/lib/utils'

import { LessonHeading } from './lesson-parts'

const LEVELS = ['none', 'learning', 'known']
const FILTERS = ['all', ...LEVELS]
const LEVEL_ICONS = {
  none: CircleDashed,
  learning: GraduationCap,
  known: BookOpenCheck,
}
const LEVEL_STYLES = {
  learning: 'border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300',
  known: 'border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
}

/** Caso como o algoritmo escolhido começa; `null` se ele não puder ser lido. */
function patternOf(kpuzzle, alg) {
  try {
    return algCase(kpuzzle, alg).pattern
  } catch {
    return null
  }
}

function useCaseName(setId) {
  const { t } = useTranslation()
  return (item) => item.name ?? t(`learn.algs.${setId}.cases.${item.id}`)
}

function CopyButton({ text }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Button size="icon" variant="ghost" onClick={copy} aria-label={copied ? t('learn.algs.copied') : t('learn.algs.copy')}>
      {copied ? <Check /> : <Copy />}
    </Button>
  )
}

/** Três botões: não sei, aprendendo, sei. */
function LevelPicker({ level, onChange }) {
  const { t } = useTranslation()
  return (
    <div className="grid grid-cols-3 gap-1 rounded-lg border p-1" role="radiogroup" aria-label={t('learn.algs.level')}>
      {LEVELS.map((value) => {
        const Icon = LEVEL_ICONS[value]
        const active = level === value
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            data-testid={`level-${value}`}
            onClick={() => onChange(value)}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1.5 text-sm transition-colors',
              active ? (LEVEL_STYLES[value] ?? 'bg-muted font-medium') : 'text-muted-foreground hover:bg-muted',
            )}
          >
            <Icon className="size-4" />
            {t(`learn.algs.levels.${value}`)}
          </button>
        )
      })}
    </div>
  )
}

/** Campo para colar o próprio algoritmo; só aceita se resolver o caso no cubo virtual. */
function CustomAlgForm({ kpuzzle, kind, reference, onSave }) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [error, setError] = useState(null)

  function save(event) {
    event.preventDefault()
    const clean = cleanAlgText(text)
    if (!clean) {
      setError('learn.algs.customInvalid')
      return
    }
    if (!kpuzzle || !algMatchesCase(kpuzzle, kind, clean, reference)) {
      setError('learn.algs.customWrong')
      return
    }
    setError(null)
    setText('')
    onSave(clean)
  }

  return (
    <form onSubmit={save} className="grid gap-1.5">
      <label htmlFor="custom-alg" className="text-sm font-medium">
        {t('learn.algs.customLabel')}
      </label>
      <div className="flex gap-2">
        <Input
          id="custom-alg"
          data-testid="custom-alg"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setError(null)
          }}
          placeholder="R U R' U'…"
          autoComplete="off"
          spellCheck={false}
          className="font-mono"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'custom-alg-error' : undefined}
        />
        <Button type="submit" variant="outline" disabled={!text.trim()}>
          {t('learn.algs.customSave')}
        </Button>
      </div>
      {error && (
        <p id="custom-alg-error" className="text-sm text-destructive" data-testid="custom-alg-error">
          {t(error)}
        </p>
      )}
    </form>
  )
}

/** Conteúdo da janela do caso: nível, desenho, cubo 3D e os algoritmos. */
function CaseDetails({ setId, selected, kpuzzle, entry, onProgress }) {
  const { t } = useTranslation()
  const caseName = useCaseName(setId)
  const playerRef = useRef(null)
  const { item, kind, key } = selected
  const chosen = entry?.alg ?? null
  const custom = chosen && !item.algs.includes(chosen) ? chosen : null
  const algs = useMemo(() => (custom ? [custom, ...item.algs] : item.algs), [custom, item])
  const [choice, setChoice] = useState(() => Math.max(0, algs.indexOf(chosen ?? item.algs[0])))
  const alg = algs[Math.min(choice, algs.length - 1)]

  const finalTurns = useMemo(
    () => (kpuzzle && kind !== 'coll' ? algs.map((text) => algCase(kpuzzle, text).auf) : []),
    [kpuzzle, algs, kind],
  )
  const { setup, auf, pattern } = useMemo(
    () => (kpuzzle ? algCase(kpuzzle, alg) : { setup: '', auf: '', pattern: selected.pattern }),
    [kpuzzle, alg, selected.pattern],
  )

  useEffect(() => {
    if (setup) playerRef.current?.replay()
  }, [setup])

  const mine = chosen ?? item.algs[0]
  const choose = (text) => onProgress(key, { alg: text === item.algs[0] ? null : text })

  return (
    <>
      <DialogHeader>
        <DialogTitle>{caseName(item)}</DialogTitle>
        <DialogDescription>
          {t(`learn.algs.${setId}.groups.${selected.group.id}`)} · {t('learn.algs.adjust')}
        </DialogDescription>
      </DialogHeader>

      <LevelPicker level={entry?.level ?? 'none'} onChange={(level) => onProgress(key, { level })} />

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <CaseDiagram kind={kind} pattern={pattern} title={caseName(item)} className="size-28 shrink-0" />
        <CubePlayer
          ref={playerRef}
          setup={`z2 ${setup}`}
          alg={`${alg} ${auf}`.trim()}
          controls
          className="max-w-60"
          tempo={1.2}
        />
      </div>

      <ol className="grid gap-1" data-testid="alg-list">
        {algs.map((text, index) => {
          const isMine = text === mine
          const label =
            text === custom ? t('learn.algs.custom') : text === item.algs[0] ? t('learn.algs.main') : t('learn.algs.alternative')
          return (
            <li
              key={text}
              className={cn(
                'flex flex-wrap items-center gap-1 rounded-md border px-2 py-1.5',
                index === choice && 'border-primary/50 bg-muted',
              )}
            >
              <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  {label}
                  {isMine && (
                    <span className="font-medium text-amber-600 dark:text-amber-400" data-testid="my-alg">
                      · {t('learn.algs.mine')}
                    </span>
                  )}
                </div>
                <code className="font-mono text-sm break-words">{text}</code>
                {finalTurns[index] && (
                  <div className="text-xs text-muted-foreground">{t('learn.algs.finalTurn', { turn: finalTurns[index] })}</div>
                )}
              </div>
              <div className="ms-auto flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-pressed={isMine}
                  aria-label={t('learn.algs.useThis')}
                  title={t('learn.algs.useThis')}
                  onClick={() => choose(text)}
                >
                  <Star className={cn(isMine && 'fill-amber-400 text-amber-500')} />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => (index === choice ? playerRef.current?.replay() : setChoice(index))}
                >
                  <Play /> {t('learn.algs.play')}
                </Button>
                <CopyButton text={text} />
                {text === custom && (
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={t('learn.algs.customRemove')}
                    title={t('learn.algs.customRemove')}
                    onClick={() => {
                      setChoice(0)
                      onProgress(key, { alg: null })
                    }}
                  >
                    <X />
                  </Button>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      <CustomAlgForm
        kpuzzle={kpuzzle}
        kind={kind}
        reference={item.algs[0]}
        onSave={(text) => {
          setChoice(0)
          onProgress(key, { alg: text })
        }}
      />
    </>
  )
}

/** Janela do caso; o conteúdo recomeça do algoritmo escolhido a cada caso aberto. */
function CaseDialog({ setId, selected, kpuzzle, progress, onProgress, onClose }) {
  return (
    <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && onClose()}>
      {selected && (
        <DialogContent className="max-h-[90vh] overflow-y-auto" data-testid="alg-dialog">
          <CaseDetails
            key={selected.item.id}
            setId={setId}
            selected={selected}
            kpuzzle={kpuzzle}
            entry={progress[selected.key]}
            onProgress={onProgress}
          />
        </DialogContent>
      )}
    </Dialog>
  )
}

function LevelBadge({ level }) {
  const { t } = useTranslation()
  if (level !== 'learning' && level !== 'known') return null
  const Icon = LEVEL_ICONS[level]
  return (
    <span
      className={cn('absolute top-2 right-2 rounded-full border p-1', LEVEL_STYLES[level])}
      title={t(`learn.algs.levels.${level}`)}
      data-testid={`badge-${level}`}
    >
      <Icon className="size-3.5" />
      <span className="sr-only">{t(`learn.algs.levels.${level}`)}</span>
    </span>
  )
}

/**
 * Lição de um conjunto de algoritmos (F2L, OLL, PLL…): os casos agrupados, cada
 * um com o desenho, o seu nível e o seu algoritmo (o principal, se você não
 * escolheu outro). Clicar abre a animação, as alternativas e onde marcar.
 */
export function AlgSetLesson({ setId, progress = {}, onProgress = () => {} }) {
  const { t } = useTranslation()
  const set = findAlgSet(setId)
  const kpuzzle = useKpuzzle()
  const caseName = useCaseName(setId)
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all')

  const patterns = useMemo(() => {
    if (!kpuzzle) return {}
    const result = {}
    for (const group of set.groups) {
      for (const item of group.cases) result[item.id] = algCase(kpuzzle, item.algs[0]).pattern
    }
    return result
  }, [kpuzzle, set])

  const levelOf = (item) => progress[progressKey(set, item)]?.level ?? 'none'
  const allCases = set.groups.flatMap((group) => group.cases)
  const counts = Object.fromEntries(
    FILTERS.map((value) => [
      value,
      value === 'all' ? allCases.length : allCases.filter((item) => levelOf(item) === value).length,
    ]),
  )

  return (
    <>
      <RichText k={`learn.algs.${setId}.intro`} />

      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label={t('learn.algs.filter')}>
        <span className="text-sm text-muted-foreground" data-testid="progress-summary">
          {t('learn.algs.summary', {
            known: counts.known,
            learning: counts.learning,
            total: counts.all,
          })}
        </span>
        <div className="flex flex-wrap gap-1">
          {FILTERS.map((value) => (
            <Button
              key={value}
              size="sm"
              variant={filter === value ? 'secondary' : 'ghost'}
              aria-pressed={filter === value}
              data-testid={`alg-filter-${value}`}
              onClick={() => setFilter(value)}
            >
              {t(`learn.algs.filters.${value}`)} <span className="text-muted-foreground">{counts[value]}</span>
            </Button>
          ))}
        </div>
      </div>

      {filter !== 'all' && counts[filter] === 0 && (
        <p className="mt-6 text-sm text-muted-foreground" data-testid="alg-filter-empty">
          {t('learn.algs.filterEmpty')}
        </p>
      )}

      {set.groups.map((group) => {
        const kind = caseKind(set, group)
        const cases = group.cases.filter((item) => filter === 'all' || levelOf(item) === filter)
        if (cases.length === 0) return null
        const tip = t(`learn.algs.${setId}.tips.${group.id}`, {
          defaultValue: '',
        })
        return (
          <section key={group.id} data-testid="alg-group">
            <LessonHeading>
              {t(`learn.algs.${setId}.groups.${group.id}`)}{' '}
              <span className="text-sm font-normal text-muted-foreground">
                · {t('learn.algs.caseCount', { count: group.cases.length })}
              </span>
            </LessonHeading>
            {tip && filter === 'all' && <RichText k={`learn.algs.${setId}.tips.${group.id}`} className="mb-3" />}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {cases.map((item) => {
                const key = progressKey(set, item)
                const chosen = progress[key]?.alg ?? null
                const pattern = (chosen && kpuzzle && patternOf(kpuzzle, chosen)) || patterns[item.id]
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid="alg-case"
                    onClick={() => setSelected({ group, item, kind, key, pattern })}
                    className="relative flex flex-col items-center gap-2 rounded-lg border bg-muted/30 p-3 text-center transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <LevelBadge level={levelOf(item)} />
                    <CaseDiagram kind={kind} pattern={pattern} title={caseName(item)} />
                    <span className="text-sm font-medium">{caseName(item)}</span>
                    <code className="font-mono text-[11px] leading-snug break-words text-muted-foreground">
                      {chosen && (
                        <Star className="mr-1 inline size-3 fill-amber-400 text-amber-500" aria-label={t('learn.algs.mine')} />
                      )}
                      {chosen ?? item.algs[0]}
                    </code>
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}

      <CaseDialog
        setId={setId}
        selected={selected}
        kpuzzle={kpuzzle}
        progress={progress}
        onProgress={onProgress}
        onClose={() => setSelected(null)}
      />
    </>
  )
}
