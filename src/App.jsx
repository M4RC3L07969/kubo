import { Pencil, Plus, Settings } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { AccountButton } from '@/components/account-button'
import { AverageDialog } from '@/components/average-dialog'
import { ChartDialog } from '@/components/chart-dialog'
import { EventSelect } from '@/components/event-select'
import { LastSolveActions } from '@/components/last-solve-actions'
import { ScrambleBar } from '@/components/scramble-bar'
import { ScramblePreview } from '@/components/scramble-preview'
import { SessionDialog } from '@/components/session-dialog'
import { SettingsDialog } from '@/components/settings-dialog'
import { SiteFooter } from '@/components/site-footer'
import { SolveDialog } from '@/components/solve-dialog'
import { SolveList } from '@/components/solve-list'
import { StatsPanel } from '@/components/stats-panel'
import { TimerDisplay } from '@/components/timer-display'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { useCoarsePointer } from '@/hooks/use-coarse-pointer'
import { useKuboData } from '@/hooks/use-kubo-data'
import { useLanguage } from '@/hooks/use-language'
import { useScrambles } from '@/hooks/use-scrambles'
import { useSync } from '@/hooks/use-sync'
import { useTheme } from '@/hooks/use-theme'
import { useTimer } from '@/hooks/use-timer'
import { playInspectionAlert } from '@/lib/alerts'
import { defaultInspection, eventName, PENALTY } from '@/lib/constants'
import { inspectionPenalty } from '@/lib/inspection'
import { averageDetail, computeSessionStats } from '@/lib/stats'
import { scrambleKey } from '@/lib/scramble'
import { nextSessionName } from '@/lib/storage'
import { formatMs } from '@/lib/time'
import { PHASE } from '@/lib/timer-machine'
import { cn } from '@/lib/utils'

function hintKey(inspection, touchDevice) {
  if (touchDevice) return inspection ? 'hint.touchInspection' : 'hint.touch'
  return inspection ? 'hint.keyboardInspection' : 'hint.keyboard'
}

