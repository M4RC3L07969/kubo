/**
 * Conversa com o Supabase: envia as alterações pendentes e busca as novas.
 *
 * Nenhuma função aqui manda `user_id`: o próprio banco preenche o dono a
 * partir do login, e as regras de segurança recusam qualquer outra coisa.
 */

const PUSH_CHUNK = 500
const PULL_PAGE = 1000
const PULL_OVERLAP_MS = 2 * 60 * 1000

const SESSION_COLUMNS = 'id, name, event, inspection, source_fingerprint, deleted, updated_at'
const SOLVE_COLUMNS = 'id, session_id, ms, penalty, scramble, event, solved_at, inspection_ms, deleted, updated_at'
const ALG_COLUMNS = 'case_key, level, alg, updated_at'

function chunks(items, size) {
  const result = []
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size))
  return result
}

function check({ error }) {
  if (error) throw new SyncError(error.message, error.code)
}

export class SyncError extends Error {
  constructor(message, code) {
    super(message)
    this.name = 'SyncError'
    this.code = code
  }
}

/**
 * Envia um lote montado por `collectPush`. Sessões vão antes dos tempos,
 * porque cada tempo precisa da sua sessão já na nuvem. O progresso nos
 * algoritmos tem uma linha por caso e por pessoa, então é gravado por cima.
 */
export async function pushChanges(client, batch) {
  for (const part of chunks(batch.sessions.map((item) => item.row), PUSH_CHUNK)) {
    check(await client.from('sessions').upsert(part, { onConflict: 'id' }))
  }
  for (const part of chunks(batch.solves.map((item) => item.row), PUSH_CHUNK)) {
    check(await client.from('solves').upsert(part, { onConflict: 'id' }))
  }
  for (const part of chunks((batch.algs ?? []).map((item) => item.row), PUSH_CHUNK)) {
    check(await client.from('alg_progress').upsert(part, { onConflict: 'user_id,case_key' }))
  }
  for (const part of chunks(batch.deletedSolves, PUSH_CHUNK)) {
    check(await client.from('solves').update({ deleted: true }).in('id', part))
  }
  for (const part of chunks(batch.deletedSessions, PUSH_CHUNK)) {
    check(await client.from('sessions').update({ deleted: true }).in('id', part))
  }
}

async function fetchChangedRows(client, table, columns, since, key = 'id') {
  const rows = []
  for (let from = 0; ; from += PULL_PAGE) {
    let query = client.from(table).select(columns)
    if (since) query = query.gt('updated_at', since)
    const { data, error } = await query
      .order('updated_at', { ascending: true })
      .order(key, { ascending: true })
      .range(from, from + PULL_PAGE - 1)
    check({ error })
    rows.push(...data)
    if (data.length < PULL_PAGE) return rows
  }
}

/**
 * Busca o que mudou na nuvem desde `cursor`. Volta 2 minutos antes do
 * cursor, para não perder alterações gravadas quase ao mesmo tempo; juntar
 * a mesma linha duas vezes não causa problema.
 */
export async function pullChanges(client, cursor) {
  const since = cursor ? new Date(Date.parse(cursor) - PULL_OVERLAP_MS).toISOString() : null
  const sessions = await fetchChangedRows(client, 'sessions', SESSION_COLUMNS, since)
  const solves = await fetchChangedRows(client, 'solves', SOLVE_COLUMNS, since)
  const algs = await fetchChangedRows(client, 'alg_progress', ALG_COLUMNS, since, 'case_key')
  let newest = cursor ? Date.parse(cursor) : -Infinity
  for (const row of [...sessions, ...solves, ...algs]) newest = Math.max(newest, Date.parse(row.updated_at))
  return { sessions, solves, algs, cursor: Number.isFinite(newest) ? new Date(newest).toISOString() : null }
}
