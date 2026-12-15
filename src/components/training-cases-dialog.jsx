import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { CaseDiagram } from '@/components/case-diagram'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useKpuzzle } from '@/hooks/use-kpuzzle'
import { algCase, caseKind, findAlgSet, setCases } from '@/lib/algorithms'
import { TRAINING_SCOPES } from '@/lib/storage'
import { cn } from '@/lib/utils'

/**
 * Escolhe quais casos o treino de PLL ou OLL sorteia: todos, os que você está
 * aprendendo (marcados na página Aprender) ou escolhidos um por um.
 *
 * Carregado só quando abre, porque traz o banco de algoritmos.
 */
export default function TrainingCasesDialog({ open, onOpenChange, setId, config, learningCount, onChange }) {
  const { t } = useTranslation()
  const set = findAlgSet(setId)
  const kpuzzle = useKpuzzle()
  const picked = new Set(config.picked)
  const total = setCases(set).length

  const picking = config.scope === 'pick'
  const patterns = useMemo(() => {
    if (!kpuzzle || !picking) return {}
    return Object.fromEntries(setCases(findAlgSet(setId)).map((item) => [item.id, algCase(kpuzzle, item.algs[0]).pattern]))
  }, [kpuzzle, setId, picking])

  const update = (changes) => onChange({ ...config, ...changes })
  const toggle = (id) => update({ picked: picked.has(id) ? config.picked.filter((item) => item !== id) : [...config.picked, id] })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl" data-testid="training-cases-dialog">
        <DialogHeader>
          <DialogTitle>{t('trainingCases.title', { set: setId.toUpperCase() })}</DialogTitle>
          <DialogDescription>{t('trainingCases.description')}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-1" role="radiogroup" aria-label={t('trainingCases.title', { set: setId.toUpperCase() })}>
          {TRAINING_SCOPES.map((scope) => (
            <label
              key={scope}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm',
                config.scope === scope && 'border-primary/50 bg-muted',
              )}
            >
              <input
                type="radio"
                name="training-scope"
                value={scope}
                checked={config.scope === scope}
                onChange={() => update({ scope })}
                data-testid={`training-scope-${scope}`}
                className="accent-primary"
              />
              <span className="flex-1">{t(`trainingCases.scope.${scope}`)}</span>
              {scope === 'learning' && <span className="text-muted-foreground">{learningCount}</span>}
              {scope === 'pick' && <span className="text-muted-foreground">{config.picked.length}</span>}
            </label>
          ))}
        </div>

        {config.scope === 'learning' && learningCount === 0 && (
          <p className="text-sm text-muted-foreground" data-testid="training-cases-empty">
            {t('trainingCases.learningEmpty')}
          </p>
        )}

        {config.scope === 'pick' && (
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex-1 text-sm text-muted-foreground">
                {t('trainingCases.selected', { count: config.picked.length, total })}
              </span>
              <Button size="sm" variant="outline" onClick={() => update({ picked: setCases(set).map((item) => item.id) })}>
                {t('trainingCases.selectAll')}
              </Button>
              <Button size="sm" variant="outline" onClick={() => update({ picked: [] })}>
                {t('trainingCases.selectNone')}
              </Button>
            </div>
            {config.picked.length === 0 && <p className="text-sm text-muted-foreground">{t('trainingCases.pickEmpty')}</p>}
            {set.groups.map((group) => (
              <section key={group.id}>
                <h3 className="mb-1.5 text-sm font-medium">{t(`learn.algs.${setId}.groups.${group.id}`)}</h3>
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                  {group.cases.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={picked.has(item.id)}
                      data-testid="training-case"
                      onClick={() => toggle(item.id)}
                      className={cn(
                        'flex flex-col items-center gap-1 rounded-md border p-1.5 text-xs transition-colors',
                        picked.has(item.id) ? 'border-primary bg-primary/10 font-medium' : 'opacity-60 hover:opacity-100',
                      )}
                    >
                      <CaseDiagram kind={caseKind(set, group)} pattern={patterns[item.id]} title={item.name} className="size-12" />
                      {item.name}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
