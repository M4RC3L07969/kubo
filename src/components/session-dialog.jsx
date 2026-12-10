import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { EventSelect } from '@/components/event-select'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { defaultInspection } from '@/lib/constants'
import { isSessionNameTaken } from '@/lib/storage'

function SessionForm({ mode, session, sessions, suggestedName, canDelete, onSave, onDelete, onCancel }) {
  const { t } = useTranslation()
  const [name, setName] = useState(session?.name ?? suggestedName)
  const [event, setEvent] = useState(session?.event ?? '333')
  const [inspection, setInspection] = useState(session?.inspection ?? true)
  const [confirming, setConfirming] = useState(false)
  const trimmed = name.trim()
  const duplicate = trimmed !== '' && isSessionNameTaken(trimmed, sessions, session?.id ?? null)

  return (
    <form
      className="grid gap-4"
      onSubmit={(formEvent) => {
        formEvent.preventDefault()
        if (trimmed && !duplicate) onSave({ name: trimmed, event, inspection })
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="session-name">{t('session.name')}</Label>
        <Input
          id="session-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          autoFocus
          aria-invalid={duplicate}
          aria-describedby={duplicate ? 'session-name-error' : undefined}
        />
        {duplicate && (
          <p id="session-name-error" className="text-sm text-destructive">
            {t('session.duplicate')}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="session-event">{t('session.event')}</Label>
        <EventSelect
          id="session-event"
          value={event}
          onChange={(next) => {
            if (defaultInspection(next) !== defaultInspection(event)) setInspection(defaultInspection(next))
            setEvent(next)
          }}
          className="w-full"
        />
      </div>

      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="session-inspection" className="flex-col items-start gap-1">
          {t('session.inspection')}
          <span className="text-xs font-normal text-muted-foreground">{t('session.inspectionHint')}</span>
        </Label>
        <Switch id="session-inspection" checked={inspection} onCheckedChange={setInspection} />
      </div>

      <DialogFooter className="sm:justify-between">
        {mode === 'edit' && canDelete ? (
          confirming ? (
            <Button type="button" variant="destructive" onClick={onDelete}>
              {t('session.deleteConfirm', { count: session.solves.length })}
            </Button>
          ) : (
            <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
              {t('session.delete')}
            </Button>
          )
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={onCancel}>
            {t('session.cancel')}
          </Button>
          <Button type="submit" disabled={!trimmed || duplicate}>
            {mode === 'create' ? t('session.createButton') : t('session.save')}
          </Button>
        </div>
      </DialogFooter>
    </form>
  )
}

/**
 * Janela para criar uma sessão ou editar/apagar a atual.
 *
 * @param {{ mode: null|'create'|'edit' }} props `null` = fechada
 */
export function SessionDialog({ mode, session, sessions, suggestedName, canDelete, onClose, onCreate, onUpdate, onDelete }) {
  const { t } = useTranslation()
  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      {mode !== null && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{mode === 'create' ? t('session.create') : t('session.edit')}</DialogTitle>
            <DialogDescription>
              {t('session.description')}
            </DialogDescription>
          </DialogHeader>
          <SessionForm
            key={`${mode}-${session?.id}`}
            mode={mode}
            session={mode === 'edit' ? session : null}
            sessions={sessions}
            suggestedName={suggestedName}
            canDelete={canDelete}
            onCancel={onClose}
            onSave={(values) => {
              if (mode === 'create') onCreate(values)
              else onUpdate(session.id, values)
              onClose()
            }}
            onDelete={() => {
              onDelete(session.id)
              onClose()
            }}
          />
        </DialogContent>
      )}
    </Dialog>
  )
}
