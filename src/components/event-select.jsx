import { useTranslation } from 'react-i18next'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { EVENT_GROUPS, EVENTS, eventGroupName, eventName } from '@/lib/constants'

/**
 * Menu de modalidades, agrupado (Cubos, Outros, Uma mão, Às cegas, Treinos).
 */
export function EventSelect({ value, onChange, disabled, className, id, ariaLabel }) {
  const { t } = useTranslation()

  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger id={id} className={className} aria-label={ariaLabel ?? t('events.label')}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {EVENT_GROUPS.map((group) => (
          <SelectGroup key={group}>
            <SelectLabel>{eventGroupName(group)}</SelectLabel>
            {EVENTS.filter((event) => event.group === group).map((event) => (
              <SelectItem key={event.id} value={event.id}>
                {eventName(event.id)}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  )
}
