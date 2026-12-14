// Cloudflare Pages Function - the app backend (auth, data, rpc, storage).
// Deployed automatically with the site; D1 database is bound as env.DB.
// Player data can spread over DB, DB2, ... - see shard.js for the router.
import { activeDbs, dbAt, findUser, lookupShard, pickShard, rememberShard } from './shard.js';

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'content-type': 'application/json' },
  });
}

function fail(message, status) {
  return json({ error: message, message: message }, status || 400);
}

function ident(name) {
  if (!name || name.length > 64) return null;
  for (const ch of name) {
    const ok = (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9') || ch === '_';
    if (!ok) return null;
  }
  return name;
}

async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' },
    key,
    256
  );
  return btoa(String.fromCharCode.apply(null, new Uint8Array(bits)));
}

async function currentUser(request, env) {
  const header = request.headers.get('authorization') || '';
  const token = header.indexOf('Bearer ') === 0 ? header.slice(7) : '';
  if (!token) return null;
  const row = await env.DB.prepare(
    'SELECT user_id AS id, expires_at, shard FROM app_sessions WHERE token = ?'
  ).bind(token).first();
  if (!row || Number(row.expires_at) < Date.now()) return null;
  const shard = Number(row.shard || 0);
  const db = dbAt(env, shard);
  const user = await db.prepare('SELECT id, email FROM app_users WHERE id = ?').bind(row.id).first();
  if (!user) return null;
  return { id: user.id, email: user.email, token: token, shard: shard, db: db };
}

async function startSession(env, user) {
  const token = crypto.randomUUID();
  const expires = Date.now() + 30 * 24 * 3600 * 1000;
  const shard = typeof user.shard === 'number' ? user.shard : 0;
  await env.DB.prepare('INSERT INTO app_sessions (token, user_id, expires_at, created_at, shard) VALUES (?, ?, ?, ?, ?)')
    .bind(token, user.id, expires, Date.now(), shard).run();
  return { access_token: token, user: { id: user.id, email: user.email } };
}

const enc = new TextEncoder();
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hmac(keyData, message, raw) {
  const key = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return raw ? new Uint8Array(sig) : toHex(sig);
}

