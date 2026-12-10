import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { PENALTY } from '@/lib/constants'

const OPTIONS = [
  { value: PENALTY.none, label: 'OK' },
  { value: PENALTY.plusTwo, label: '+2' },
  { value: PENALTY.dnf, label: 'DNF' },
]

/**
 * Botões OK / +2 / DNF; o atual fica destacado.
 */
export function PenaltyButtons({ value, onChange, size = 'sm' }) {
  const { t } = useTranslation()
  return (
    <div className="flex gap-1" role="group" aria-label={t('penalty.label')}>
      {OPTIONS.map((option) => (
        <Button
          key={option.value}
          size={size}
          variant={value === option.value ? 'secondary' : 'ghost'}
          aria-pressed={value === option.value}
          onClick={(event) => {
            event.currentTarget.blur()
            onChange(option.value)
          }}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}
