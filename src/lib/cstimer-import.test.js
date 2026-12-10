import { describe, expect, it } from 'vitest'

import { parseCsTimerExport, sessionFingerprint } from './cstimer-import'
import { normalizeData } from './storage'

function exportFile({ sessions = {}, sessionData = {}, sessionDataAsString = true } = {}) {
  return JSON.stringify({
    ...sessions,
    properties: {
      sessionN: Object.keys(sessions).length,
      sessionData: sessionDataAsString ? JSON.stringify(sessionData) : sessionData,
    },
  })
}

const solve = (penalty, ms, scramble = "R U R'", seconds = 1765200000) => [[penalty, ms], scramble, '', seconds]

describe('parseCsTimerExport', () => {
  it('converte tempos, penalidades, embaralhamento e data', () => {
    const { sessions } = parseCsTimerExport(
      exportFile({
        sessions: { session1: [solve(0, 12345), solve(2000, 13000), solve(-1, 15000)] },
        sessionData: { 1: { name: 1, opt: {} } },
      }),
    )
    expect(sessions).toHaveLength(1)
    const [session] = sessions
    expect(session.name).toBe('1 (csTimer)')
    expect(session.event).toBe('333')
    expect(session.inspection).toBe(true)
    expect(session.solves.map((s) => [s.ms, s.penalty])).toEqual([
      [12345, 'none'],
      [13000, '+2'],
      [15000, 'dnf'],
    ])
    expect(session.solves[0].scramble).toBe("R U R'")
    expect(session.solves[0].date).toBe(new Date(1765200000 * 1000).toISOString())
    expect(session.solves[0].inspectionMs).toBeNull()
  })

  it('reconhece cada modalidade pelo tipo de embaralhamento', () => {
    const types = {
      '222so': '222',
      '444wca': '444',
      '555wca': '555',
      '666wca': '666',
      '777wca': '777',
      pyrso: 'pyram',
      skbso: 'skewb',
      fto: 'fto',
      mgmp: 'minx',
      sqrs: 'sq1',
      clkwca: 'clock',
      '333oh': '333oh',
      '333ni': '333bf',
      '444bld': '444bf',
      '555bld': '555bf',
      pll: 'treino-pll',
      f2l: 'treino-f2l',
    }
    const entries = Object.entries(types)
    const { sessions } = parseCsTimerExport(
      exportFile({
        sessions: Object.fromEntries(entries.map((_, i) => [`session${i + 1}`, [solve(0, 3000)]])),
        sessionData: Object.fromEntries(entries.map(([scrType], i) => [i + 1, { name: scrType, opt: { scrType } }])),
      }),
    )
    expect(sessions.map((s) => s.event)).toEqual(Object.values(types))
  })

  it('sessões às cegas entram sem inspeção', () => {
    const { sessions } = parseCsTimerExport(
      exportFile({
        sessions: { session1: [solve(0, 3000)], session2: [solve(0, 60000)] },
        sessionData: { 1: { name: '3x3', opt: { scrType: '333' } }, 2: { name: 'BLD', opt: { scrType: '333ni' } } },
      }),
    )
    expect(sessions.map((s) => [s.name, s.event, s.inspection])).toEqual([
      ['3x3 (csTimer)', '333', true],
      ['BLD (csTimer)', '333bf', false],
    ])
  })

  it('pula modalidades que o kubo não tem e sessões vazias, e avisa quais pulou', () => {
    const { sessions, skipped } = parseCsTimerExport(
      exportFile({
        sessions: { session1: [solve(0, 5000)], session2: [solve(0, 80000)], session3: [] },
        sessionData: { 1: { name: 'FMC', opt: { scrType: '333fm' } } },
      }),
    )
    expect(skipped).toEqual([{ name: 'FMC', scrType: '333fm', count: 1 }])
    expect(sessions.map((s) => s.name)).toEqual(['2 (csTimer)'])
  })

  it('aceita sessionData como objeto e sessões na ordem numérica', () => {
    const { sessions } = parseCsTimerExport(
      exportFile({
        sessions: { session10: [solve(0, 1000)], session2: [solve(0, 2000)] },
        sessionData: { 2: { name: 'dois' }, 10: { name: 'dez' } },
        sessionDataAsString: false,
      }),
    )
    expect(sessions.map((s) => s.name)).toEqual(['dois (csTimer)', 'dez (csTimer)'])
  })

  it('ignora resoluções quebradas', () => {
    const { sessions } = parseCsTimerExport(
      exportFile({ sessions: { session1: [solve(0, 1000), [null], [[5, 1000]], [[0, -3]], 'x'] } }),
    )
    expect(sessions[0].solves).toHaveLength(1)
  })

  it('recusa arquivos que não são do csTimer', () => {
    expect(() => parseCsTimerExport('nada')).toThrow('JSON')
    expect(() => parseCsTimerExport('[]')).toThrow('csTimer')
    expect(() => parseCsTimerExport('{"a":1}')).toThrow('sessão')
  })

  it('gera a mesma impressão digital para o mesmo arquivo', () => {
    const file = exportFile({ sessions: { session1: [solve(0, 1000), solve(0, 2000, 'F', 1765300000)] } })
    const a = parseCsTimerExport(file).sessions[0]
    const b = parseCsTimerExport(file).sessions[0]
    expect(a.source.fingerprint).toBe(b.source.fingerprint)
    expect(a.source.fingerprint).toBe(sessionFingerprint(a.solves))
  })

  it('a sessão importada sobrevive ao salvar e carregar', () => {
    const { sessions } = parseCsTimerExport(exportFile({ sessions: { session1: [solve(-1, 1000)] } }))
    const data = normalizeData({ sessions })
    expect(data.sessions[0].source).toEqual(sessions[0].source)
    expect(data.sessions[0].solves[0].penalty).toBe('dnf')
  })
})
