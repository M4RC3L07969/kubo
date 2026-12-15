import { describe, expect, it } from 'vitest'

import { createDefaultData, createId, createSession } from './storage'
import {
  adoptAccount,
  collectPush,
  forgetAccount,
  hasPendingChanges,
  isEmptyPush,
  markPushed,
  mergeRemote,
} from './sync'

const USER = createId()

function solve(overrides = {}) {
  return {
    id: createId(),
    ms: 10000,
    penalty: 'none',
    scramble: 'R U',
    event: '333',
    date: '2026-12-09T12:00:00.000Z',
    inspectionMs: null,
    ...overrides,
  }
}

function dataWith(sessions, extra = {}) {
  return {
    ...createDefaultData(),
    sessions,
    currentSessionId: sessions[0]?.id,
    sync: { userId: USER, cursor: null },
    ...extra,
  }
}

const remoteSession = (overrides = {}) => ({
  id: createId(),
  name: 'Remota',
  event: '333',
  inspection: true,
  source_fingerprint: null,
  deleted: false,
  updated_at: '2026-12-09T13:00:00.000Z',
  ...overrides,
})

const remoteSolve = (sessionId, overrides = {}) => ({
  id: createId(),
  session_id: sessionId,
  ms: 9000,
  penalty: 'none',
  scramble: 'F',
  event: '333',
  solved_at: '2026-12-09T12:30:00+00:00',
  inspection_ms: 8000,
  deleted: false,
  updated_at: '2026-12-09T13:00:00.000Z',
  ...overrides,
})

describe('o que enviar', () => {
  it('a sessão automática vazia não é enviada', () => {
    const data = createDefaultData()
    expect(hasPendingChanges(data)).toBe(false)
    expect(isEmptyPush(collectPush(data))).toBe(true)
  })

  it('a sessão automática é enviada quando ganha um tempo', () => {
    const data = createDefaultData()
    data.sessions[0].solves.push(solve({ rev: 1 }))
    const batch = collectPush(data)
    expect(batch.sessions.map((item) => item.id)).toEqual([data.sessions[0].id])
    expect(batch.solves).toHaveLength(1)
    expect(batch.solves[0].row).toMatchObject({ session_id: data.sessions[0].id, solved_at: '2026-12-09T12:00:00.000Z' })
    expect(batch.solves[0].row).not.toHaveProperty('user_id')
  })

  it('mexer na sessão automática vazia (inspeção, cubo) não faz ela subir', () => {
    const data = createDefaultData()
    data.sessions[0] = { ...data.sessions[0], inspection: false, rev: 3 }
    expect(collectPush(data).sessions).toHaveLength(0)
  })

  it('sessão criada pela pessoa é enviada mesmo vazia', () => {
    const data = dataWith([createSession('Treino')])
    expect(collectPush(data).sessions).toHaveLength(1)
  })

  it('dados antigos, de antes da sincronização, são todos enviados', () => {
    const { rev: _rev, ...legacy } = createSession('Velha')
    const session = { ...legacy, solves: [solve(), solve()] }
    const batch = collectPush(dataWith([session]))
    expect(batch.sessions).toHaveLength(1)
    expect(batch.solves).toHaveLength(2)
  })

  it('lápides viram exclusões', () => {
    const id = createId()
    const data = dataWith([createSession('A')], { tombstones: { sessions: [], solves: [{ id }] } })
    expect(collectPush(data).deletedSolves).toEqual([id])
  })
})

describe('dar baixa no que foi enviado', () => {
  it('limpa o pendente e as lápides enviadas', () => {
    const session = { ...createSession('A'), solves: [solve({ rev: 1 })] }
    const gone = createId()
    const data = dataWith([session], { tombstones: { sessions: [], solves: [{ id: gone }] } })
    const done = markPushed(data, collectPush(data))
    expect(hasPendingChanges(done)).toBe(false)
    expect(done.tombstones.solves).toEqual([])
  })

  it('alteração feita durante o envio continua pendente', () => {
    const session = { ...createSession('A'), solves: [solve({ rev: 1 })] }
    const data = dataWith([session])
    const batch = collectPush(data)
    const edited = structuredClone(data)
    edited.sessions[0].solves[0] = { ...edited.sessions[0].solves[0], penalty: '+2', rev: 2 }
    const done = markPushed(edited, batch)
    expect(done.sessions[0].solves[0].syncedRev).toBe(1)
    expect(hasPendingChanges(done)).toBe(true)
  })
})

