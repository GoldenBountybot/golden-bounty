// A D1 database that lives in a second Cloudflare account.
//
// A Worker can only bind databases from the account it is deployed in, so the
// second account's database is reached over Cloudflare's HTTP API using a token
// with D1 Edit permission there. The adapter mirrors the small part of the D1
// binding API the handler uses: prepare(sql).bind(...).first()/.all()/.run().

const API = 'https://api.cloudflare.com/client/v4/accounts';

function cleanParams(params) {
  return (params || []).map((value) => {
    if (value === undefined) return null;
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (value !== null && typeof value === 'object') return JSON.stringify(value);
    return value;
  });
}

export function remoteDb(options) {
  const endpoint = API + '/' + options.accountId + '/d1/database/' + options.databaseId + '/query';

  async function query(sql, params) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { authorization: 'Bearer ' + options.token, 'content-type': 'application/json' },
      body: JSON.stringify({ sql: sql, params: cleanParams(params) }),
    });
    const body = await res.json().catch(() => ({}));
    if (!body.success) {
      const first = body.errors && body.errors[0];
      throw new Error('remote d1: ' + ((first && first.message) || res.status));
    }
    return (body.result && body.result[0]) || { results: [], meta: {} };
  }

  function prepare(sql) {
    const stmt = {
      params: [],
      bind() {
        stmt.params = Array.prototype.slice.call(arguments);
        return stmt;
      },
      async first(column) {
        const out = await query(sql, stmt.params);
        const row = (out.results || [])[0];
        if (!row) return null;
        return column ? row[column] : row;
      },
      async all() {
        const out = await query(sql, stmt.params);
        return { results: out.results || [], success: true, meta: out.meta || {} };
      },
      async run() {
        const out = await query(sql, stmt.params);
        return { success: true, results: out.results || [], meta: out.meta || {} };
      },
    };
    return stmt;
  }

  return { prepare };
}

// The second account's database, when its details are configured.
export function remoteDbFromEnv(env) {
  const accountId = env.CF_ACCOUNT_ID_2;
  const databaseId = env.CF_D1_DATABASE_ID_2;
  const token = env.CF_API_TOKEN_2;
  if (!accountId || !databaseId || !token) return null;
  return remoteDb({ accountId, databaseId, token });
}
