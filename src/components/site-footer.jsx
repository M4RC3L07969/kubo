import { Coffee } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { canDonate, DonateDialog } from '@/components/donate-dialog'
import { REPOSITORY_URL } from '@/lib/donation'

/**
 * Rodapé discreto: café, código no GitHub e política de privacidade.
 */
export function SiteFooter() {
  const { t, i18n } = useTranslation()
  const [donateOpen, setDonateOpen] = useState(false)
  const privacyUrl = `${import.meta.env.BASE_URL}privacidade.html${i18n.language === 'en-US' ? '#en' : ''}`

  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t px-3 py-2 text-xs text-muted-foreground">
      {canDonate(i18n.language) && (
        <>
          <button
            type="button"
            onClick={() => setDonateOpen(true)}
            className="inline-flex items-center gap-1 rounded hover:text-foreground hover:underline"
            data-testid="open-donate"
          >
            <Coffee className="size-3.5" /> {t('footer.coffee')}
          </button>
          <span aria-hidden="true">·</span>
        </>
      )}
      <a className="hover:text-foreground hover:underline" href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
        {t('footer.source')}
      </a>
      <span aria-hidden="true">·</span>
      <a className="hover:text-foreground hover:underline" href={privacyUrl}>
        {t('footer.privacy')}
      </a>
      <DonateDialog open={donateOpen} onOpenChange={setDonateOpen} />
    </footer>
  )
}
