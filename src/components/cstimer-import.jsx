import { FileUp } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { eventName } from '@/lib/constants'
import { parseCsTimerExport } from '@/lib/cstimer-import'

/**
 * Importa o arquivo exportado pelo csTimer. Mostra o que foi encontrado antes
 * de importar; sessões que já foram importadas antes são puladas.
 */
export function CsTimerImport({ existingSessions, onImport }) {
  const { t } = useTranslation()
  const fileInput = useRef(null)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)
  const [done, setDone] = useState(null)

  const known = new Set(existingSessions.map((session) => session.source?.fingerprint).filter(Boolean))

  async function readFile(file) {
    setError(null)
    setPreview(null)
    setDone(null)
    if (!file) return
    try {
      const result = parseCsTimerExport(await file.text())
      const sessions = result.sessions.map((session) => ({
        session,
        duplicate: known.has(session.source.fingerprint),
      }))
      setPreview({ sessions, skipped: result.skipped })
    } catch (readError) {
      setError(readError.message)
    }
  }

  const toImport = preview ? preview.sessions.filter((item) => !item.duplicate).map((item) => item.session) : []
  const solveCount = toImport.reduce((total, session) => total + session.solves.length, 0)

  return (
    <div className="grid gap-3">
      <div>
        <p className="text-sm font-medium">{t('csTimer.title')}</p>
        <p className="text-sm text-muted-foreground">
          {t('csTimer.help')}
        </p>
      </div>
      <div>
        <Button variant="outline" onClick={() => fileInput.current?.click()}>
          <FileUp /> {t('csTimer.choose')}
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept=".txt,.json,text/plain,application/json"
          className="hidden"
          data-testid="cstimer-file"
          onChange={(event) => {
            readFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {done && <p className="text-sm text-muted-foreground">{done}</p>}

      {preview && (
        <div className="grid gap-2 rounded-md border p-3 text-sm" data-testid="cstimer-preview">
          {preview.sessions.length === 0 && <p>{t('csTimer.none')}</p>}
          {preview.sessions.length > 0 && (
            <ul className="grid gap-1">
              {preview.sessions.map(({ session, duplicate }) => (
                <li key={session.id} className="flex justify-between gap-3">
                  <span className={duplicate ? 'text-muted-foreground line-through' : ''}>
                    {session.name} · {eventName(session.event)}
                    {!session.inspection && ` · ${t('csTimer.noInspection')}`}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {duplicate ? t('csTimer.alreadyImported') : t('csTimer.solves', { count: session.solves.length })}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {preview.skipped.length > 0 && (
            <p className="text-muted-foreground">
              {t('csTimer.skipped', {
                list: preview.skipped.map((item) => `${item.name} (${item.count})`).join(', '),
              })}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" size="sm" onClick={() => setPreview(null)}>
              {t('csTimer.cancel')}
            </Button>
            <Button
              size="sm"
              disabled={toImport.length === 0}
              onClick={() => {
                onImport(toImport)
                setPreview(null)
                setDone(
                  t('csTimer.done', {
                    sessions: t('counts.sessions', { count: toImport.length }),
                    solves: t('counts.solves', { count: solveCount }),
                  }),
                )
              }}
            >
              {t('csTimer.import', { count: toImport.length })}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
