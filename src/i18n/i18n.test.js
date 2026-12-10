import { describe, expect, it } from 'vitest'

import enUS from './en-US'
import ptBR from './pt-BR'
import { detectLanguage, i18n, resolveLanguage } from '.'

function keys(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'object' ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  )
}

function placeholders(text) {
  return [...text.matchAll(/\{\{\s*(\w+)/g)].map((match) => match[1]).sort()
}

describe('dicionários', () => {
  it('português e inglês têm exatamente as mesmas frases', () => {
    expect(keys(enUS).sort()).toEqual(keys(ptBR).sort())
  })

  it('cada frase usa as mesmas variáveis nos dois idiomas', () => {
    const english = Object.fromEntries(keys(enUS).map((key) => [key, key.split('.').reduce((o, k) => o[k], enUS)]))
    for (const key of keys(ptBR)) {
      const portuguese = key.split('.').reduce((o, k) => o[k], ptBR)
      expect(placeholders(english[key]), key).toEqual(placeholders(portuguese))
    }
  })
})

describe('detectLanguage', () => {
  it('qualquer variação de português abre em pt-BR', () => {
    for (const language of ['pt', 'pt-BR', 'pt-PT', 'PT-br']) expect(detectLanguage([language])).toBe('pt-BR')
  })

  it('qualquer outra língua abre em inglês dos EUA', () => {
    for (const language of ['en-US', 'en-GB', 'es-ES', 'fr', 'ja']) expect(detectLanguage([language])).toBe('en-US')
    expect(detectLanguage([])).toBe('en-US')
  })

  it('olha só o idioma preferido (o primeiro da lista)', () => {
    expect(detectLanguage(['es-ES', 'pt-BR'])).toBe('en-US')
    expect(detectLanguage(['pt-BR', 'en-US'])).toBe('pt-BR')
  })
})

describe('resolveLanguage', () => {
  it('respeita a escolha manual', () => {
    expect(resolveLanguage('en-US')).toBe('en-US')
    expect(resolveLanguage('pt-BR')).toBe('pt-BR')
  })
})

describe('plural e números', () => {
  it('usa singular e plural certos e separa milhares do jeito de cada idioma', async () => {
    expect(i18n.t('counts.solves', { count: 1 })).toBe('1 tempo')
    expect(i18n.t('counts.solves', { count: 1204 })).toBe('1.204 tempos')
    await i18n.changeLanguage('en-US')
    expect(i18n.t('counts.solves', { count: 1 })).toBe('1 time')
    expect(i18n.t('counts.solves', { count: 1204 })).toBe('1,204 times')
    await i18n.changeLanguage('pt-BR')
  })
})
