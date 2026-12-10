import { Check, Copy, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { QrCode } from '@/components/pix-qr'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { KOFI_URL, PIX } from '@/lib/donation'
import { pixPayload } from '@/lib/pix'

const PIX_CODE = pixPayload(PIX)

function CopyButton({ text, label, testId }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={copy} data-testid={testId}>
      {copied ? <Check /> : <Copy />} {copied ? t('donate.copied') : label}
    </Button>
  )
}

/**
 * Janela do café. Em português mostra o Pix (QR Code, código para copiar e a
 * chave) e, se houver, o Ko-fi; em inglês, só o Ko-fi, porque Pix só funciona
 * no Brasil.
 */
export function DonateDialog({ open, onOpenChange }) {
  const { t, i18n } = useTranslation()
  const showPix = i18n.language === 'pt-BR'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-md" data-testid="donate-dialog">
        <DialogHeader>
          <DialogTitle>{t('donate.title')}</DialogTitle>
          <DialogDescription>{t('donate.description')}</DialogDescription>
        </DialogHeader>

        {showPix && (
          <div className="grid justify-items-center gap-3 text-center">
            <QrCode text={PIX_CODE} label={t('donate.qr')} className="size-52 rounded-md border" />
            <p className="text-sm text-muted-foreground">{t('donate.pixHelp')}</p>
            <CopyButton text={PIX_CODE} label={t('donate.copyCode')} testId="copy-pix-code" />
            <p className="text-xs text-muted-foreground">
              {t('donate.key')}: <span className="font-mono break-all">{PIX.key}</span>
            </p>
            <CopyButton text={PIX.key} label={t('donate.copyKey')} testId="copy-pix-key" />
          </div>
        )}

        {KOFI_URL && (
          <div className="grid justify-items-center gap-2 text-center">
            {showPix && <p className="text-sm text-muted-foreground">{t('donate.kofiHint')}</p>}
            <Button asChild>
              <a href={KOFI_URL} target="_blank" rel="noopener noreferrer">
                {t('donate.kofi')} <ExternalLink />
              </a>
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

/** Há alguma forma de doar no idioma atual? (Pix só em português.) */
export function canDonate(language) {
  return language === 'pt-BR' || Boolean(KOFI_URL)
}