export default function App() {
  const { t } = useTranslation()
  const { data, session, settings, saveFailed, actions } = useKuboData()
  const scrambles = useScrambles(scrambleKey(session.event, settings.trainingCross))
  const [selectedSolveId, setSelectedSolveId] = useState(null)
  const [sessionDialog, setSessionDialog] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [statView, setStatView] = useState(null)
  const [chartOpen, setChartOpen] = useState(false)

  useTheme(settings.theme)
  useLanguage(settings.language)
  const touchDevice = useCoarsePointer()
  const sync = useSync({ data, applySync: actions.applySync })

  const stats = useMemo(() => computeSessionStats(session.solves), [session.solves])

  const handleSolve = useCallback(
    (result) => {
      actions.addSolve(session.id, {
        ms: Math.round(result.ms),
        penalty: result.forcedDnf ? PENALTY.dnf : inspectionPenalty(result.inspectionMs),
        scramble: scrambles.scramble ?? '',
        event: session.event,
        inspectionMs: result.inspectionMs === null ? null : Math.round(result.inspectionMs),
      })
      scrambles.next()
    },
    [actions, session.id, session.event, scrambles],
  )

  const handleWarning = useCallback(
    (warning) => playInspectionAlert(warning, settings.inspectionAlert),
    [settings.inspectionAlert],
  )

  const timer = useTimer({
    useInspection: session.inspection,
    onSolve: handleSolve,
    onInspectionWarning: handleWarning,
  })

  const idle = timer.state.phase === PHASE.idle
  const focusMode = timer.state.phase === PHASE.running
  const lastSolve = session.solves.at(-1) ?? null
  const selectedIndex = session.solves.findIndex((solve) => solve.id === selectedSolveId)
  const selectedSolve = selectedIndex >= 0 ? session.solves[selectedIndex] : null

  const selectSolve = useCallback((id) => setSelectedSolveId(id), [])
  const openChart = useCallback(() => setChartOpen(true), [])
  const changeEvent = useCallback(
    (event) => {
      const update = { event }
      if (defaultInspection(event) !== defaultInspection(session.event)) update.inspection = defaultInspection(event)
      actions.updateSessionInfo(session.id, update)
    },
    [actions, session.id, session.event],
  )
  const openStat = useCallback(
    ({ key, index, kind }) => {
      if (key === 'single') setSelectedSolveId(session.solves[index]?.id ?? null)
      else setStatView({ key, index, kind, sessionId: session.id })
    },
    [session.solves, session.id],
  )
  const statDetail = useMemo(
    () =>
      statView && statView.sessionId === session.id
        ? averageDetail(session.solves, statView.key, statView.index)
        : null,
    [statView, session.solves, session.id],
  )
  const setPenalty = useCallback(
    (solveId, penalty) => actions.setPenalty(session.id, solveId, penalty),
    [actions, session.id],
  )
  const deleteSolve = useCallback(
    (solveId) => {
      actions.deleteSolve(session.id, solveId)
      setSelectedSolveId(null)
    },
    [actions, session.id],
  )

  const hideWhileSolving = cn('transition-opacity duration-200', focusMode && 'pointer-events-none opacity-0')

  return (
    <div className="flex min-h-full flex-col lg:h-full">
      <header className={cn('flex flex-wrap items-center gap-2 border-b px-3 py-2 sm:gap-x-4 sm:px-4', hideWhileSolving)}>
        <div className="flex items-center gap-2">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-6" />
          <span className="text-lg font-semibold tracking-tight">kubo</span>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-1 sm:flex-none">
          <Select value={session.id} onValueChange={actions.selectSession} disabled={!idle}>
            <SelectTrigger className="w-full min-w-0 sm:w-48" aria-label={t('session.label')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {data.sessions.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                  <span className="text-muted-foreground">
                    {eventName(item.event)} · {item.solves.length}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="icon" disabled={!idle} onClick={() => setSessionDialog('edit')} aria-label={t('session.edit')} title={t('session.edit')}>
            <Pencil />
          </Button>
          <Button variant="ghost" size="icon" disabled={!idle} onClick={() => setSessionDialog('create')} aria-label={t('session.create')} title={t('session.create')}>
            <Plus />
          </Button>
        </div>

        <div className="flex w-full items-center gap-3 sm:w-auto sm:flex-1 sm:gap-4">
          <EventSelect
            value={session.event}
            onChange={changeEvent}
            disabled={!idle}
            className="w-32"
          />

          <div className="flex items-center gap-2" title={t('app.inspectionHint')}>
            <Switch
              id="inspection"
              checked={session.inspection}
              disabled={!idle}
              onCheckedChange={(inspection) => actions.updateSessionInfo(session.id, { inspection })}
            />
            <Label htmlFor="inspection">{t('app.inspection')}</Label>
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {saveFailed && (
              <span className="text-xs text-destructive" title={t('app.saveFailedHint')}>
                {t('app.saveFailed')}
              </span>
            )}
            <AccountButton sync={sync} />
            <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)} aria-label={t('app.options')} title={t('app.options')}>
              <Settings />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <main className="order-1 flex min-h-[70vh] flex-1 flex-col lg:order-2 lg:min-h-0">
          <div className={hideWhileSolving}>
            <ScrambleBar
              scramble={scrambles.scramble}
              loading={scrambles.loading}
              error={scrambles.error}
              hasPrevious={scrambles.hasPrevious}
              disabled={!idle}
              onPrevious={scrambles.previous}
              onNext={scrambles.next}
              onRetry={scrambles.retry}
            />
          </div>

          <div
            className="relative flex flex-1 touch-none flex-col items-center justify-center gap-6 px-4 py-10 select-none [-webkit-touch-callout:none]"
            data-testid="timer-area"
            {...timer.touchHandlers}
          >
            {settings.scrambleImage === 'show' && (
              <ScramblePreview
                eventId={session.event}
                scramble={scrambles.scramble}
                hidden={!idle}
                className="absolute top-2 right-2 h-24 w-32 sm:top-auto sm:right-4 sm:bottom-4 sm:h-40 sm:w-56"
              />
            )}
            <TimerDisplay state={timer.state} now={timer.now} settings={settings} lastSolve={lastSolve} />

            <div className={cn('flex min-h-20 flex-col items-center gap-3', idle && lastSolve ? '' : 'invisible')}>
              {lastSolve && (
                <div data-no-timer>
                  <LastSolveActions solve={lastSolve} onPenalty={setPenalty} onDelete={deleteSolve} />
                </div>
              )}
              <p className="flex gap-6 font-timer text-xl text-muted-foreground tabular-nums sm:text-2xl">
                <span>ao5: {formatMs(stats.current.ao5)}</span>
                <span>ao12: {formatMs(stats.current.ao12)}</span>
              </p>
            </div>

            <p className={cn('text-center text-xs text-muted-foreground', hideWhileSolving, !idle && 'invisible')}>
              {t(hintKey(session.inspection, touchDevice))}
            </p>
          </div>
        </main>

        <aside
          className={cn(
            'order-2 flex flex-col border-t lg:order-1 lg:w-96 lg:min-h-0 lg:border-t-0 lg:border-r',
            hideWhileSolving,
          )}
        >
          <StatsPanel stats={stats} onOpen={openStat} onOpenChart={openChart} />
          <Separator className="mt-3" />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <SolveList key={session.id} solves={session.solves} stats={stats} onSelect={selectSolve} />
          </div>
          <SiteFooter />
        </aside>
      </div>

      {chartOpen && <ChartDialog key={session.id} open onOpenChange={setChartOpen} session={session} stats={stats} />}

      <AverageDialog
        detail={statDetail}
        kind={statView?.kind}
        eventId={session.event}
        onClose={() => setStatView(null)}
        onSelectSolve={(id) => {
          setStatView(null)
          setSelectedSolveId(id)
        }}
      />

      <SolveDialog
        solve={selectedSolve}
        number={selectedIndex + 1}
        onClose={() => setSelectedSolveId(null)}
        onPenalty={setPenalty}
        onDelete={deleteSolve}
      />

      <SessionDialog
        mode={sessionDialog}
        session={session}
        sessions={data.sessions}
        suggestedName={nextSessionName(data.sessions)}
        canDelete
        onClose={() => setSessionDialog(null)}
        onCreate={({ name, event, inspection }) => actions.createSession(name, event, inspection)}
        onUpdate={actions.updateSessionInfo}
        onDelete={actions.deleteSession}
      />

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        data={data}
        onChange={actions.updateSettings}
        onImport={actions.replaceAll}
        onImportCsTimer={actions.importSessions}
      />
    </div>
  )
}
