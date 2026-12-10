import { AppNav } from '@/components/app-nav'
import { cn } from '@/lib/utils'

/**
 * Topo de todas as páginas: logo, abas (no computador), os controles da
 * página e, à direita, conta e opções. `primary` fica na primeira linha do
 * celular; `secondary`, na segunda, junto da conta e das opções.
 */
export function AppHeader({ page, hidden, primary, secondary, right }) {
  return (
    <header
      className={cn(
        'flex flex-wrap items-center gap-2 border-b px-3 py-2 transition-opacity duration-200 sm:gap-x-4 sm:px-4',
        hidden && 'pointer-events-none opacity-0',
      )}
    >
      <a href="#/" className="flex items-center gap-2" aria-label="kubo">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-6" />
        <span className="text-lg font-semibold tracking-tight">kubo</span>
      </a>
      <AppNav current={page} />

      {primary}

      {secondary ? (
        <div className="flex w-full items-center gap-3 sm:w-auto sm:flex-1 sm:gap-4">
          {secondary}
          <div className="ml-auto flex items-center gap-1 sm:gap-2">{right}</div>
        </div>
      ) : (
        <div className="ml-auto flex items-center gap-1 sm:gap-2">{right}</div>
      )}
    </header>
  )
}