// Telegram Mini App sign-in - the bot is the only identity provider. Telegram
// signs the launch payload (initData) with the bot token, so a valid signature
// proves which Telegram account opened the app; no password is ever involved.
async function authTelegram(request, env) {
  const botToken = env.TELEGRAM_BOT_TOKEN || env.TG_BOT_TOKEN;
  if (!botToken) return fail('Telegram bot token is not configured', 500);
  const body = await request.json().catch(() => null);
  const initData = body && typeof body.initData === 'string' ? body.initData : '';
  if (!initData) return fail('Telegram launch data is required', 400);

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  params.delete('hash');
  const checkString = [...params.entries()].map(([k, v]) => k + '=' + v).sort().join('\n');
  const secretKey = await hmac(enc.encode('WebAppData'), botToken, true);
  const expected = await hmac(secretKey, checkString);
  if (!hash || expected !== hash) return fail('Invalid Telegram signature', 401);

  const authDate = Number(params.get('auth_date') || 0);
  if (!authDate || Date.now() / 1000 - authDate > 86400) {
    return fail('Telegram session expired - reopen the app from the bot', 401);
  }

  let tg = {};
  try { tg = JSON.parse(params.get('user') || '{}'); } catch (e) { tg = {}; }
  if (!tg.id) return fail('Telegram user is missing', 400);

  const tgId = String(tg.id);
  const email = 'tg' + tgId + '@telegram.local';

  const found = await findUser(env, 'telegram_id', tgId);
  let user = found ? found.user : null;
  let shard = found ? found.shard : await pickShard(env);
  let db = dbAt(env, shard);
  let isNew = false;
  if (!user) {
    const id = crypto.randomUUID();
    const salt = crypto.randomUUID();
    // No password exists for a Telegram account: the stored hash is random.
    const unusable = await hashPassword(crypto.randomUUID(), salt);
    try {
      await db.prepare(
        'INSERT INTO app_users (id, email, password_hash, salt, created_at, telegram_id, telegram_username) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, email, unusable, salt, Date.now(), tgId, tg.username || '').run();
      await rememberShard(env, id, shard);
      isNew = true;
      user = { id: id, email: email };
    } catch (e) {
      const again = await findUser(env, 'email', email);
      if (again) { user = again.user; shard = again.shard; db = dbAt(env, shard); }
    }
  }
  if (!user) return fail('Could not create the player account', 500);

  const fullName = [tg.first_name, tg.last_name].filter(Boolean).join(' ') || tg.username || '';
  const now = new Date().toISOString();
  try {
    await db.prepare(
      'INSERT INTO profiles (id, email, full_name, avatar_url, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?) ' +
      'ON CONFLICT(id) DO UPDATE SET full_name = excluded.full_name, avatar_url = excluded.avatar_url, updated_at = excluded.updated_at'
    ).bind(user.id, user.email || email, fullName, tg.photo_url || '', now, now).run();
  } catch (e) { /* the profile row is best effort */ }

  const session = await startSession(env, { id: user.id, email: user.email || email, shard: shard });
  return json({
    session: session,
    is_new_user: isNew,
    user: {
      id: user.id,
      telegram_id: tgId,
      username: tg.username || '',
      first_name: tg.first_name || '',
      photo_url: tg.photo_url || '',
    },
  });
}

async function authSignup(request, env) {
  const body = await request.json().catch(() => null);
  const email = body && typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body && typeof body.password === 'string' ? body.password : '';
  if (!email || password.length < 6) return fail('Email and a password of at least 6 characters are required', 400);
  const exists = await findUser(env, 'email', email);
  if (exists) return fail('An account with this email already exists', 409);
  const id = crypto.randomUUID();
  const salt = crypto.randomUUID();
  const hash = await hashPassword(password, salt);
  const shard = await pickShard(env);
  const db = dbAt(env, shard);
  await db.prepare('INSERT INTO app_users (id, email, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(id, email, hash, salt, Date.now()).run();
  await rememberShard(env, id, shard);
  try {
    const now = new Date().toISOString();
    await db.prepare('INSERT INTO profiles (id, email, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?)')
      .bind(id, email, 'user', now, now).run();
  } catch (e) {}
  const session = await startSession(env, { id: id, email: email, shard: shard });
  return json({ user: { id: id, email: email }, session: session });
}

async function authLogin(request, env) {
  const body = await request.json().catch(() => null);
  const email = body && typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body && typeof body.password === 'string' ? body.password : '';
  if (!email || !password) return fail('Email and password are required', 400);
  const found = await findUser(env, 'email', email);
  if (!found) return fail('Wrong email or password', 401);
  const user = found.user;
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.password_hash) return fail('Wrong email or password', 401);
  const session = await startSession(env, { id: user.id, email: user.email, shard: found.shard });
  return json({ user: { id: user.id, email: user.email }, session: session });
}

function buildWhere(searchParams) {
  const clauses = [];
  const binds = [];
  for (const entry of searchParams.entries()) {
    const key = entry[0];
    const raw = entry[1];
    if (key === 'select' || key === 'order' || key === 'limit' || key === 'offset') continue;
    const col = ident(key);
    if (!col) continue;
    const value = String(raw);
    const dot = value.indexOf('.');
    if (dot < 0) {
      clauses.push(col + ' = ?');
      binds.push(value);
      continue;
    }
    const op = value.slice(0, dot);
    const rest = value.slice(dot + 1);
    if (op === 'in') {
      const items = rest.replace('(', '').replace(')', '').split(',').filter((x) => x.length > 0);
      if (!items.length) continue;
      clauses.push(col + ' IN (' + items.map(() => '?').join(',') + ')');
      for (const it of items) binds.push(it);
      continue;
    }
    if (op === 'is') {
      clauses.push(col + ' IS ' + (rest === 'null' ? 'NULL' : 'NOT NULL'));
      continue;
    }
    const ops = { eq: '=', neq: '!=', gt: '>', gte: '>=', lt: '<', lte: '<=' };
    const sqlOp = ops[op];
    if (!sqlOp) continue;
    clauses.push(col + ' ' + sqlOp + ' ?');
    binds.push(rest);
  }
  return { where: clauses.length ? ' WHERE ' + clauses.join(' AND ') : '', binds: binds };
}

// Shared content that every player reads (settings, banners, game rounds) stays
// in the primary database; everything else follows its player's shard.
const CENTRAL_TABLES = new Set(['agent_profiles', 'avatars', 'banners', 'bonus_settings', 'crash_rounds', 'game_settings', 'payment_addresses', 'pending_rounds', 'site_settings', 'task_links']);

function pinnedId(searchParams) {
  const keys = ['id', 'user_id', 'created_by_id'];
  for (const key of keys) {
    const value = searchParams.get(key);
    if (value && value.indexOf('eq.') === 0) return value.slice(3);
  }
  return '';
}

function shardDbForRead(env, table, shard) {
  if (CENTRAL_TABLES.has(table) || shard === null) return null;
  return dbAt(env, shard);
}

async function dataGet(table, url, env) {
  const order = url.searchParams.get('order');
  const limitRaw = Number(url.searchParams.get('limit') || 1000);
  const offsetRaw = Number(url.searchParams.get('offset') || 0);
  const limit = isNaN(limitRaw) ? 1000 : Math.min(Math.max(limitRaw, 1), 5000);
  const offset = isNaN(offsetRaw) ? 0 : Math.max(offsetRaw, 0);
  const w = buildWhere(url.searchParams);
  let orderSql = '';
  let orderCol = null;
  let orderDesc = false;
  if (order) {
    const bits = order.split('.');
    const col = ident(bits[0]);
    if (col) {
      orderCol = col;
      orderDesc = bits[1] === 'desc';
      orderSql = ' ORDER BY ' + col + (orderDesc ? ' DESC' : ' ASC');
    }
  }
  const owner = pinnedId(url.searchParams);
  const shard = owner ? await lookupShard(env, owner) : null;
  const pinnedDb = shardDbForRead(env, table, shard);
  const dbs = pinnedDb ? [pinnedDb] : (CENTRAL_TABLES.has(table) ? [env.DB] : activeDbs(env));
  if (dbs.length === 1) {
    const sql = 'SELECT * FROM ' + table + w.where + orderSql + ' LIMIT ' + limit + ' OFFSET ' + offset;
    const stmt = dbs[0].prepare(sql);
    const rows = await stmt.bind.apply(stmt, w.binds).all();
    return json({ data: rows.results || [] });
  }
  // Not pinned to one player: ask every active shard and merge, so lists and
  // leaderboards stay complete while the data itself is spread out.
  const perShard = limit + offset;
  const sql = 'SELECT * FROM ' + table + w.where + orderSql + ' LIMIT ' + perShard;
  let merged = [];
  for (const db of dbs) {
    const stmt = db.prepare(sql);
    const rows = await stmt.bind.apply(stmt, w.binds).all();
    merged = merged.concat(rows.results || []);
  }
  if (orderCol) {
    merged.sort(function (a, b) {
      const av = a[orderCol];
      const bv = b[orderCol];
      if (av === bv) return 0;
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      const an = Number(av);
      const bn = Number(bv);
      const numeric = String(av).trim() !== '' && String(bv).trim() !== '' && !isNaN(an) && !isNaN(bn);
      const cmp = numeric ? an - bn : (String(av) < String(bv) ? -1 : 1);
      return orderDesc ? -cmp : cmp;
    });
  }
  return json({ data: merged.slice(offset, offset + limit) });
}

async function dataPost(table, request, env) {
  const body = await request.json().catch(() => null);
  const rows = Array.isArray(body) ? body : [body];
  const out = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const cols = [];
    const vals = [];
    for (const key of Object.keys(row)) {
      const col = ident(key);
      if (!col) continue;
      const v = row[key];
      cols.push(col);
      vals.push(v === undefined ? null : (v !== null && typeof v === 'object' ? JSON.stringify(v) : v));
    }
    if (cols.indexOf('id') < 0) {
      cols.unshift('id');
      vals.unshift(crypto.randomUUID());
    }
    const sql = 'INSERT INTO ' + table + ' (' + cols.join(',') + ') VALUES (' + cols.map(() => '?').join(',') + ')';
    let db = env.DB;
    if (!CENTRAL_TABLES.has(table)) {
      const owner = row.user_id || row.created_by_id || row.id;
      const shard = owner ? await lookupShard(env, owner) : null;
      if (shard !== null) db = dbAt(env, shard);
    }
    const stmt = db.prepare(sql);
    await stmt.bind.apply(stmt, vals).run();
    const id = vals[cols.indexOf('id')];
    const saved = await db.prepare('SELECT * FROM ' + table + ' WHERE id = ?').bind(id).first();
    out.push(saved || { id: id });
  }
  return json({ data: out });
}

