// Partner-facing game launch API (the entry point of our B2B provider platform).
// A partner backend calls this with their api_key to open one of OUR in-house
// games for one of their players; it returns a hosted game URL to embed in an
// iframe / webview. Mirrors how WE consume JILI / PG SOFT launch APIs.
//   POST {SUPABASE_URL}/functions/v1/pp-launch
//   { 'api_key': '...', 'player_id': 'their-player-id', 'game_id': 'mines' }
//   -> { ok: true, url: 'https://golden-bounty.com/provider-game?sessionToken=..&gameId=mines', ... }
// Sessions live 24h. Full integration guide: Partner_API_Documentation.md.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const SB_URL = Deno.env.get('SUPABASE_URL');
const svc = createClient(SB_URL, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
const APP_BASE = (Deno.env.get('PP_APP_BASE_URL') || '').replace(/\/$/, '');

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, authorization',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

export const PROVIDER_GAMES = [
  'fullhouse', 'big-brown', 'crown-coins', 'plinko', 'mines', 'hi-lo', 'rocket-crash', 'thimbles',
];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method === 'GET') return json({ ok: true, service: 'pp-launch' });
  try {
    const body = await req.json().catch(() => ({}));
    const apiKey = String(body.api_key || '');
    const playerId = String(body.player_id || '').trim();
    const gameId = String(body.game_id || '').trim();
    if (!apiKey || !playerId || !gameId) return json({ ok: false, error: 'missing-params' }, 400);
    if (!PROVIDER_GAMES.includes(gameId)) return json({ ok: false, error: 'unknown-game' }, 400);
    if (!APP_BASE) return json({ ok: false, error: 'app-base-not-configured' }, 500);

    const { data: partner } = await svc.from('pp_partners').select('*').eq('api_key', apiKey).maybeSingle();
    if (!partner || partner.status !== 'active') return json({ ok: false, error: 'unauthorized' }, 401);

    const allowed = partner.games || [];
    if (allowed.length > 0 && !allowed.includes(gameId)) {
      return json({ ok: false, error: 'game-not-allowed' }, 403);
    }

    // Fresh 24h session token; validated by pp-wallet on every game wallet call.
    const sessionToken = crypto.randomUUID().replace(/-/g, '');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const { error } = await svc.from('pp_sessions').insert({
      partner_id: partner.id,
      session_token: sessionToken,
      external_player_id: playerId,
      game_id: gameId,
      currency: partner.currency,
      mock_balance: partner.wallet_url === 'mock' ? 1000 : null,
      expires_at: expiresAt,
    });
    if (error) return json({ ok: false, error: 'session-create-failed' }, 500);

    const url = APP_BASE + '/provider-game?sessionToken=' + sessionToken + '&gameId=' + encodeURIComponent(gameId);
    return json({ ok: true, url, session_token: sessionToken, currency: partner.currency, expires_at: expiresAt });
  } catch (e) {
    return json({ ok: false, error: String(e?.message || e) }, 500);
  }
});
