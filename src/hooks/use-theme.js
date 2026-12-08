import { useEffect } from 'react'

/**
 * Aplica o tema (`light`, `dark` ou `system`) colocando ou tirando a classe
 * `dark` do `<html>`. No modo `system`, acompanha o tema do Windows/navegador.
 */
export function useTheme(theme) {
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches)
      document.documentElement.classList.toggle('dark', dark)
    }
    apply()
    if (theme !== 'system') return undefined
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])
}