async function dataPatch(table, url, request, env) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Body required', 400);
  const sets = [];
  const vals = [];
  for (const key of Object.keys(body)) {
    const col = ident(key);
    if (!col || col === 'id') continue;
    const v = body[key];
    sets.push(col + ' = ?');
    vals.push(v === undefined ? null : (v !== null && typeof v === 'object' ? JSON.stringify(v) : v));
  }
  if (!sets.length) return fail('Nothing to update', 400);
  const w = buildWhere(url.searchParams);
  const dbs = CENTRAL_TABLES.has(table) ? [env.DB] : activeDbs(env);
  const out = [];
  for (const db of dbs) {
    const stmt = db.prepare('UPDATE ' + table + ' SET ' + sets.join(',') + w.where);
    await stmt.bind.apply(stmt, vals.concat(w.binds)).run();
    const sel = db.prepare('SELECT * FROM ' + table + w.where);
    const rows = await sel.bind.apply(sel, w.binds).all();
    for (const row of rows.results || []) out.push(row);
  }
  return json({ data: out });
}

async function dataDelete(table, url, env) {
  const w = buildWhere(url.searchParams);
  if (!w.where) return fail('Refusing to delete without a filter', 400);
  const dbs = CENTRAL_TABLES.has(table) ? [env.DB] : activeDbs(env);
  for (const db of dbs) {
    const stmt = db.prepare('DELETE FROM ' + table + w.where);
    await stmt.bind.apply(stmt, w.binds).run();
  }
  return json({ data: [] });
}

