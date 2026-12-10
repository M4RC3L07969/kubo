import { useEffect } from 'react'

import { i18n, resolveLanguage } from '@/i18n'

/**
 * Aplica o idioma escolhido nas opções (`auto`, `pt-BR` ou `en-US`). No modo
 * automático, acompanha o idioma do navegador, inclusive se ele mudar com a
 * página aberta. Também atualiza o `lang` e o título da página.
 */
export function useLanguage(setting) {
  useEffect(() => {
    function apply() {
      const language = resolveLanguage(setting)
      if (i18n.language !== language) i18n.changeLanguage(language)
      document.documentElement.lang = language
      document.title = i18n.t('app.title')
    }
    apply()
    if (setting !== 'auto') return undefined
    window.addEventListener('languagechange', apply)
    return () => window.removeEventListener('languagechange', apply)
  }, [setting])
}
