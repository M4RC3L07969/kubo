import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PenaltyButtons } from '@/components/penalty-buttons'
import { Button } from '@/components/ui/button'

/**
 * Atalhos para o último tempo: OK / +2 / DNF e apagar (pede confirmação).
 */
export function LastSolveActions({ solve, onPenalty, onDelete }) {
  const { t } = useTranslation()
  const [confirmingId, setConfirmingId] = useState(null)
  const confirming = confirmingId === solve.id

  return (
    <div className="flex items-center gap-1">
      <PenaltyButtons value={solve.penalty} onChange={(penalty) => onPenalty(solve.id, penalty)} />
      {confirming ? (
        <>
          <Button
            variant="destructive"
            size="sm"
            onClick={(event) => {
              event.currentTarget.blur()
              setConfirmingId(null)
              onDelete(solve.id)
            }}
          >
            {t('lastSolve.confirm')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(event) => {
              event.currentTarget.blur()
              setConfirmingId(null)
            }}
          >
            {t('lastSolve.no')}
          </Button>
        </>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          onClick={(event) => {
            event.currentTarget.blur()
            setConfirmingId(solve.id)
          }}
          aria-label={t('lastSolve.delete')}
          title={t('lastSolve.delete')}
        >
          <Trash2 />
        </Button>
      )}
    </div>
  )
}
