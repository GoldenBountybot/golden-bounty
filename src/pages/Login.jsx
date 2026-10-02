import React, { useState } from 'react';
import { Loader2, Send, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/api/supabaseClient';
import TelegramSignIn from '@/components/auth/TelegramSignIn';

// Login: email/password for browser testing + Telegram for Mini App players.
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const safeReturn = () => {
    const params = new URLSearchParams(window.location.search);
    const returnTo = params.get('returnTo');
    return returnTo && returnTo.startsWith('/') ? returnTo : '/';
  };

  const handleSignedIn = (data) => {
    window.location.href = data?.is_new_user ? '/promo-welcome' : safeReturn();
  };

  const signInWithEmail = async (e) => {
    e.preventDefault();
    if (status === 'loading') return;
    setStatus('loading');
    setError('');
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (err) {
      setError(err.message === 'Invalid login credentials' ? 'Invalid email or password' : err.message);
      setStatus('idle');
      return;
    }
    window.location.href = safeReturn();
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-6 bg-[#0b0805] py-10">
      <img
        src="https://cdn.jsdelivr.net/gh/GoldenBountybot/golden-bounty-assets@main/b44/c39869f00_file_000000003b6c821193c37e7c968d77f2.png"
        alt="Golden Bounty"
        className="w-24 h-24 object-contain mb-4"
      />
      <h1 className="font-cinzel text-2xl font-bold text-[#d4af37] mb-1">GOLDEN BOUNTY</h1>
      <p className="text-[#f5e6c8]/50 text-xs tracking-[0.3em] uppercase mb-8">Play · Stake · Earn</p>

      <form onSubmit={signInWithEmail} className="w-full max-w-sm space-y-3">
        <div className="flex items-center gap-2 rounded-xl px-4 py-3" style={{ border: '1px solid rgba(214,178,98,0.35)', background: 'rgba(20,18,15,0.6)' }}>
          <Mail className="w-4 h-4 text-[#d4af37]/70" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            autoComplete="email"
            required
            className="w-full bg-transparent outline-none text-sm text-[#f5e6c8] placeholder:text-[#f5e6c8]/35"
          />
        </div>
        <div className="flex items-center gap-2 rounded-xl px-4 py-3" style={{ border: '1px solid rgba(214,178,98,0.35)', background: 'rgba(20,18,15,0.6)' }}>
          <Lock className="w-4 h-4 text-[#d4af37]/70" />
          <input
            type={showPw ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
            required
            className="w-full bg-transparent outline-none text-sm text-[#f5e6c8] placeholder:text-[#f5e6c8]/35"
          />
          <button type="button" onClick={() => setShowPw(!showPw)} className="text-[#f5e6c8]/50" aria-label="Toggle password visibility">
            {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {error ? <p className="text-red-400 text-xs text-center">{error}</p> : null}
        <button
          type="submit"
          disabled={status === 'loading'}
          className="dash-btn-gold w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {status === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {status === 'loading' ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <div className="w-full max-w-sm flex items-center gap-3 my-6">
        <span className="flex-1 h-px bg-[#d4af37]/20" />
        <span className="text-[#f5e6c8]/40 text-xs uppercase tracking-widest">or</span>
        <span className="flex-1 h-px bg-[#d4af37]/20" />
      </div>

      <TelegramSignIn onSignedIn={handleSignedIn} />
    </div>
  );
}