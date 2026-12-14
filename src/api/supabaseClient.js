// Cloudflare backend client - drop-in replacement for the Supabase client.
// Talks to the Pages Function in functions/api/[[path]].js.

export const SUPABASE_URL = '/api';
export const SUPABASE_ANON_KEY = 'cloudflare';

const STORAGE_KEY = 'gb_supabase_auth';

let session = null;
let loaded = false;
const listeners = [];

function read() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
    session = raw ? JSON.parse(raw) : null;
  } catch (e) {
    session = null;
  }
}

function write(next) {
  read();
  session = next;
  try {
    if (typeof localStorage !== 'undefined') {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else localStorage.removeItem(STORAGE_KEY);
    }
  } catch (e) {}
  const event = next ? 'SIGNED_IN' : 'SIGNED_OUT';
  for (const cb of listeners.slice()) {
    try { cb(event, { session: next }); } catch (e) {}
  }
}

function authHeaders(extra) {
  read();
  const headers = extra || {};
  if (session && session.access_token) headers.Authorization = 'Bearer ' + session.access_token;
  return headers;
}

async function request(path, options) {
  const opts = options || {};
  const isForm = typeof FormData !== 'undefined' && opts.body instanceof FormData;
  const headers = authHeaders(isForm ? {} : { 'content-type': 'application/json' });
  const res = await fetch('/api' + path, {
    method: opts.method || 'GET',
    headers: headers,
    body: isForm ? opts.body : (opts.body === undefined ? undefined : JSON.stringify(opts.body)),
  });
  let payload = null;
  try { payload = await res.json(); } catch (e) { payload = null; }
  if (!res.ok) {
    return {
      error: {
        message: (payload && (payload.error || payload.message)) || 'Request failed',
        context: { status: res.status, json: async () => payload },
      },
    };
  }
  return { data: payload, error: null };
}

class Query {
  constructor(table) {
    this.table = table;
    this.params = new URLSearchParams();
    this.method = 'GET';
    this.body = undefined;
    this.mode = null;
  }
  select() { return this; }
  eq(column, value) { this.params.append(column, 'eq.' + value); return this; }
  neq(column, value) { this.params.append(column, 'neq.' + value); return this; }
  gt(column, value) { this.params.append(column, 'gt.' + value); return this; }
  gte(column, value) { this.params.append(column, 'gte.' + value); return this; }
  lt(column, value) { this.params.append(column, 'lt.' + value); return this; }
  lte(column, value) { this.params.append(column, 'lte.' + value); return this; }
  in(column, values) { this.params.append(column, 'in.(' + (values || []).join(',') + ')'); return this; }
  order(column, options) {
    const dir = options && options.ascending === false ? 'desc' : 'asc';
    this.params.append('order', column + '.' + dir);
    return this;
  }
  limit(count) { this.params.set('limit', String(count)); return this; }
  range(from, to) {
    this.params.set('offset', String(from));
    this.params.set('limit', String(to - from + 1));
    return this;
  }
  single() { this.mode = 'single'; return this; }
  maybeSingle() { this.mode = 'maybe'; return this; }
  insert(rows) { this.method = 'POST'; this.body = rows; return this; }
  update(patch) { this.method = 'PATCH'; this.body = patch; return this; }
  delete() { this.method = 'DELETE'; return this; }
  then(resolve, reject) { return this.run().then(resolve, reject); }
  async run() {
    const qs = this.params.toString();
    const res = await request('/db/' + this.table + (qs ? '?' + qs : ''), {
      method: this.method,
      body: this.body,
    });
    if (res.error) return { data: null, error: res.error };
    let data = res.data ? res.data.data : null;
    if (this.mode === 'single') data = Array.isArray(data) ? data[0] : data;
    if (this.mode === 'maybe') data = Array.isArray(data) ? (data[0] || null) : data;
    return { data: data, error: null };
  }
}

const auth = {
  async getSession() {
    read();
    if (session && session.access_token && !session.user) {
      const res = await request('/auth/session');
      if (res.data && res.data.session) write(res.data.session);
    }
    return { data: { session: session ? { access_token: session.access_token, user: session.user } : null } };
  },
  async getUser() {
    const res = await auth.getSession();
    return { data: { user: res.data.session ? res.data.session.user : null } };
  },
  async signInWithPassword(creds) {
    const res = await request('/auth/login', { method: 'POST', body: { email: creds.email, password: creds.password } });
    if (res.error) return { data: { session: null, user: null }, error: res.error };
    write(res.data.session);
    return { data: res.data, error: null };
  },
  async signUp(creds) {
    const res = await request('/auth/signup', { method: 'POST', body: { email: creds.email, password: creds.password } });
    if (res.error) return { data: { session: null, user: null }, error: res.error };
    write(res.data.session);
    return { data: res.data, error: null };
  },
  async signOut() {
    await request('/auth/logout', { method: 'POST' });
    write(null);
    return { error: null };
  },
  async setSession(tokens) {
    write({ access_token: tokens.access_token, user: null });
    const res = await request('/auth/session');
    if (res.data && res.data.session) write(res.data.session);
    return { data: { session: session }, error: null };
  },
  onAuthStateChange(callback) {
    listeners.push(callback);
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            const i = listeners.indexOf(callback);
            if (i >= 0) listeners.splice(i, 1);
          },
        },
      },
    };
  },
  async resetPasswordForEmail() {
    return { data: null, error: { message: 'Password reset is not available yet' } };
  },
};

const storage = {
  from(bucket) {
    return {
      async upload(path, file) {
        const form = new FormData();
        form.append('file', file);
        const res = await request('/storage/' + bucket + '/' + path, { method: 'POST', body: form });
        if (res.error) return { data: null, error: res.error };
        return { data: res.data, error: null };
      },
      getPublicUrl(path) {
        return { data: { publicUrl: '/api/storage/' + bucket + '/' + path } };
      },
    };
  },
};

async function invoke(slug, options) {
  const res = await request('/rpc/' + slug, { method: 'POST', body: options ? options.body || {} : {} });
  if (res.error) return { data: null, error: res.error };
  return { data: res.data, error: null };
}

function channel(name) {
  const stub = {
    name: name,
    on() { return stub; },
    subscribe() { return stub; },
    unsubscribe() { return Promise.resolve(); },
  };
  return stub;
}

export const supabase = {
  from(table) { return new Query(table); },
  auth: auth,
  functions: { invoke: invoke },
  storage: storage,
  channel: channel,
  removeChannel() {},
};
