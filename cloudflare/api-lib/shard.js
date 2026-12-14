// Shard router for D1.
//
// Player data can live on more than one D1 database (DB, DB2, ...). Sessions
// stay in the primary database so a token resolves in one query, and the
// user_shards table records which database holds each player. Reads that are
// not pinned to one player ask every active shard and merge the rows, so lists,
// leaderboards and admin views still show the complete picture.

import { remoteDbsFromEnv } from './remote-d1.js';

const MAX_SHARDS = 10;
// Players a database holds before the next shard starts taking new ones.
const DEFAULT_CAPACITY = 4000;

function allDbs(env) {
  const list = [env.DB, env.DB2, env.DB3, env.DB4].filter(Boolean);
  // Databases in other Cloudflare accounts are reached over the HTTP API.
  return list.concat(remoteDbsFromEnv(env));
}

// Every bound database is used. SHARD_COUNT can cap it (1 = single database)
// when only part of the shards should take new players.
export function activeDbs(env) {
  const list = allDbs(env);
  const wanted = Math.floor(Number(env.SHARD_COUNT || 0));
  const count = wanted > 0 ? Math.min(wanted, list.length) : list.length;
  return list.slice(0, Math.max(1, Math.min(count, MAX_SHARDS)));
}

export function dbAt(env, index) {
  const list = allDbs(env);
  const i = Math.max(0, Math.min(Math.floor(Number(index) || 0), list.length - 1));
  return list[i] || env.DB;
}

export async function lookupShard(env, userId) {
  if (!userId) return null;
  try {
    const row = await env.DB.prepare('SELECT shard FROM user_shards WHERE user_id = ?').bind(String(userId)).first();
    return row ? Number(row.shard || 0) : null;
  } catch (e) {
    return null;
  }
}

export async function rememberShard(env, userId, shard) {
  if (!userId) return;
  try {
    await env.DB.prepare(
      'INSERT INTO user_shards (user_id, shard, created_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET shard = excluded.shard'
    ).bind(String(userId), Number(shard) || 0, new Date().toISOString()).run();
  } catch (e) { /* the directory is best effort */ }
}

// Players fill one database at a time: a shard keeps taking new players until
// it nears its capacity, then the next shard starts. SHARD_CAPACITY sets the
// players per database (default 4000) and SHARD_CAPACITY_<n> overrides one.
function capacityOf(env, index) {
  const own = Math.floor(Number(env['SHARD_CAPACITY_' + index] || 0));
  if (own > 0) return own;
  const shared = Math.floor(Number(env.SHARD_CAPACITY || 0));
  return shared > 0 ? shared : DEFAULT_CAPACITY;
}

export async function pickShard(env) {
  const dbs = activeDbs(env);
  if (dbs.length === 1) return 0;
  const counts = new Array(dbs.length).fill(0);
  try {
    const rows = await env.DB.prepare('SELECT shard, COUNT(*) AS total FROM user_shards GROUP BY shard').all();
    for (const row of rows.results || []) {
      const i = Number(row.shard || 0);
      if (i >= 0 && i < counts.length) counts[i] = Number(row.total || 0);
    }
  } catch (e) { /* fall back to the first shard */ }
  for (let i = 0; i < counts.length; i += 1) {
    if (counts[i] < capacityOf(env, i)) return i;
  }
  // Every database is at capacity: use the emptiest so sign-up never breaks.
  let best = 0;
  for (let i = 1; i < counts.length; i += 1) if (counts[i] < counts[best]) best = i;
  return best;
}

// Finds a player wherever they live and remembers the shard for next time.
export async function findUser(env, column, value) {
  const dbs = activeDbs(env);
  for (let i = 0; i < dbs.length; i += 1) {
    let user = null;
    try {
      user = await dbs[i].prepare('SELECT * FROM app_users WHERE ' + column + ' = ?').bind(value).first();
    } catch (e) {
      continue; // one unreachable shard must not block sign-in
    }
    if (user) {
      await rememberShard(env, user.id, i);
      return { user: user, shard: i, db: dbs[i] };
    }
  }
  return null;
}
