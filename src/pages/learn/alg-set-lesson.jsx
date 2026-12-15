import { Check, Copy, Play } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CaseDiagram } from '@/components/case-diagram'
import { CubePlayer } from '@/components/cube-player'
import { RichText } from '@/components/rich-text'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useKpuzzle } from '@/hooks/use-kpuzzle'
import { algCase, caseKind, findAlgSet } from '@/lib/algorithms'
import { cn } from '@/lib/utils'

import { LessonHeading } from './lesson-parts'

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

/** Conteúdo da janela do caso: desenho, cubo 3D animado e a lista de algoritmos. */
function CaseDetails({ setId, selected, kpuzzle }) {
  const { t } = useTranslation()
  const caseName = useCaseName(setId)
  const playerRef = useRef(null)
  const [choice, setChoice] = useState(0)
  const { item } = selected
  const alg = item.algs[choice]
  const finalTurns = useMemo(() => (kpuzzle ? item.algs.map((text) => algCase(kpuzzle, text).auf) : []), [kpuzzle, item])
  const { setup, auf } = useMemo(() => (kpuzzle ? algCase(kpuzzle, alg) : { setup: '', auf: '' }), [kpuzzle, alg])

  useEffect(() => {
    if (setup) playerRef.current?.replay()
  }, [setup])

  return (
    <>
      <DialogHeader>
        <DialogTitle>{caseName(item)}</DialogTitle>
        <DialogDescription>
          {t(`learn.algs.${setId}.groups.${selected.group.id}`)} · {t('learn.algs.adjust')}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <CaseDiagram kind={selected.kind} pattern={selected.pattern} title={caseName(item)} className="size-28 shrink-0" />
        <CubePlayer ref={playerRef} setup={`z2 ${setup}`} alg={`${alg} ${auf}`.trim()} controls className="max-w-60" tempo={1.2} />
      </div>

      <ol className="grid gap-1" data-testid="alg-list">
        {item.algs.map((text, index) => (
          <li
            key={text}
            className={cn('flex items-center gap-2 rounded-md border px-2 py-1.5', index === choice && 'border-primary/50 bg-muted')}
          >
            <div className="min-w-0 flex-1">
              <div className="text-xs text-muted-foreground">
                {index === 0 ? t('learn.algs.main') : t('learn.algs.alternative')}
              </div>
              <code className="font-mono text-sm break-words">{text}</code>
              {finalTurns[index] && (
                <div className="text-xs text-muted-foreground">{t('learn.algs.finalTurn', { turn: finalTurns[index] })}</div>
              )}
            </div>
            <Button size="sm" variant="outline" onClick={() => (index === choice ? playerRef.current?.replay() : setChoice(index))}>
              <Play /> {t('learn.algs.play')}
            </Button>
            <CopyButton text={text} />
          </li>
        ))}
      </ol>
    </>
  )
}

/** Janela do caso; o conteúdo recomeça do algoritmo principal a cada caso aberto. */
function CaseDialog({ setId, selected, kpuzzle, onClose }) {
  return (
    <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && onClose()}>
      {selected && (
        <DialogContent className="max-h-[90vh] overflow-y-auto" data-testid="alg-dialog">
          <CaseDetails key={selected.item.id} setId={setId} selected={selected} kpuzzle={kpuzzle} />
        </DialogContent>
      )}
    </Dialog>
  )
}

/**
 * Lição de um conjunto de algoritmos (F2L, OLL, PLL…): os casos agrupados, cada
 * um com o desenho e o algoritmo principal. Clicar abre a animação e as
 * alternativas.
 */
export function AlgSetLesson({ setId }) {
  const { t } = useTranslation()
  const set = findAlgSet(setId)
  const kpuzzle = useKpuzzle()
  const caseName = useCaseName(setId)
  const [selected, setSelected] = useState(null)

  const patterns = useMemo(() => {
    if (!kpuzzle) return {}
    const result = {}
    for (const group of set.groups) {
      for (const item of group.cases) result[item.id] = algCase(kpuzzle, item.algs[0]).pattern
    }
    return result
  }, [kpuzzle, set])

  return (
    <>
      <RichText k={`learn.algs.${setId}.intro`} />

      {set.groups.map((group) => {
        const kind = caseKind(set, group)
        const tip = t(`learn.algs.${setId}.tips.${group.id}`, { defaultValue: '' })
        return (
          <section key={group.id} data-testid="alg-group">
            <LessonHeading>
              {t(`learn.algs.${setId}.groups.${group.id}`)}{' '}
              <span className="text-sm font-normal text-muted-foreground">
                · {t('learn.algs.caseCount', { count: group.cases.length })}
              </span>
            </LessonHeading>
            {tip && <RichText k={`learn.algs.${setId}.tips.${group.id}`} className="mb-3" />}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {group.cases.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-testid="alg-case"
                  onClick={() => setSelected({ group, item, kind, pattern: patterns[item.id] })}
                  className="flex flex-col items-center gap-2 rounded-lg border bg-muted/30 p-3 text-center transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <CaseDiagram kind={kind} pattern={patterns[item.id]} title={caseName(item)} />
                  <span className="text-sm font-medium">{caseName(item)}</span>
                  <code className="font-mono text-[11px] leading-snug break-words text-muted-foreground">{item.algs[0]}</code>
                </button>
              ))}
            </div>
          </section>
        )
      })}

      <CaseDialog setId={setId} selected={selected} kpuzzle={kpuzzle} onClose={() => setSelected(null)} />
    </>
  )
}
