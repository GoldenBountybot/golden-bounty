// Hacksaw Gaming game launch (called by the app frontend).
// 1) Authenticates the app user via their Supabase JWT.
// 2) Creates a 24h session token (validated later by hacksaw-wallet /authenticate).
// 3) Returns the Hacksaw launch URL.
// Env: HACKSAW_LAUNCH_BASE (provided by Hacksaw with the API credentials),
//      HACKSAW_CURRENCY (optional, default USD), SUPABASE_ANON_KEY.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
import { ensureWallet, preflight, svc, SB_URL } from '../_shared/pgsoft.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });

const LAUNCH_BASE = Deno.env.get('HACKSAW_LAUNCH_BASE') || '';

async function authUser(req: Request) {
  const jwt = (req.headers.get('Authorization') || '').replace('Bearer ', '');
  if (!jwt) return null;
  const anon = createClient(SB_URL, Deno.env.get('SUPABASE_ANON_KEY'), { auth: { persistSession: false } });
  const { data } = await anon.auth.getUser(jwt);
  return data?.user ?? null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return preflight();
  try {
    const user = await authUser(req);
    if (!user) return json({ ok: false, reason: 'unauthorized' }, 401);

    const body = await req.json().catch(() => ({}));
    const gameId = String(body.game_id || '').trim();
    const language = String(body.language || 'en');
    if (!gameId) return json({ ok: false, reason: 'missing-game-id' });
    if (!LAUNCH_BASE) return json({ ok: false, reason: 'hacksaw-not-configured' });

    const wallet = await ensureWallet(user.id);
    if (!wallet || wallet.banned) return json({ ok: false, reason: 'account-blocked' });

    // Fresh 24h session token, validated by the /authenticate wallet callback.
    const sessionToken = crypto.randomUUID().replace(/-/g, '');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const { error } = await svc.from('hacksaw_sessions').insert({
      session_token: sessionToken,
      user_id: user.id,
      game_id: gameId,
      expires_at: expiresAt,
      valid: true,
    });
    if (error) return json({ ok: false, reason: 'session-create-failed' }, 500);

    const url = LAUNCH_BASE
      + (LAUNCH_BASE.includes('?') ? '&' : '?')
      + 'sessionToken=' + sessionToken
      + '&gameId=' + encodeURIComponent(gameId)
      + '&language=' + language
      + '&currency=' + (Deno.env.get('HACKSAW_CURRENCY') || 'USD');

    return json({ ok: true, url });
  } catch (e) {
    return json({ ok: false, reason: String(e?.message || e) }, 500);
  }
});