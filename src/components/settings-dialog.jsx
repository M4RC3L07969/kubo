import { Download, Upload } from 'lucide-react'
import { useRef, useState } from 'react'

import { CsTimerImport } from '@/components/cstimer-import'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { downloadBackup, parseBackup } from '@/lib/storage'

const FIELDS = [
  {
    key: 'inspectionDirection',
    label: 'Contagem da inspeção',
    options: [
      { value: 'up', label: 'Crescente (0 → 15)' },
      { value: 'down', label: 'Decrescente (15 → 1)' },
    ],
  },
  {
    key: 'inspectionAlert',
    label: 'Aviso aos 8 s e 12 s',
    options: [
      { value: 'voice', label: 'Voz' },
      { value: 'beep', label: 'Bipe' },
      { value: 'none', label: 'Só na tela' },
    ],
  },
  {
    key: 'runningDisplay',
    label: 'Tempo durante a resolução',
    options: [
      { value: 'hundredths', label: 'Centésimos' },
      { value: 'tenths', label: 'Décimos' },
      { value: 'hidden', label: 'Escondido' },
    ],
  },
  {
    key: 'scrambleImage',
    label: 'Desenho do embaralhamento',
    options: [
      { value: 'show', label: 'Mostrar' },
      { value: 'hide', label: 'Esconder' },
    ],
  },
  {
    key: 'trainingCross',
    label: 'Cruz nos treinos de 3x3',
    options: [
      { value: 'white', label: 'Branca' },
      { value: 'yellow', label: 'Amarela' },
    ],
  },
  {
    key: 'theme',
    label: 'Tema',
    options: [
      { value: 'system', label: 'Igual ao sistema' },
      { value: 'light', label: 'Claro' },
      { value: 'dark', label: 'Escuro' },
    ],
  },
]

function countSolves(data) {
  return data.sessions.reduce((total, session) => total + session.solves.length, 0)
}

/**
 * Opções do app e backup dos dados (exportar/importar JSON).
 */
export function SettingsDialog({ open, onOpenChange, data, onChange, onImport, onImportCsTimer }) {
  const fileInput = useRef(null)
  const [pendingImport, setPendingImport] = useState(null)
  const [importError, setImportError] = useState(null)

  function close(nextOpen) {
    if (!nextOpen) {
      setPendingImport(null)
      setImportError(null)
    }
    onOpenChange(nextOpen)
  }

  async function readFile(file) {
    setImportError(null)
    setPendingImport(null)
    if (!file) return
    try {
      setPendingImport(parseBackup(await file.text()))
    } catch (error) {
      setImportError(error.message)
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Opções</DialogTitle>
          <DialogDescription>
            Segurar a barra por 0,3 s para começar. Inspeção ligada ou desligada fica em cada sessão.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          {FIELDS.map((field) => (
            <div key={field.key} className="flex items-center justify-between gap-4">
              <Label htmlFor={`setting-${field.key}`}>{field.label}</Label>
              <Select value={data.settings[field.key]} onValueChange={(value) => onChange({ [field.key]: value })}>
                <SelectTrigger id={`setting-${field.key}`} className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {field.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>

        <Separator />

        <div className="grid gap-3">
          <div>
            <p className="text-sm font-medium">Dados</p>
            <p className="text-sm text-muted-foreground">
              {data.sessions.length} sessão(ões), {countSolves(data)} tempo(s), salvos neste navegador.
              Exporte de vez em quando para não perder nada.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => downloadBackup(data)}>
              <Download /> Exportar JSON
            </Button>
            <Button variant="outline" onClick={() => fileInput.current?.click()}>
              <Upload /> Importar JSON
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              data-testid="backup-file"
              className="hidden"
              onChange={(event) => {
                readFile(event.target.files?.[0])
                event.target.value = ''
              }}
            />
          </div>
          {importError && <p className="text-sm text-destructive">{importError}</p>}
          {pendingImport && (
            <div className="rounded-md border p-3 text-sm">
              <p>
                O arquivo tem {pendingImport.sessions.length} sessão(ões) e {countSolves(pendingImport)} tempo(s).
                Importar <strong>substitui tudo</strong> o que está salvo agora.
              </p>
              <DialogFooter className="mt-3">
                <Button variant="ghost" size="sm" onClick={() => setPendingImport(null)}>
                  Cancelar
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    onImport(pendingImport)
                    close(false)
                  }}
                >
                  Substituir
                </Button>
              </DialogFooter>
            </div>
          )}
        </div>

        <Separator />

        <CsTimerImport existingSessions={data.sessions} onImport={onImportCsTimer} />
      </DialogContent>
    </Dialog>
  )
}
