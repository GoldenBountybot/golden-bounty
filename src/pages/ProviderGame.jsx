import React, { useEffect, useState } from 'react';
import { SUPABASE_URL } from '@/api/supabaseClient';
import Plinko from './Plinko';
import Mines from './Mines';
import HiLo from './HiLo';
import FullHouse from './FullHouse';
import RocketCrash from './RocketCrash';
import CrownCoins from './CrownCoins';
import BigBrown from './BigBrown';
import Thimbles from './Thimbles';

// Games we serve to B2B partners (FreeSpin excluded).
const GAME_COMPONENTS = {
  plinko: Plinko,
  mines: Mines,
  'hi-lo': HiLo,
  fullhouse: FullHouse,
  'rocket-crash': RocketCrash,
  'crown-coins': CrownCoins,
  'big-brown': BigBrown,
  thimbles: Thimbles,
};

const ErrorScreen = ({ reason }) => (
  <div className='min-h-screen bg-slate-950 flex items-center justify-center p-6'>
    <div className='max-w-sm w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center'>
      <div className='text-4xl mb-3'>🔒</div>
      <h2 className='text-lg font-semibold text-white mb-2'>Session expired or invalid</h2>
      <p className='text-xs text-slate-400'>Please relaunch the game from the app you came from.</p>
      <p className='text-[10px] text-slate-600 mt-3 break-all'>{reason}</p>
    </div>
  </div>
);

// Partner (B2B) game host: a partner app launches this page with a
// sessionToken + gameId issued by the pp-launch API. The page validates the
// session, then renders the game itself. Wallet operations inside the game are
// routed to the partner's wallet by useCasinoBalance's provider mode — our own
// wallet is never touched.
export default function ProviderGame() {
  const [state, setState] = useState({ status: 'checking' });

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const sessionToken = p.get('sessionToken');
    const gameId = p.get('gameId');
    const Game = gameId ? GAME_COMPONENTS[gameId] : null;
    if (!sessionToken || !Game) {
      setState({ status: 'error', reason: 'missing-session-or-game' });
      return;
    }
    let alive = true;
    (async () => {
      try {
        const r = await fetch(SUPABASE_URL + '/functions/v1/pp-wallet', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'session', session_token: sessionToken }),
        });
        const j = await r.json().catch(() => ({}));
        if (!alive) return;
        if (!r.ok || j.ok === false) {
          setState({ status: 'error', reason: j.error || 'invalid-session' });
          return;
        }
        setState({ status: 'ready', gameId });
      } catch {
        if (alive) setState({ status: 'error', reason: 'network' });
      }
    })();
    return () => { alive = false; };
  }, []);

  // Partner apps show their own loading screen over the webview, so while the
  // session is being checked we render only a plain dark backdrop — our
  // branded loading screen never appears on this page.
  if (state.status === 'checking') return <div className='min-h-screen bg-slate-950' />;
  if (state.status === 'error') return <ErrorScreen reason={state.reason} />;
  const Game = GAME_COMPONENTS[state.gameId];
  return (
    <div className='min-h-screen bg-slate-950'>
      <Game />
    </div>
  );
}
