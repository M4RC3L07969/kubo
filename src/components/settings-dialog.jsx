import { Download, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'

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
import { HOLD_OPTIONS, holdSeconds } from '@/lib/constants'
import { downloadBackup, parseBackup } from '@/lib/storage'

/** Opções mostradas, na ordem. Os textos vêm de `settings.fields` e `settings.options`. */
const FIELDS = [
  { key: 'timerInput', options: ['keyboard', 'typing', 'stackmat', 'gan'] },
  { key: 'holdTime', options: HOLD_OPTIONS },
  { key: 'language', options: ['auto', 'pt-BR', 'en-US'] },
  { key: 'inspectionDirection', options: ['up', 'down'] },
  { key: 'inspectionAlert', options: ['voice', 'beep', 'none'] },
  { key: 'runningDisplay', options: ['hundredths', 'tenths', 'hidden'] },
  { key: 'scrambleImage', options: ['show', 'hide'] },
  { key: 'trainingCross', options: ['white', 'yellow'] },
  { key: 'theme', options: ['system', 'light', 'dark'] },
]

function countSolves(data) {
  return data.sessions.reduce((total, session) => total + session.solves.length, 0)
}

/**
 * Opções do app e backup dos dados (exportar/importar JSON).
 */
export function SettingsDialog({ open, onOpenChange, data, onChange, onImport, onImportCsTimer }) {
  const { t, i18n } = useTranslation()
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
          <DialogTitle>{t('settings.title')}</DialogTitle>
          <DialogDescription>
            {t('settings.description', { seconds: holdSeconds(data.settings.holdTime, i18n.language) })}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          {FIELDS.map((field) => (
            <div key={field.key} className="flex items-center justify-between gap-4">
              <Label htmlFor={`setting-${field.key}`}>{t(`settings.fields.${field.key}`)}</Label>
              <Select value={data.settings[field.key]} onValueChange={(value) => onChange({ [field.key]: value })}>
                <SelectTrigger id={`setting-${field.key}`} className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {field.options.map((option) => (
                    <SelectItem key={option} value={option}>
                      {t(`settings.options.${field.key}.${option}`)}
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
            <p className="text-sm font-medium">{t('settings.data')}</p>
            <p className="text-sm text-muted-foreground">
              {t('settings.dataSummary', {
                sessions: t('counts.sessions', { count: data.sessions.length }),
                solves: t('counts.solves', { count: countSolves(data) }),
              })}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => downloadBackup(data)}>
              <Download /> {t('settings.export')}
            </Button>
            <Button variant="outline" onClick={() => fileInput.current?.click()}>
              <Upload /> {t('settings.import')}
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
                {t('settings.importSummary', {
                  sessions: t('counts.sessions', { count: pendingImport.sessions.length }),
                  solves: t('counts.solves', { count: countSolves(pendingImport) }),
                })}{' '}
                <Trans i18nKey="settings.importReplaces" components={{ strong: <strong /> }} />
              </p>
              <DialogFooter className="mt-3">
                <Button variant="ghost" size="sm" onClick={() => setPendingImport(null)}>
                  {t('settings.cancel')}
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    onImport(pendingImport)
                    close(false)
                  }}
                >
                  {t('settings.replace')}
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
