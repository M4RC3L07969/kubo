import { useEffect, useState } from 'react'

/**
 * Rotas pelo `#` do endereço (`#/learn/notation`), que funcionam no GitHub
 * Pages sem configurar servidor. Sem `#`, é o timer.
 *
 * @returns {{ page: 'timer' | 'learn', section: string | null }}
 */
export function parseRoute(hash) {
  const [page, section] = hash.replace(/^#\/?/, '').split('/')
  if (page === 'learn') return { page: 'learn', section: section || null }
  return { page: 'timer', section: null }
}

export function routeHref(page, section) {
  if (page === 'timer') return '#/'
  return section ? `#/${page}/${section}` : `#/${page}`
}

export function useRoute() {
  const [hash, setHash] = useState(() => window.location.hash)

  useEffect(() => {
    function onChange() {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return parseRoute(hash)
}
