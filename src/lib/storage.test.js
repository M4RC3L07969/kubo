import { describe, expect, it } from 'vitest'

import { STORAGE_KEY, createDefaultData, loadData, normalizeData, parseBackup, saveData, serializeData } from './storage'

function memoryStorage() {
  const map = new Map()
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    keys: () => [...map.keys()],
  }
}

describe('storage', () => {
  it('salva e lê de volta', () => {
    const storage = memoryStorage()
    const data = createDefaultData()
    data.sessions[0].solves.push({
      id: 'a',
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

  it('importa o que exporta', () => {
    const data = createDefaultData()
    expect(parseBackup(serializeData(data))).toEqual(data)
  })

  it('recusa arquivo que não é backup', () => {
    expect(() => parseBackup('nada')).toThrow('JSON')
    expect(() => parseBackup('{"a":1}')).toThrow('backup')
  })
})
