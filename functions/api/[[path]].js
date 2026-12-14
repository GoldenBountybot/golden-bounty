// Cloudflare Pages Function - the app backend (auth, data, rpc, storage).
// Deployed automatically with the site; D1 database is bound as env.DB.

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
    'SELECT s.user_id AS id, s.expires_at, u.email FROM app_sessions s JOIN app_users u ON u.id = s.user_id WHERE s.token = ?'
  ).bind(token).first();
  if (!row || Number(row.expires_at) < Date.now()) return null;
  return { id: row.id, email: row.email, token: token };
}

async function startSession(env, user) {
  const token = crypto.randomUUID();
  const expires = Date.now() + 30 * 24 * 3600 * 1000;
  await env.DB.prepare('INSERT INTO app_sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(token, user.id, expires, Date.now()).run();
  return { access_token: token, user: { id: user.id, email: user.email } };
}

async function authSignup(request, env) {
  const body = await request.json().catch(() => null);
  const email = body && typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body && typeof body.password === 'string' ? body.password : '';
  if (!email || password.length < 6) return fail('Email and a password of at least 6 characters are required', 400);
  const exists = await env.DB.prepare('SELECT id FROM app_users WHERE email = ?').bind(email).first();
  if (exists) return fail('An account with this email already exists', 409);
  const id = crypto.randomUUID();
  const salt = crypto.randomUUID();
  const hash = await hashPassword(password, salt);
  await env.DB.prepare('INSERT INTO app_users (id, email, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(id, email, hash, salt, Date.now()).run();
  try {
    const now = new Date().toISOString();
    await env.DB.prepare('INSERT INTO profiles (id, email, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?)')
      .bind(id, email, 'user', now, now).run();
  } catch (e) {}
  const session = await startSession(env, { id: id, email: email });
  return json({ user: { id: id, email: email }, session: session });
}

async function authLogin(request, env) {
  const body = await request.json().catch(() => null);
  const email = body && typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body && typeof body.password === 'string' ? body.password : '';
  if (!email || !password) return fail('Email and password are required', 400);
  const user = await env.DB.prepare('SELECT id, email, password_hash, salt FROM app_users WHERE email = ?').bind(email).first();
  if (!user) return fail('Wrong email or password', 401);
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.password_hash) return fail('Wrong email or password', 401);
  const session = await startSession(env, { id: user.id, email: user.email });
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

async function dataGet(table, url, env) {
  const order = url.searchParams.get('order');
  const limitRaw = Number(url.searchParams.get('limit') || 1000);
  const offsetRaw = Number(url.searchParams.get('offset') || 0);
  const limit = isNaN(limitRaw) ? 1000 : Math.min(Math.max(limitRaw, 1), 5000);
  const offset = isNaN(offsetRaw) ? 0 : Math.max(offsetRaw, 0);
  const w = buildWhere(url.searchParams);
  let sql = 'SELECT * FROM ' + table + w.where;
  if (order) {
    const bits = order.split('.');
    const col = ident(bits[0]);
    if (col) sql += ' ORDER BY ' + col + (bits[1] === 'desc' ? ' DESC' : ' ASC');
  }
  sql += ' LIMIT ' + limit + ' OFFSET ' + offset;
  const stmt = env.DB.prepare(sql);
  const rows = await stmt.bind.apply(stmt, w.binds).all();
  return json({ data: rows.results || [] });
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
    const stmt = env.DB.prepare(sql);
    await stmt.bind.apply(stmt, vals).run();
    const id = vals[cols.indexOf('id')];
    const saved = await env.DB.prepare('SELECT * FROM ' + table + ' WHERE id = ?').bind(id).first();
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
  const stmt = env.DB.prepare('UPDATE ' + table + ' SET ' + sets.join(',') + w.where);
  await stmt.bind.apply(stmt, vals.concat(w.binds)).run();
  const sel = env.DB.prepare('SELECT * FROM ' + table + w.where);
  const rows = await sel.bind.apply(sel, w.binds).all();
  return json({ data: rows.results || [] });
}

async function dataDelete(table, url, env) {
  const w = buildWhere(url.searchParams);
  if (!w.where) return fail('Refusing to delete without a filter', 400);
  const stmt = env.DB.prepare('DELETE FROM ' + table + w.where);
  await stmt.bind.apply(stmt, w.binds).run();
  return json({ data: [] });
}

export async function onRequest(context) {
  const request = context.request;
  const env = context.env;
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
