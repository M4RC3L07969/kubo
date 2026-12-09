import { describe, expect, it } from 'vitest'

import {
  STORAGE_KEY,
  createDefaultData,
  createId,
  isSessionNameTaken,
  isUuid,
  loadData,
  nextSessionName,
  normalizeData,
  parseBackup,
  saveData,
  serializeData,
  uniqueSessionName,
} from './storage'

function memoryStorage() {
  const map = new Map()
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    keys: () => [...map.keys()],
  }
}

describe('nomes de sessão', () => {
  const sessions = [
    { id: 'a', name: 'Sessão 1' },
    { id: 'b', name: 'Treino OH' },
  ]

  it('detecta nome repetido sem ligar para maiúsculas e espaços', () => {
    expect(isSessionNameTaken('  sessão 1 ', sessions)).toBe(true)
    expect(isSessionNameTaken('TREINO oh', sessions)).toBe(true)
    expect(isSessionNameTaken('Treino', sessions)).toBe(false)
  })

  it('a própria sessão não conta como repetida ao renomear', () => {
    expect(isSessionNameTaken('Sessão 1', sessions, 'a')).toBe(false)
  })

  it('gera nome livre com sufixo', () => {
    expect(uniqueSessionName('Treino OH', sessions)).toBe('Treino OH (2)')
    expect(uniqueSessionName('Treino OH', [...sessions, { id: 'c', name: 'Treino OH (2)' }])).toBe('Treino OH (3)')
    expect(uniqueSessionName('Novo', sessions)).toBe('Novo')
  })

  it('sugere o próximo "Sessão N" livre', () => {
    expect(nextSessionName(sessions)).toBe('Sessão 3')
    expect(nextSessionName([{ id: 'x', name: 'Sessão 2' }])).toBe('Sessão 3')
  })
})

describe('storage', () => {
  it('salva e lê de volta', () => {
    const storage = memoryStorage()
    const data = createDefaultData()
    data.sessions[0].solves.push({
      id: createId(),
      ms: 12345,
      penalty: '+2',
      scramble: "R U R'",
      event: '333',
      date: '2026-12-08T12:00:00.000Z',
      inspectionMs: 15200,
    })
    expect(saveData(data, storage)).toBe(true)
    expect(loadData(storage)).toEqual(data)
  })

  it('começa do zero e guarda cópia quando o salvo está corrompido', () => {
    const storage = memoryStorage()
    storage.setItem(STORAGE_KEY, '{quebrado')
    const data = loadData(storage)
    expect(data.sessions).toHaveLength(1)
    expect(storage.keys().some((key) => key.includes('corrompido'))).toBe(true)
  })

  it('descarta resoluções inválidas e completa campos', () => {
    const data = normalizeData({
      sessions: [{ name: '', event: 'xyz', solves: [{ ms: -1 }, { ms: 'a' }, { ms: 9000, penalty: '??' }] }],
    })
    expect(data.sessions[0].name).toBe('Sessão 1')
    expect(data.sessions[0].event).toBe('333')
    expect(data.sessions[0].solves).toHaveLength(1)
    expect(data.sessions[0].solves[0].penalty).toBe('none')
    expect(data.settings.inspectionDirection).toBe('up')
  })

  it('gera IDs no formato UUID e troca IDs antigos que não são UUID', () => {
    expect(isUuid(createId())).toBe(true)
    const data = normalizeData({ sessions: [{ id: 'abc', solves: [{ id: 'x', ms: 1000 }] }] })
    expect(isUuid(data.sessions[0].id)).toBe(true)
    expect(isUuid(data.sessions[0].solves[0].id)).toBe(true)
  })

  it('o backup não leva o controle de sincronização', () => {
    const data = createDefaultData()
    data.sessions[0].rev = 3
    data.sessions[0].syncedRev = 3
    data.sync = { userId: createId(), cursor: null }
    data.tombstones.solves.push({ id: createId() })
    const text = serializeData(data)
    expect(text).not.toContain('syncedRev')
    expect(text).not.toContain('tombstones')
    const imported = parseBackup(text)
    expect(imported.sync).toBeNull()
    expect(imported.sessions[0].syncedRev).toBeUndefined()
  })

  it('os dados do navegador mantêm o controle de sincronização', () => {
    const storage = memoryStorage()
    const data = createDefaultData()
    data.sessions[0].rev = 2
    data.sessions[0].syncedRev = 1
    data.sync = { userId: createId(), cursor: '2026-12-09T13:00:00.000Z' }
    data.tombstones.solves.push({ id: createId() })
    saveData(data, storage)
    expect(loadData(storage)).toEqual(data)
  })

  it('importa o que exporta, com IDs novos', () => {
    const data = createDefaultData()
    data.sessions[0].solves.push({ id: createId(), ms: 9000, penalty: '+2', scramble: 'R', event: '333', date: '2026-12-09T12:00:00.000Z', inspectionMs: 15100 })
    const imported = parseBackup(serializeData(data))
    const withoutIds = (d) => ({
      ...d,
      currentSessionId: undefined,
      sessions: d.sessions.map(({ id: _id, auto: _auto, ...s }) => ({ ...s, solves: s.solves.map(({ id: _sid, ...rest }) => rest) })),
    })
    expect(withoutIds(imported)).toEqual(withoutIds(data))
    expect(imported.sessions[0].id).not.toBe(data.sessions[0].id)
    expect(imported.currentSessionId).toBe(imported.sessions[0].id)
  })

  it('recusa arquivo que não é backup', () => {
    expect(() => parseBackup('nada')).toThrow('JSON')
    expect(() => parseBackup('{"a":1}')).toThrow('backup')
  })
})
