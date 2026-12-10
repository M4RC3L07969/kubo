import { BookOpen, Timer } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { routeHref } from '@/hooks/use-route'
import { cn } from '@/lib/utils'

const ITEMS = [
  { page: 'timer', icon: Timer },
  { page: 'learn', icon: BookOpen },
]

/**
 * Abas das páginas. No computador ficam no topo, ao lado do logo; no celular
 * viram uma barra fixa embaixo, como nos apps.
 */
export function AppNav({ current, variant, hidden = false }) {
  const { t } = useTranslation()
  const bottom = variant === 'bottom'

  return (
    <nav
      aria-label={t('nav.label')}
      className={cn(
        bottom
          ? 'fixed inset-x-0 bottom-0 z-40 flex border-t bg-background pb-[env(safe-area-inset-bottom)] sm:hidden'
          : 'hidden items-center gap-1 sm:flex',
        bottom && 'transition-opacity duration-200',
        bottom && hidden && 'pointer-events-none opacity-0',
      )}
    >
      {ITEMS.map(({ page, icon: Icon }) => {
        const active = current === page
        return (
          <a
            key={page}
            href={routeHref(page)}
            aria-current={active ? 'page' : undefined}
            data-testid={`nav-${page}`}
            className={cn(
              'flex items-center gap-1.5 text-sm transition-colors',
              bottom
                ? 'flex-1 flex-col justify-center gap-0.5 py-2 text-xs'
                : 'rounded-md px-2.5 py-1.5 hover:bg-muted',
              active ? 'font-medium text-foreground' : 'text-muted-foreground',
              active && !bottom && 'bg-muted',
            )}
          >
            <Icon className={bottom ? 'size-5' : 'size-4'} />
            {t(`nav.${page}`)}
          </a>
        )
      })}
    </nav>
  )
}
