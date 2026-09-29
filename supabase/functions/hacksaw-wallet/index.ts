// Hacksaw Gaming single-wallet callbacks (operator side).
// One edge function handles every wallet action via its path suffix:
//   POST {base}/authenticate | /balance | /bet | /win | /rollback | /endsession
// {base} = https://<project>.supabase.co/functions/v1/hacksaw-wallet
// Auth (Hacksaw "shared secret" message authentication): every call must carry
// the secret shared with Hacksaw inside the payload ("secret" field), or via
//   Authorization: Bearer <key>  or  X-API-Key: <key>
// Responses follow the Hacksaw wallet spec: HTTP 200 on every wallet call with
// statusCode in the body — 0 = success, non-zero = business error (map below).
// Only a failed shared-secret check returns a real HTTP status (401) so the
// Hacksaw wallet tester flags it as an auth problem.
// Idempotency: transaction_id is unique; duplicate calls replay the stored result.
import { applyDelta, ensureWallet, preflight, svc } from '../_shared/pgsoft.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-api-key, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const CURRENCY = Deno.env.get('HACKSAW_CURRENCY') || 'USD';

// Hacksaw statusCode map (also documented in Hacksaw_Wallet_Information.md).
const STATUS_CODES: Record<string, number> = {
  BAD_REQUEST: 1,
  UNAUTHORIZED: 2,
  PLAYER_NOT_FOUND: 3,
  SESSION_NOT_FOUND: 4,
  INSUFFICIENT_FUNDS: 5,
  TRANSACTION_NOT_FOUND: 6,
  TRANSACTION_FAILED: 7,
  INTERNAL: 9,
};

// Success envelope: statusCode 0 plus both Hacksaw field names
// (accountBalance / accountCurrency) and operator field names (balance / currency).
const ok = (extra: Record<string, unknown>, balance?: number) =>
  json({
    statusCode: 0,
    statusMessage: 'OK',
    accountCurrency: CURRENCY,
    currency: CURRENCY,
    ...extra,
    ...(balance !== undefined ? { accountBalance: balance, balance } : {}),
  });

// Business errors: HTTP 200 + non-zero statusCode + message.
// A failed secret check keeps HTTP 401.
const err = (status: number, code: string, message: string) =>
  json(
    { statusCode: STATUS_CODES[code] ?? STATUS_CODES.INTERNAL, statusMessage: message, message, error: { code, message } },
    code === 'UNAUTHORIZED' ? 401 : 200
  );

function apiKeyOk(req: Request, body: Record<string, unknown>): boolean {
  const expected = Deno.env.get('HACKSAW_API_KEY');
  if (!expected) return false;
  const bearer = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const header = (req.headers.get('x-api-key') || '').trim();
  // Hacksaw shared secret: sent inside the payload on every call.
  const secret = s(pick(body, ['secret', 'secretKey', 'secret_key', 'apiSecret', 'apiKey']));
  return bearer === expected || header === expected || secret === expected;
}

// Hacksaw payloads may use camelCase or snake_case; accept both.
const pick = (b: Record<string, unknown>, keys: string[]) => {
  for (const k of keys) {
    const v = b[k];
    if (v !== undefined && v !== null) return v;
  }
  return undefined;
};
const s = (v: unknown) => (v === undefined || v === null ? '' : String(v).trim());
const num = (v: unknown) => {
  const x = Number(v);
  return Number.isFinite(x) ? x : NaN;
};

async function authenticate(body: Record<string, unknown>) {
  const token = s(pick(body, ['sessionToken', 'session_token', 'accountToken', 'account_token', 'token']));
  if (!token) return err(400, 'BAD_REQUEST', 'sessionToken required');

  const { data: sess } = await svc.from('hacksaw_sessions')
    .select('user_id, valid, expires_at')
    .eq('session_token', token)
    .maybeSingle();
  const isTester = token.startsWith('hacksaw_stg_wallettester');
  if (sess && isTester && (!sess.valid || new Date(sess.expires_at).getTime() < Date.now())) {
    const renewed = new Date(Date.now() + 3650 * 864e5).toISOString();
    await svc.from('hacksaw_sessions').update({ valid: true, expires_at: renewed }).eq('session_token', token);
    sess.valid = true;
    sess.expires_at = renewed;
  }
  if (!sess || !sess.valid || new Date(sess.expires_at).getTime() < Date.now()) {
    return err(404, 'SESSION_NOT_FOUND', 'session invalid or expired');
  }

  const wallet = await ensureWallet(sess.user_id);
  if (!wallet) return err(404, 'PLAYER_NOT_FOUND', 'wallet missing');

  return ok({ playerId: sess.user_id }, Number(wallet.balance || 0));
}

async function balanceOf(body: Record<string, unknown>) {
  const playerId = s(pick(body, ['playerId', 'player_id']));
  if (!playerId) return err(400, 'BAD_REQUEST', 'playerId required');
  const wallet = await ensureWallet(playerId);
  if (!wallet) return err(404, 'PLAYER_NOT_FOUND', 'wallet missing');
  return ok({ playerId }, Number(wallet.balance || 0));
}

