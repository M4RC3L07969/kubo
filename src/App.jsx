import { Settings } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { AccountButton } from '@/components/account-button'
import { SettingsDialog } from '@/components/settings-dialog'
import { Button } from '@/components/ui/button'
import { useKuboData } from '@/hooks/use-kubo-data'
import { useLanguage } from '@/hooks/use-language'
import { useRoute } from '@/hooks/use-route'
import { useSync } from '@/hooks/use-sync'
import { useTheme } from '@/hooks/use-theme'
import { TimerPage } from '@/pages/timer-page'

const LearnPage = lazy(() => import('@/pages/learn-page'))

/**
 * Casca do app: dados, sincronização, tema, idioma e opções valem para todas
 * as páginas; o `#` do endereço escolhe a página (timer ou aprender).
 */
export default function App() {
  const { t } = useTranslation()
  const { data, session, settings, saveFailed, actions } = useKuboData()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const route = useRoute()

  useTheme(settings.theme)
  useLanguage(settings.language)
  const sync = useSync({ data, applySync: actions.applySync })

  const headerRight = (
    <>
      {saveFailed && (
        <span className="text-xs text-destructive" title={t('app.saveFailedHint')}>
          {t('app.saveFailed')}
        </span>
      )}
      <AccountButton sync={sync} />
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setSettingsOpen(true)}
        aria-label={t('app.options')}
        title={t('app.options')}
      >
        <Settings />
      </Button>
    </>
  )

  return (
    <>
      {route.page === 'learn' ? (
        <Suspense fallback={null}>
          <LearnPage
            section={route.section}
            headerRight={headerRight}
            progress={data.algs}
            onProgress={actions.setAlgProgress}
          />
        </Suspense>
      ) : (
        <TimerPage data={data} session={session} settings={settings} actions={actions} headerRight={headerRight} />
      )}

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        data={data}
        onChange={actions.updateSettings}
        onImport={actions.replaceAll}
        onImportCsTimer={actions.importSessions}
      />
    </>
  )
}
