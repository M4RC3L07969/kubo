import { describe, expect, it } from 'vitest'

import { parseRoute, routeHref } from './use-route'

describe('parseRoute', () => {
  it('sem # ou com #/ é o timer', () => {
    expect(parseRoute('')).toEqual({ page: 'timer', section: null })
    expect(parseRoute('#/')).toEqual({ page: 'timer', section: null })
  })

  it('reconhece a página aprender e a lição', () => {
    expect(parseRoute('#/learn')).toEqual({ page: 'learn', section: null })
    expect(parseRoute('#/learn/notation')).toEqual({ page: 'learn', section: 'notation' })
  })

  it('endereço desconhecido volta para o timer', () => {
    expect(parseRoute('#/qualquer-coisa')).toEqual({ page: 'timer', section: null })
  })

  it('monta os links', () => {
    expect(routeHref('timer')).toBe('#/')
    expect(routeHref('learn', 'notation')).toBe('#/learn/notation')
  })
})