describe('juntar o que veio da nuvem', () => {
  it('traz sessões e tempos novos, em ordem de data', () => {
    const data = createDefaultData()
    data.sync = { userId: USER, cursor: null }
    const remote = remoteSession({ name: 'Do celular' })
    const later = remoteSolve(remote.id, { solved_at: '2026-12-09T12:40:00Z' })
    const earlier = remoteSolve(remote.id, { solved_at: '2026-12-09T12:10:00Z' })
    const merged = mergeRemote(data, { sessions: [remote], solves: [later, earlier], cursor: '2026-12-09T13:00:00.000Z' })

    const session = merged.sessions.find((item) => item.id === remote.id)
    expect(session.name).toBe('Do celular')
    expect(session.solves.map((item) => item.id)).toEqual([earlier.id, later.id])
    expect(session.solves[0]).toMatchObject({ ms: 9000, inspectionMs: 8000, date: '2026-12-09T12:10:00.000Z' })
    expect(merged.sync.cursor).toBe('2026-12-09T13:00:00.000Z')
    expect(hasPendingChanges(merged)).toBe(false)
  })

  it('apagado na nuvem some daqui', () => {
    const local = { ...createSession('A'), rev: 1, syncedRev: 1 }
    const kept = solve({ rev: 1, syncedRev: 1 })
    const removed = solve({ rev: 1, syncedRev: 1 })
    local.solves = [kept, removed]
    const data = dataWith([local])
    const merged = mergeRemote(data, {
      sessions: [],
      solves: [remoteSolve(local.id, { id: removed.id, deleted: true })],
      cursor: null,
    })
    expect(merged.sessions[0].solves.map((item) => item.id)).toEqual([kept.id])
  })

  it('apagar uma sessão na nuvem apaga a sessão inteira daqui', () => {
    const a = { ...createSession('A'), rev: 1, syncedRev: 1 }
    const b = { ...createSession('B'), rev: 1, syncedRev: 1 }
    const data = dataWith([a, b])
    const merged = mergeRemote(data, { sessions: [remoteSession({ id: a.id, deleted: true })], solves: [], cursor: null })
    expect(merged.sessions.map((item) => item.id)).toEqual([b.id])
    expect(merged.currentSessionId).toBe(b.id)
  })

  it('alteração pendente aqui não é sobrescrita', () => {
    const local = { ...createSession('A'), rev: 1, syncedRev: 1 }
    const mine = solve({ penalty: 'dnf', rev: 2, syncedRev: 1 })
    local.solves = [mine]
    const merged = mergeRemote(dataWith([local]), {
      sessions: [],
      solves: [remoteSolve(local.id, { id: mine.id, penalty: 'none' })],
      cursor: null,
    })
    expect(merged.sessions[0].solves[0].penalty).toBe('dnf')
  })

  it('o que foi apagado aqui e ainda não enviado não volta', () => {
    const local = { ...createSession('A'), rev: 1, syncedRev: 1 }
    const goneId = createId()
    const data = dataWith([local], { tombstones: { sessions: [], solves: [{ id: goneId }] } })
    const merged = mergeRemote(data, { sessions: [], solves: [remoteSolve(local.id, { id: goneId })], cursor: null })
    expect(merged.sessions[0].solves).toHaveLength(0)
  })

  it('tempo de sessão desconhecida é ignorado', () => {
    const local = { ...createSession('A'), rev: 1, syncedRev: 1 }
    const merged = mergeRemote(dataWith([local]), { sessions: [], solves: [remoteSolve(createId())], cursor: null })
    expect(merged.sessions[0].solves).toHaveLength(0)
  })

  it('a "Sessão 1" automática e vazia some quando a conta já tem sessões', () => {
    const data = { ...createDefaultData(), sync: { userId: USER, cursor: null } }
    const remote = remoteSession({ name: 'Sessão 1' })
    const merged = mergeRemote(data, { sessions: [remote], solves: [remoteSolve(remote.id)], cursor: null })
    expect(merged.sessions.map((item) => item.id)).toEqual([remote.id])
    expect(merged.currentSessionId).toBe(remote.id)
  })

  it('a sessão automática fica se a conta estiver vazia ou se ela tiver tempos', () => {
    const empty = { ...createDefaultData(), sync: { userId: USER, cursor: null } }
    expect(mergeRemote(empty, { sessions: [], solves: [], cursor: null }).sessions).toHaveLength(1)

    const withSolve = { ...createDefaultData(), sync: { userId: USER, cursor: null } }
    withSolve.sessions[0].solves.push(solve({ rev: 1 }))
    const merged = mergeRemote(withSolve, { sessions: [remoteSession()], solves: [], cursor: null })
    expect(merged.sessions).toHaveLength(2)
  })

  it('juntar a mesma coisa duas vezes não duplica', () => {
    const remote = remoteSession()
    const rows = { sessions: [remote], solves: [remoteSolve(remote.id)], cursor: null }
    const once = mergeRemote(dataWith([createSession('A')]), rows)
    const twice = mergeRemote(once, rows)
    expect(twice.sessions).toHaveLength(2)
    expect(twice.sessions.find((item) => item.id === remote.id).solves).toHaveLength(1)
  })
})

