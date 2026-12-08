import { useState } from 'react'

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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { EVENTS } from '@/lib/constants'

function SessionForm({ mode, session, suggestedName, canDelete, onSave, onDelete, onCancel }) {
  const [name, setName] = useState(session?.name ?? suggestedName)
  const [event, setEvent] = useState(session?.event ?? '333')
  const [inspection, setInspection] = useState(session?.inspection ?? true)
  const [confirming, setConfirming] = useState(false)
  const trimmed = name.trim()

  return (
    <form
      className="grid gap-4"
      onSubmit={(formEvent) => {
        formEvent.preventDefault()
        if (trimmed) onSave({ name: trimmed, event, inspection })
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="session-name">Nome</Label>
        <Input id="session-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoFocus />
      </div>

      <div className="grid gap-2">
        <Label>Cubo</Label>
        <Select value={event} onValueChange={setEvent}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EVENTS.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="session-inspection" className="flex-col items-start gap-1">
          Inspeção de 15 s
          <span className="text-xs font-normal text-muted-foreground">Desligue para treinar às cegas (BLD).</span>
        </Label>
        <Switch id="session-inspection" checked={inspection} onCheckedChange={setInspection} />
      </div>

      <DialogFooter className="sm:justify-between">
        {mode === 'edit' && canDelete ? (
          confirming ? (
            <Button type="button" variant="destructive" onClick={onDelete}>
              Apagar sessão e {session.solves.length} tempo(s)
            </Button>
          ) : (
            <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
              Apagar sessão
            </Button>
          )
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" disabled={!trimmed}>
            {mode === 'create' ? 'Criar' : 'Salvar'}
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
export function SessionDialog({ mode, session, suggestedName, canDelete, onClose, onCreate, onUpdate, onDelete }) {
  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      {mode !== null && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{mode === 'create' ? 'Nova sessão' : 'Editar sessão'}</DialogTitle>
            <DialogDescription>
              Cada sessão guarda os próprios tempos, médias e recordes.
            </DialogDescription>
          </DialogHeader>
          <SessionForm
            key={`${mode}-${session?.id}`}
            mode={mode}
            session={mode === 'edit' ? session : null}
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
