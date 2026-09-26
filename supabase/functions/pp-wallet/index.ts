// Provider platform runtime wallet — called by OUR hosted game page
// (/provider-game) while a PARTNER player plays one of our games. Money lives in
// the partner's wallet: every bet / win / rollback is forwarded to the partner's
// wallet endpoint (per-partner config in pp_partners). When wallet_url = 'mock'
// a built-in test wallet (pp_sessions.mock_balance) is used so the full flow can
// be tested before a real partner is connected.
//   POST { action: 'session' | 'balance' | 'bet' | 'win' | 'rollback', session_token, ... }
// Round outcomes are decided SERVER-SIDE (same security model as beginRound /
// settleBet): the bet debits immediately, the win is pre-decided from RTP and
// stored in pp_rounds. 'fixed' games credit the stored win, 'cap' games credit
// min(client win, stored cap) — the client can never inflate a win.
// verify_jwt is disabled on this function — auth is the pp-launch session token.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const SB_URL = Deno.env.get('SUPABASE_URL');
const svc = createClient(SB_URL, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

// ── Provider game registry (mirror of base44/shared/gameRegistry.ts) ──
const GAME_REGISTRY: Record<string, { settleMode: 'fixed' | 'cap' }> = {
  fullhouse: { settleMode: 'fixed' },
  'big-brown': { settleMode: 'cap' },
  'crown-coins': { settleMode: 'fixed' },
  plinko: { settleMode: 'fixed' },
  mines: { settleMode: 'cap' },
  'hi-lo': { settleMode: 'cap' },
  'rocket-crash': { settleMode: 'cap' },
  thimbles: { settleMode: 'cap' },
};

const MAX_WIN_MULT = 5000;
const MAX_WIN_PER_ROUND = 50000;
const ROUND_TTL_MS = 60 * 60 * 1000; // 1 hour to settle

// ── Round outcome decision (mirror of base44/shared/roundLogic.ts) ──
function decideOutcome(rtp: number, betAmount: number, gameId: string) {
  const rtpFrac = Math.max(0, Math.min(1, rtp / 100));

  // Plinko: the server picks an actual bucket so the ball always lands on a
  // real multiplier (owner-specified distribution).
  if (gameId === 'plinko') {
    const BUCKETS = [0.1, 2, 5, 10, 25, 50, 100];
    const WEIGHTS = [66.4, 25, 6, 2, 0.4, 0.5, 0.1];
    const totalW = WEIGHTS.reduce((a, b) => a + b, 0);
    let r2 = Math.random() * totalW;
    let mult = BUCKETS[0];
    for (let i = 0; i < BUCKETS.length; i++) {
      r2 -= WEIGHTS[i];
      if (r2 <= 0) { mult = BUCKETS[i]; break; }
    }
    mult = Math.min(mult, MAX_WIN_MULT);
    const winAmount = Math.round(mult * betAmount * 100) / 100;
    return { isWin: mult > 1, winAmount, multiplier: mult };
  }

  // Thimbles: server decides win/loss by RTP; on win the cap (3x) always covers
  // the client's fixed 2.88x / 1.44x payout.
  if (gameId === 'thimbles') {
    const winChance = rtpFrac * 0.4;
    if (Math.random() >= winChance) return { isWin: false, winAmount: 0, multiplier: 0 };
    const mult = 3;
    const winAmount = Math.round(mult * Math.max(betAmount, 0.01) * 100) / 100;
    return { isWin: true, winAmount, multiplier: mult };
  }

  // Big Brown: symbol-value payouts (cap mode); the cap is bet x 5000 so normal
  // paytable wins are never limited but still bounded.
  if (gameId === 'big-brown') {
    const winChance = rtpFrac * 0.30;
    if (Math.random() >= winChance) return { isWin: false, winAmount: 0, multiplier: 0 };
    const cap = Math.min(betAmount * 5000, MAX_WIN_MULT * betAmount, MAX_WIN_PER_ROUND);
    const winAmount = Math.round(cap * 100) / 100;
    return { isWin: true, winAmount, multiplier: winAmount / Math.max(betAmount, 0.01) };
  }

  // All other provider games: continuous multiplier distribution.
  const winChanceMult = gameId === 'fullhouse' ? 0.24
    : (gameId === 'hi-lo' ? 0.92 : (gameId === 'mines' ? 0.82 : 0.15));
  const isWin = Math.random() < rtpFrac * winChanceMult;
  if (!isWin) {
    // HiLo (cap mode): the cap must be at least the bet so collecting without
    // guessing returns the full bet (mirror of roundLogic).
    if (gameId === 'hi-lo') {
      const cap = Math.round(Math.max(betAmount, 0.01) * 100) / 100;
      return { isWin: false, winAmount: cap, multiplier: 0 };
    }
    return { isWin: false, winAmount: 0, multiplier: 0 };
  }

  const r = Math.random();
  let multiplier;
  if (r < 0.85) multiplier = 1.5 + Math.random() * 2.5;
  else if (r < 0.96) multiplier = 4 + Math.random() * 16;
  else if (r < 0.995) multiplier = 20 + Math.random() * 80;
  else multiplier = 100 + Math.random() * 400;
  multiplier = Math.min(multiplier, MAX_WIN_MULT);
  let winAmount = Math.round(multiplier * betAmount * 100) / 100;
  winAmount = Math.min(winAmount, MAX_WIN_PER_ROUND);
  return { isWin: true, winAmount, multiplier };
}

async function loadContext(sessionToken: string) {
  const { data: session } = await svc.from('pp_sessions')
    .select('*, pp_partners!inner(*)')
    .eq('session_token', sessionToken)
    .maybeSingle();
  if (!session || session.valid === false) return { error: 'invalid-session' as const };
  if (new Date(session.expires_at) <= new Date()) return { error: 'session-expired' as const };
  const partner = session.pp_partners;
  if (!partner || partner.status !== 'active') return { error: 'partner-disabled' as const };
  return { session, partner };
}

// Forward a wallet operation to the partner's wallet endpoint (or the built-in
// mock wallet). Returns { balance } or { error }.
async function partnerWallet(partner: any, session: any, action: string, amount: number, txId: string) {
  if (partner.wallet_url === 'mock') {
    const cur = Number(session.mock_balance ?? 0);
    if (action === 'bet') {
      if (cur < amount) return { error: 'insufficient_funds' as const };
      const nb = Math.round((cur - amount) * 100) / 100;
      await svc.from('pp_sessions').update({ mock_balance: nb }).eq('id', session.id);
      return { balance: nb };
    }
    const nb = Math.round((cur + amount) * 100) / 100;
    await svc.from('pp_sessions').update({ mock_balance: nb }).eq('id', session.id);
    return { balance: nb };
  }
  if (!partner.wallet_url) return { error: 'partner-wallet-not-configured' as const };
  const r = await fetch(partner.wallet_url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + (partner.wallet_token || ''),
    },
    body: JSON.stringify({
      action,
      player_id: session.external_player_id,
      tx_id: txId,
      amount,
      currency: session.currency,
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.ok === false) return { error: (j.error || 'partner-' + action + '-failed') as string };
  return { balance: Number(j.balance ?? 0) };
}

async function logTx(partnerId: string, sessionId: string, txId: string, kind: string, amount: number, balanceAfter: number | null) {
  await svc.from('pp_transactions').insert({
    partner_id: partnerId, session_id: sessionId, tx_id: txId, kind, amount, balance_after: balanceAfter,
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || '');
    const sessionToken = String(body.session_token || '');
    if (!action || !sessionToken) return json({ ok: false, error: 'missing-params' }, 400);

    const ctx = await loadContext(sessionToken);
    if ('error' in ctx) return json({ ok: false, error: ctx.error }, 401);
    const { session, partner } = ctx;

    // ── session: validate the launch ──
    if (action === 'session') {
      return json({
        ok: true,
        game_id: session.game_id,
        currency: session.currency,
        player_id: session.external_player_id,
      });
    }

    // ── balance ──
    if (action === 'balance') {
      const w = await partnerWallet(partner, session, 'getbalance', 0, crypto.randomUUID());
      if ('error' in w) return json({ ok: false, error: w.error }, 502);
      await svc.from('pp_sessions').update({ balance: w.balance }).eq('id', session.id);
      return json({ ok: true, balance: w.balance, currency: session.currency });
    }

    // ── bet: debit the partner wallet + pre-decide the round outcome ──
    if (action === 'bet') {
      const gameId = String(body.game_id || '');
      if (gameId !== session.game_id) return json({ ok: false, error: 'game-mismatch' }, 400);
      const cfg = GAME_REGISTRY[gameId];
      if (!cfg) return json({ ok: false, error: 'unknown-game' }, 400);
      const bet = Number(body.bet_amount ?? 0);
      if (!isFinite(bet) || bet <= 0) return json({ ok: false, error: 'invalid-params' }, 400);
      if (bet < Number(partner.min_bet) || bet > Number(partner.max_bet)) {
        return json({ ok: false, error: 'bet-out-of-range' }, 400);
      }

      const outcome = decideOutcome(Number(partner.rtp ?? 50), bet, gameId);
      const txId = crypto.randomUUID();
      const w = await partnerWallet(partner, session, 'bet', bet, txId);
      if ('error' in w) return json({ ok: false, error: w.error }, 402);

      const roundToken = crypto.randomUUID().replace(/-/g, '');
      const { error: roundErr } = await svc.from('pp_rounds').insert({
        session_id: session.id,
        round_token: roundToken,
        game_id: gameId,
        bet_amount: bet,
        settle_mode: cfg.settleMode,
        win_amount: outcome.winAmount,
        status: 'pending',
        expires_at: new Date(Date.now() + ROUND_TTL_MS).toISOString(),
      });
      if (roundErr) {
        // Round could not be stored — roll the debit back so money is never lost.
        await partnerWallet(partner, session, 'rollback', bet, crypto.randomUUID());
        return json({ ok: false, error: 'round-create-failed' }, 500);
      }
      await logTx(partner.id, session.id, txId, 'bet', bet, w.balance);

      return json({
        ok: true,
        round_token: roundToken,
        is_win: outcome.isWin,
        win_amount: outcome.winAmount,
        balance: w.balance,
        settle_mode: cfg.settleMode,
      });
    }

    // ── win: settle a round and credit the partner wallet ──
    if (action === 'win') {
      const roundToken = String(body.round_token || '');
      if (!roundToken) return json({ ok: false, error: 'missing-round-token' }, 400);

      // Atomic claim: only one concurrent settle can win.
      const { data: round } = await svc.from('pp_rounds')
        .update({ status: 'settled', settled_at: new Date().toISOString() })
        .eq('round_token', roundToken)
        .eq('status', 'pending')
        .select()
        .maybeSingle();
      if (!round) return json({ ok: false, error: 'round-already-settled' }, 400);
      if (new Date(round.expires_at) <= new Date()) {
        await svc.from('pp_rounds').update({ status: 'expired' }).eq('id', round.id);
        return json({ ok: false, error: 'round-expired' }, 400);
      }

      const stored = Math.min(Number(round.win_amount ?? 0), MAX_WIN_PER_ROUND);
      const clientWin = Math.min(Number(body.win_amount ?? 0), MAX_WIN_PER_ROUND);
      let credit = round.settle_mode === 'cap'
        ? Math.max(0, Math.min(clientWin, stored))
        : stored;
      credit = Math.round(credit * 100) / 100;

      const txId = crypto.randomUUID();
      let balance: number;
      if (credit > 0) {
        const w = await partnerWallet(partner, session, 'win', credit, txId);
        if ('error' in w) {
          // Credit failed — release the claim so a retry can settle the round.
          await svc.from('pp_rounds').update({ status: 'pending', settled_at: null }).eq('id', round.id);
          return json({ ok: false, error: w.error }, 502);
        }
        balance = w.balance;
        await logTx(partner.id, session.id, txId, 'win', credit, balance);
      } else {
        const w = await partnerWallet(partner, session, 'getbalance', 0, crypto.randomUUID());
        balance = 'error' in w ? 0 : w.balance;
      }
      return json({ ok: true, balance, win_amount: credit, wager_remaining: 0 });
    }

    // ── rollback: refund a pending round's bet (crash recovery) ──
    if (action === 'rollback') {
      const roundToken = String(body.round_token || '');
      const { data: round } = await svc.from('pp_rounds')
        .update({ status: 'rolled_back' })
        .eq('round_token', roundToken)
        .eq('status', 'pending')
        .select()
        .maybeSingle();
      if (!round) return json({ ok: false, error: 'round-not-pending' }, 400);
      const txId = crypto.randomUUID();
      const w = await partnerWallet(partner, session, 'rollback', Number(round.bet_amount ?? 0), txId);
      if ('error' in w) {
        await svc.from('pp_rounds').update({ status: 'pending' }).eq('id', round.id);
        return json({ ok: false, error: w.error }, 502);
      }
      await logTx(partner.id, session.id, txId, 'rollback', Number(round.bet_amount ?? 0), w.balance);
      return json({ ok: true, balance: w.balance });
    }

    return json({ ok: false, error: 'unknown-action' }, 400);
  } catch (e) {
    return json({ ok: false, error: String(e?.message || e) }, 500);
  }
});