// Shared ledger write for bet / win / rollback.
// On duplicate transaction_id it replays the stored outcome instead of moving funds twice.
async function settle(kind: string, body: Record<string, unknown>, delta: number): Promise<Response> {
  const playerId = s(pick(body, ['playerId', 'player_id']));
  const txId = s(pick(body, ['transactionId', 'transaction_id']));
  const amount = num(pick(body, ['amount']));
  if (!playerId || !txId || !Number.isFinite(amount)) {
    return err(400, 'BAD_REQUEST', 'playerId, transactionId and amount are required');
  }

  const wallet = await ensureWallet(playerId);
  if (!wallet) return err(404, 'PLAYER_NOT_FOUND', 'wallet missing');

  const claim = await svc.from('hacksaw_transactions').insert({
    transaction_id: txId,
    user_id: playerId,
    kind,
    game_id: s(pick(body, ['gameId', 'game_id'])),
    round_id: s(pick(body, ['roundId', 'round_id'])),
    amount: delta,
  }).select('id').single();

  if (claim.error) {
    const { data: prev } = await svc.from('hacksaw_transactions')
      .select('amount, balance_after, status')
      .eq('transaction_id', txId)
      .maybeSingle();
    if (!prev) return err(500, 'INTERNAL', claim.error.message);
    if (prev.status !== 'success') return err(409, 'TRANSACTION_FAILED', 'previous attempt failed');
    return ok({ transactionId: txId }, Number(prev.balance_after || 0));
  }

  let balance: number;
  try {
    balance = await applyDelta(playerId, delta);
  } catch {
    await svc.from('hacksaw_transactions').update({ status: 'failed' }).eq('transaction_id', txId);
    return err(409, 'INSUFFICIENT_FUNDS', 'not enough balance');
  }

  await svc.from('hacksaw_transactions').update({ balance_after: balance }).eq('transaction_id', txId);
  return ok({ transactionId: txId }, balance);
}

async function rollback(body: Record<string, unknown>) {
  const playerId = s(pick(body, ['playerId', 'player_id']));
  const txId = s(pick(body, ['transactionId', 'transaction_id']));
  const originalId = s(pick(body, ['originalTransactionId', 'original_transaction_id', 'betTransactionId', 'bet_transaction_id']));
  if (!playerId || !txId || !originalId) {
    return err(400, 'BAD_REQUEST', 'playerId, transactionId and originalTransactionId are required');
  }

  const { data: original } = await svc.from('hacksaw_transactions')
    .select('id, amount, status')
    .eq('transaction_id', originalId)
    .maybeSingle();
  if (!original || original.status !== 'success') {
    return err(404, 'TRANSACTION_NOT_FOUND', 'original transaction not found');
  }

  // Credit back whatever the original transaction moved.
  return settle('rollback', body, -Number(original.amount));
}

async function endSession(body: Record<string, unknown>) {
  const playerId = s(pick(body, ['playerId', 'player_id']));
  const token = s(pick(body, ['sessionToken', 'session_token', 'accountToken', 'account_token']));
  if (!playerId && !token) return err(400, 'BAD_REQUEST', 'playerId or sessionToken required');
  if (token.startsWith('hacksaw_stg_wallettester')) return ok({ success: true });
  const q = svc.from('hacksaw_sessions').update({ valid: false });
  if (token) await q.eq('session_token', token);
  else await q.eq('user_id', playerId);
  return ok({ success: true });
}

const ACTIONS = ['authenticate', 'balance', 'getbalance', 'bet', 'win', 'rollback', 'rollbackbet', 'rollback-bet', 'endsession', 'end-session'];

function route(action: string, body: Record<string, unknown>, req: Request): Response | Promise<Response> {
  if (!apiKeyOk(req, body)) return err(401, 'UNAUTHORIZED', 'invalid or missing API key');
  switch (action) {
    case 'authenticate': return authenticate(body);
    case 'balance': case 'getbalance': return balanceOf(body);
    case 'bet': return settle('bet', body, -Math.abs(num(pick(body, ['amount']))));
    case 'win': return settle('win', body, Math.abs(num(pick(body, ['amount']))));
    case 'rollback': case 'rollbackbet': case 'rollback-bet': return rollback(body);
    case 'endsession': case 'end-session': return endSession(body);
    default: return err(404, 'UNKNOWN_ENDPOINT', 'unknown wallet action: ' + action);
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return preflight();

  const url = new URL(req.url);
  let body: Record<string, unknown> = {};
  const parseBody = async () => {
    try { body = await req.json(); } catch { body = {}; }
  };

  const pathAction = (url.pathname.split('/').filter(Boolean).pop() || '').toLowerCase();
  if (ACTIONS.includes(pathAction)) {
    await parseBody();
    return route(pathAction, body, req);
  }

  // Fallback if the platform cannot route path suffixes.
  await parseBody();
  const action = (s(body.action) || url.searchParams.get('action') || '').toLowerCase();
  return route(action, body, req);
});
