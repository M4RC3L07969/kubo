import { Cloud, CloudAlert, CloudCheck, LogIn, LogOut, RefreshCw } from 'lucide-react'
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

const TIME_FORMAT = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short' })

function StatusIcon({ status, pending }) {
  if (status === 'syncing') return <RefreshCw className="animate-spin" />
  if (status === 'error') return <CloudAlert className="text-destructive" />
  if (pending) return <Cloud />
  return <CloudCheck />
}

function statusText({ status, pending, lastSyncAt }) {
  if (status === 'syncing') return 'Sincronizando…'
  if (status === 'error') return 'Não sincronizado'
  if (pending) return 'Alterações esperando para enviar'
  if (lastSyncAt) return `Sincronizado às ${TIME_FORMAT.format(lastSyncAt)}`
  return 'Sincronizado'
}

/**
 * Login com Google e estado da sincronização. Não aparece quando o Supabase
 * não está configurado (o kubo funciona só no navegador).
 */
export function AccountButton({ sync }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!sync.enabled || !sync.authReady) return null

  if (!sync.user) {
    return (
      <Button variant="outline" size="sm" onClick={sync.signIn} title="Sincronize seus tempos entre aparelhos">
        <LogIn /> Entrar<span className="hidden sm:inline"> com Google</span>
      </Button>
    )
  }

  const email = sync.user.email ?? 'sua conta'
  const avatar = sync.user.user_metadata?.avatar_url

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)} aria-label="Conta e sincronização" title={statusText(sync)}>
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
            <DialogTitle>Conta</DialogTitle>
            <DialogDescription>{email}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-2 text-sm">
            <p className="flex items-center gap-2">
              <StatusIcon status={sync.status} pending={sync.pending} /> {statusText(sync)}
            </p>
            {sync.error && <p className="text-destructive">{sync.error}</p>}
            <p className="text-muted-foreground">
              Seus tempos ficam salvos neste aparelho e na sua conta, e aparecem iguais em todo aparelho em que você
              entrar. Só você tem acesso a eles.
            </p>
          </div>

          <DialogFooter className="sm:justify-between">
            <Button variant="outline" onClick={sync.syncNow} disabled={sync.status === 'syncing'}>
              <RefreshCw /> Sincronizar agora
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
              <LogOut /> Sair
            </Button>
          </DialogFooter>
          <p className="text-xs text-muted-foreground">
            Ao sair, os tempos que já estão na nuvem saem deste aparelho (continuam na sua conta). O que ainda não
            foi enviado fica aqui.{' '}
            <a className="underline" href={`${import.meta.env.BASE_URL}privacidade.html`}>
              Política de privacidade
            </a>
            .
          </p>
        </DialogContent>
      </Dialog>
    </>
  )
}
