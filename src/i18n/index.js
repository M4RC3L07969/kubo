import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'

import { STORAGE_KEY } from '@/lib/storage-key'

import enUS from './en-US'
import ptBR from './pt-BR'

/**
 * Tradução do kubo (i18next). Dois idiomas: português do Brasil e inglês dos
 * EUA. No modo automático, qualquer variação de português no navegador
 * (pt, pt-BR, pt-PT…) abre em pt-BR; qualquer outra língua, em en-US.
 */

export const LANGUAGES = ['pt-BR', 'en-US']

/**
 * Idioma para a lista de idiomas preferidos do navegador.
 *
 * @param {readonly string[]} preferred por exemplo `navigator.languages`
 * @returns {'pt-BR' | 'en-US'}
 */
export function detectLanguage(preferred) {
  const first = preferred?.find(Boolean) ?? ''
  return first.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en-US'
}

function browserLanguages() {
  if (typeof navigator === 'undefined') return []
  return navigator.languages?.length ? navigator.languages : [navigator.language]
}

/**
 * Idioma a usar para a opção escolhida: `auto` segue o navegador.
 *
 * @param {'auto' | 'pt-BR' | 'en-US' | undefined} setting
 * @returns {'pt-BR' | 'en-US'}
 */
export function resolveLanguage(setting) {
  return LANGUAGES.includes(setting) ? setting : detectLanguage(browserLanguages())
}

function storedSetting() {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY) ?? 'null')?.settings?.language
  } catch {
    return undefined
  }
}

export const i18n = i18next.createInstance()

i18n.use(initReactI18next).init({
  resources: {
    'pt-BR': { translation: ptBR },
    'en-US': { translation: enUS },
  },
  lng: resolveLanguage(storedSetting()),
  fallbackLng: 'en-US',
  supportedLngs: LANGUAGES,
  interpolation: { escapeValue: false },
  initAsync: false,
})

const formatters = new Map()

function cachedFormatter(kind, options) {
  const key = `${kind}|${i18n.language}|${JSON.stringify(options)}`
  if (!formatters.has(key)) {
    const Formatter = kind === 'date' ? Intl.DateTimeFormat : Intl.NumberFormat
    formatters.set(key, new Formatter(i18n.language, options))
  }
  return formatters.get(key)
}

/** Data no formato do idioma atual (10/12/2026 em pt-BR, 12/10/2026 em en-US). */
export function formatDate(date, options = { dateStyle: 'short' }) {
  return cachedFormatter('date', options).format(date)
}

/** Número no formato do idioma atual (1.204 em pt-BR, 1,204 em en-US). */
export function formatNumber(value, options = {}) {
  return cachedFormatter('number', options).format(value)
}