describe('entrar e sair da conta', () => {
  it('sair tira daqui o que já está na nuvem e mantém o que é só daqui', () => {
    const synced = { ...createSession('Na nuvem'), rev: 1, syncedRev: 1, solves: [solve({ rev: 1, syncedRev: 1 })] }
    const pending = { ...createSession('Só aqui'), solves: [solve({ rev: 1 })] }
    const data = dataWith([synced, pending], { tombstones: { sessions: [], solves: [{ id: createId() }] } })
    const out = forgetAccount(data)
    expect(out.sessions.map((item) => item.name)).toEqual(['Só aqui'])
    expect(out.sync).toBeNull()
    expect(out.tombstones.solves).toEqual([])
    expect(hasPendingChanges(out)).toBe(true)
  })

  it('sair com tudo enviado deixa só uma sessão vazia', () => {
    const synced = { ...createSession('Na nuvem'), rev: 1, syncedRev: 1 }
    const out = forgetAccount(dataWith([synced]))
    expect(out.sessions).toHaveLength(1)
    expect(out.sessions[0].solves).toHaveLength(0)
    expect(hasPendingChanges(out)).toBe(false)
  })

  it('outra conta entrando não recebe os dados já enviados da conta anterior', () => {
    const synced = { ...createSession('Da Ana'), rev: 1, syncedRev: 1, solves: [solve({ rev: 1, syncedRev: 1 })] }
    const data = dataWith([synced])
    const other = createId()
    const adopted = adoptAccount(data, other)
    expect(adopted.sync).toEqual({ userId: other, cursor: null })
    expect(adopted.sessions.some((item) => item.name === 'Da Ana')).toBe(false)
  })

  it('a mesma conta entrando de novo não perde nada', () => {
    const data = dataWith([{ ...createSession('A'), rev: 1, syncedRev: 1 }])
    expect(adoptAccount(data, USER)).toBe(data)
  })

  it('primeira vez entrando: os dados locais ficam para serem enviados', () => {
    const data = createDefaultData()
    data.sessions[0].solves.push(solve())
    const adopted = adoptAccount(data, USER)
    expect(adopted.sessions[0].solves).toHaveLength(1)
    expect(hasPendingChanges(adopted)).toBe(true)
  })
})

describe('progresso nos algoritmos', () => {
  const remoteAlg = (overrides = {}) => ({ case_key: 'pll:T', level: 'known', alg: null, updated_at: '2026-12-15T12:00:00.000Z', ...overrides })

  it('caso marcado aqui é enviado e, confirmado, deixa de ser pendente', () => {
    const data = dataWith([createSession('A')], { algs: { 'pll:T': { level: 'learning', alg: "R U R'", rev: 1 } } })
    expect(hasPendingChanges(data)).toBe(true)
    const batch = collectPush(data)
    expect(batch.algs).toEqual([{ id: 'pll:T', rev: 1, row: { case_key: 'pll:T', level: 'learning', alg: "R U R'" } }])
    expect(isEmptyPush(batch)).toBe(false)
    const pushed = markPushed(data, batch)
    expect(pushed.algs['pll:T'].syncedRev).toBe(1)
    expect(collectPush(pushed).algs).toEqual([])
  })

  it('mudança feita durante o envio continua pendente', () => {
    const data = dataWith([createSession('A')], { algs: { 'pll:T': { level: 'learning', alg: null, rev: 1 } } })
    const batch = collectPush(data)
    const changed = { ...data, algs: { 'pll:T': { level: 'known', alg: null, rev: 2 } } }
    expect(markPushed(changed, batch).algs['pll:T']).toEqual({ level: 'known', alg: null, rev: 2, syncedRev: 1 })
  })

  it('o que veio da nuvem entra, menos onde há mudança pendente aqui', () => {
    const data = dataWith([createSession('A')], {
      algs: {
        'pll:T': { level: 'learning', alg: null, rev: 2, syncedRev: 1 },
        'oll:21': { level: 'none', alg: null, rev: 1, syncedRev: 1 },
      },
    })
    const merged = mergeRemote(data, {
      sessions: [],
      solves: [],
      algs: [remoteAlg(), remoteAlg({ case_key: 'oll:21', level: 'known', alg: "R U2 R'" }), remoteAlg({ case_key: 'f2l:1' })],
      cursor: '2026-12-15T12:00:00.000Z',
    })
    expect(merged.algs['pll:T'].level).toBe('learning')
    expect(merged.algs['oll:21']).toEqual({ level: 'known', alg: "R U2 R'", rev: 1, syncedRev: 1 })
    expect(merged.algs['f2l:1']).toEqual({ level: 'known', alg: null, rev: 0, syncedRev: 0 })
    expect(collectPush(merged).algs.map((item) => item.id)).toEqual(['pll:T'])
    expect(merged.sync.cursor).toBe('2026-12-15T12:00:00.000Z')
  })

  it('sair da conta leva o que já está na nuvem e mantém o que é só daqui', () => {
    const data = dataWith([createSession('A')], {
      algs: {
        'pll:T': { level: 'known', alg: null, rev: 1, syncedRev: 1 },
        'pll:Aa': { level: 'learning', alg: null, rev: 2, syncedRev: 1 },
      },
    })
    expect(forgetAccount(data).algs).toEqual({ 'pll:Aa': { level: 'learning', alg: null, rev: 1 } })
  })
})
