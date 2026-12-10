import { Cloud, CloudAlert, CloudCheck, LogIn, LogOut, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatDate } from '@/i18n'

function StatusIcon({ status, pending }) {
  if (status === 'syncing') return <RefreshCw className="animate-spin" />
  if (status === 'error') return <CloudAlert className="text-destructive" />
  if (pending) return <Cloud />
  return <CloudCheck />
}

function statusText({ status, pending, lastSyncAt }, t) {
  if (status === 'syncing') return t('account.syncing')
  if (status === 'error') return t('account.error')
  if (pending) return t('account.pending')
  if (lastSyncAt) return t('account.syncedAt', { time: formatDate(lastSyncAt, { timeStyle: 'short' }) })
  return t('account.synced')
}

/**
 * Login com Google e estado da sincronização. Não aparece quando o Supabase
 * não está configurado (o kubo funciona só no navegador).
 */
export function AccountButton({ sync }) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!sync.enabled || !sync.authReady) return null

  if (!sync.user) {
    return (
      <Button variant="outline" size="sm" onClick={sync.signIn} title={t('account.signInHint')}>
        <LogIn />
        <span>
          {t('account.signIn')}
          <span className="hidden sm:inline">{t('account.withGoogle')}</span>
        </span>
      </Button>
    )
  }

  const email = sync.user.email ?? t('account.yourAccount')
  const avatar = sync.user.user_metadata?.avatar_url

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)} aria-label={t('account.accountAndSync')} title={statusText(sync, t)}>
        <StatusIcon status={sync.status} pending={sync.pending} />
        {avatar ? (
          <img src={avatar} alt="" className="size-6 rounded-full" referrerPolicy="no-referrer" />
        ) : (
          <span className="flex size-6 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase">
            {email[0]}
          </span>
        )}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{t('account.title')}</DialogTitle>
            <DialogDescription>{email}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-2 text-sm">
            <p className="flex items-center gap-2">
              <StatusIcon status={sync.status} pending={sync.pending} /> {statusText(sync, t)}
            </p>
            {sync.error && <p className="text-destructive">{t(sync.error)}</p>}
            <p className="text-muted-foreground">
              {t('account.explanation')}
            </p>
          </div>

          <DialogFooter className="sm:justify-between">
            <Button variant="outline" onClick={sync.syncNow} disabled={sync.status === 'syncing'}>
              <RefreshCw /> {t('account.syncNow')}
            </Button>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                try {
                  await sync.signOut()
                  setOpen(false)
                } finally {
                  setBusy(false)
                }
              }}
            >
              <LogOut /> {t('account.signOut')}
            </Button>
          </DialogFooter>
          <p className="text-xs text-muted-foreground">
            {t('account.signOutNote')}{' '}
            <a className="underline" href={`${import.meta.env.BASE_URL}privacidade.html${i18n.language === 'en-US' ? '#en' : ''}`}>
              {t('account.privacy')}
            </a>
            .
          </p>
        </DialogContent>
      </Dialog>
    </>
  )
}
