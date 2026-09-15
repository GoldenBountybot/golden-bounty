import React, { useEffect, useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { isInsideTelegram, tgInitData, tgReady, tgUserId } from '@/lib/telegram';
import { invoke } from '@/api/supabaseFunctions';
import { setSession } from '@/api/supabaseAuth';

// Signs the player in with their Telegram identity. Inside Telegram this runs
// automatically; elsewhere it explains that the app opens from the bot.
export default function TelegramSignIn({ onSignedIn }) {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const signIn = async () => {
    setStatus('loading');
    setError('');
    try {
      const { data } = await invoke('telegramAuth', { initData: tgInitData() });
      await setSession(data.session);
      // Remember which Telegram account this session belongs to, so launching
      // the app from another account in the same client re-authenticates.
      try {
        const id = tgUserId();
        if (id) localStorage.setItem('gb_tg_uid', id);
      } catch { /* private mode */ }
      onSignedIn?.(data);
    } catch (e) {
      setError(e?.message || 'Sign in failed');
      setStatus('idle');
    }
  };

  useEffect(() => {
    tgReady();
    if (isInsideTelegram()) signIn();
  }, []);

  if (!isInsideTelegram()) {
    return (
      <div className="text-center space-y-3">
        <p className="text-[#f5e6c8] text-sm font-cinzel">
          Golden Bounty opens inside Telegram.
        </p>
        <p className="text-[#f5e6c8]/60 text-xs">
          Launch the app from our Telegram bot to sign in with your Telegram account.
        </p>
        <a
          href="https://t.me/GoldenBountybot"
          target="_blank"
          rel="noopener"
          className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-xl font-cinzel text-sm font-bold transition-transform active:scale-[0.98]"
          style={{
            background: 'linear-gradient(to bottom,#f5c542,#c8881e)',
            color: '#2a1a06',
            border: '1px solid rgba(214,178,98,0.7)',
            boxShadow: '0 8px 26px rgba(0,0,0,0.55), 0 0 18px rgba(214,178,98,0.25)',
          }}
        >
          <Send className="w-4 h-4" /> Open Golden Bounty Bot
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      {status === 'loading' ? (
        <div className="flex items-center gap-2 text-[#f5e6c8]">
          <Loader2 className="w-5 h-5 animate-spin text-[#d4af37]" />
          <span className="font-cinzel text-sm">Signing you in…</span>
        </div>
      ) : (
        <button onClick={signIn} className="dash-btn-gold px-6 py-3 flex items-center gap-2">
          <Send className="w-4 h-4" /> Continue with Telegram
        </button>
      )}
      {error ? <p className="text-red-400 text-xs text-center">{error}</p> : null}
    </div>
  );
}