export async function handleApi(request, env) {
  const url = new URL(request.url);
  const parts = url.pathname.split('/').filter((p) => p.length > 0);
  if (parts[0] !== 'api') return fail('Not found', 404);
  if (!env.DB) return fail('Database binding DB is missing', 500);
  const method = request.method;
  const area = parts[1] || '';

  if (area === 'auth') {
    const action = parts[2] || '';
    if (action === 'signup' && method === 'POST') return authSignup(request, env);
    if (action === 'login' && method === 'POST') return authLogin(request, env);
    if (action === 'telegram' && method === 'POST') return authTelegram(request, env);
    if (action === 'session' && method === 'GET') {
      const user = await currentUser(request, env);
      return json({ session: user ? { access_token: user.token, user: { id: user.id, email: user.email } } : null });
    }
    if (action === 'logout' && method === 'POST') {
      const user = await currentUser(request, env);
      if (user) await env.DB.prepare('DELETE FROM app_sessions WHERE token = ?').bind(user.token).run();
      return json({ data: null });
    }
    return fail('Unknown auth route', 404);
  }

  if (area === 'db') {
    const table = ident(parts[2]);
    if (!table) return fail('Bad table name', 400);
    if (method === 'GET') return dataGet(table, url, env);
    const user = await currentUser(request, env);
    if (!user) return fail('Not authenticated', 401);
    if (method === 'POST') return dataPost(table, request, env);
    if (method === 'PATCH') return dataPatch(table, url, request, env);
    if (method === 'DELETE') return dataDelete(table, url, env);
    return fail('Method not allowed', 405);
  }

  if (area === 'rpc') {
    // Telegram sign-in runs before a session exists, so it skips the auth check.
    if (parts[2] === 'telegram-auth' && method === 'POST') {
      const res = await authTelegram(request.clone(), env);
      if (!res.ok) return res;
      return json({ data: await res.json() });
    }
    const fn = ident(parts[2]);
    if (!fn) return fail('Bad function name', 400);
    const user = await currentUser(request, env);
    if (!user) return fail('Not authenticated', 401);
    return fail('Function ' + fn + ' has not been ported to Cloudflare yet', 501);
  }

  if (area === 'storage') {
    const bucket = ident(parts[2]);
    const key = parts.slice(3).join('/');
    if (!bucket || !key) return fail('Bad storage path', 400);
    if (!env.MEDIA) return fail('R2 bucket binding MEDIA is missing', 500);
    if (method === 'GET') {
      const object = await env.MEDIA.get(bucket + '/' + key);
      if (!object) return fail('Not found', 404);
      const headers = { 'content-type': object.httpMetadata ? object.httpMetadata.contentType || 'application/octet-stream' : 'application/octet-stream' };
      return new Response(object.body, { headers: headers });
    }
    if (method === 'POST') {
      const user = await currentUser(request, env);
      if (!user) return fail('Not authenticated', 401);
      const form = await request.formData();
      const file = form.get('file');
      if (!file) return fail('File is required', 400);
      await env.MEDIA.put(bucket + '/' + key, await file.arrayBuffer(), {
        httpMetadata: { contentType: file.type || 'application/octet-stream' },
      });
      return json({ path: key, url: '/api/storage/' + bucket + '/' + key });
    }
    return fail('Method not allowed', 405);
  }

  return fail('Not found', 404);
}
