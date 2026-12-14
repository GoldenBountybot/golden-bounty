import { setSession } from '@/api/supabaseAuth';
import { tgInitData, tgUserId } from '@/lib/telegram';

// The Telegram bot is the only way in. The backend verifies Telegram's signed
// launch data and returns the player's session - no email or password.
export async function telegramSignIn() {
  const initData = tgInitData();
  if (!initData) throw new Error('Open the app from the Golden Bounty bot to sign in');
  const res = await fetch('/api/auth/telegram', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ initData }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(payload.error || payload.message || 'Sign in failed');
  await setSession(payload.session);
  try {
    const id = tgUserId();
    if (id) localStorage.setItem('gb_tg_uid', id);
  } catch (e) { /* private mode */ }
  return payload;
}
