import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, FlaskConical, Gift, Wallet, ChevronDown, MoreVertical } from 'lucide-react';
import FadeImage from '@/components/FadeImage';
import NotificationBell from '@/components/NotificationBell';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import GamoraCrown from '@/components/home/GamoraCrown';

const GOLD = '#f3cf7a';

const ICON_BTN = {
  border: '1px solid rgba(243,207,122,0.45)',
  background: 'linear-gradient(135deg, rgba(48,10,72,0.92), rgba(16,3,28,0.95))',
  boxShadow: '0 2px 10px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,225,150,0.16)',
};

const PANEL = {
  border: '1px solid rgba(243,207,122,0.5)',
  background: 'linear-gradient(180deg, rgba(30,6,50,0.98), rgba(12,2,22,0.99))',
  boxShadow: '0 16px 40px rgba(0,0,0,0.75), 0 0 22px rgba(180,30,255,0.22)',
};

const MENU_LINKS = [
  ['Dashboard', '/dashboard'],
  ['History', '/history'],
  ['Airdrop', '/airdrop'],
  ['Live Support', '/live-support'],
  ['Profile', '/profile'],
];

// Royal-purple header: crown + GAMORA wordmark centred, Close / DEMO on the
// left, notifications / language / menu on the right, AIRDROP and the wallet
// balance on the row underneath.
export default function HomeHeader({ t, balance, demoMode, setDemoMode, toast, topInset }) {
  const navigate = useNavigate();
  const [menu, setMenu] = useState(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setMenu(null);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('touchstart', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('touchstart', close);
    };
  }, [menu]);

  const closeApp = () => {
    const tg = typeof window !== 'undefined' ? window.Telegram && window.Telegram.WebApp : null;
    if (tg && typeof tg.close === 'function') {
      tg.close();
      return;
    }
    navigate(-1);
  };

  const toggleDemo = () => {
    const next = !demoMode;
    setDemoMode(next);
    toast({
      title: next ? t('Demo Mode ON · $1000 practice balance') : t('Demo Mode OFF · real balance restored'),
      style: {
        background: '#150329',
        border: '1px solid rgba(243,207,122,0.7)',
        color: '#f5c542',
        fontFamily: 'Rye, Georgia, serif',
        fontWeight: 700,
        boxShadow: '0 4px 18px rgba(0,0,0,0.8), 0 0 12px rgba(214,178,98,0.3)',
        textShadow: '0 1px 2px rgba(0,0,0,0.9)',
      },
    });
  };

  return (
    <header
      className="sticky top-0 z-20"
      style={{
        paddingTop: topInset,
        background:
          'linear-gradient(180deg, rgba(34,6,58,0.96) 0%, rgba(22,3,38,0.86) 56%, rgba(14,2,24,0.38) 100%)',
        borderBottom: '1px solid rgba(243,207,122,0.22)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <div ref={wrapRef} className="relative px-3">
        {/* Close / DEMO — notifications / language / menu */}
        <div className="relative z-20 flex items-start justify-between">
          <div className="flex items-center gap-1.5 pt-1.5">
            <button
              onClick={closeApp}
              aria-label="Close"
              className="flex items-center gap-1 pl-1 pr-2 py-1 rounded-full transition-all active:scale-95"
              style={ICON_BTN}
            >
              <X className="w-3 h-3" style={{ color: GOLD }} />
              <span className="text-[9px] font-bold uppercase tracking-[0.1em]" style={{ color: GOLD }}>
                {t('Close')}
              </span>
            </button>
            <button
              onClick={toggleDemo}
              aria-label="Demo mode"
              className="flex items-center gap-1 pl-1.5 pr-2.5 py-1 rounded-full transition-all active:scale-95"
              style={
                demoMode
                  ? {
                      border: '1px solid rgba(74,222,128,0.65)',
                      background: 'linear-gradient(135deg, rgba(6,78,59,0.92), rgba(2,44,31,0.95))',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.55), 0 0 10px rgba(52,211,153,0.22)',
                    }
                  : ICON_BTN
              }
            >
              <FlaskConical className="w-3 h-3" style={{ color: demoMode ? '#6ee7b7' : GOLD }} />
              <span
                className="text-[9px] font-black uppercase tracking-[0.14em]"
                style={{ color: demoMode ? '#6ee7b7' : GOLD }}
              >
                Demo
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1 pt-1.5">
            <NotificationBell />
            <button
              onClick={() => setMenu(menu === 'lang' ? null : 'lang')}
              aria-label="Language"
              className="flex items-center justify-center w-7 h-7 rounded-full transition-all active:scale-95"
              style={ICON_BTN}
            >
              <ChevronDown className="w-4 h-4" style={{ color: GOLD }} />
            </button>
            <button
              onClick={() => setMenu(menu === 'links' ? null : 'links')}
              aria-label="Menu"
              className="flex items-center justify-center w-7 h-7 rounded-full transition-all active:scale-95"
              style={ICON_BTN}
            >
              <MoreVertical className="w-4 h-4" style={{ color: GOLD }} />
            </button>
          </div>
        </div>

        {/* Crown + GAMORA wordmark */}
        <div className="relative z-10 flex flex-col items-center -mt-6 pointer-events-none">
          <GamoraCrown
            className="w-[72px] h-[44px]"
            style={{
              filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.75)) drop-shadow(0 0 16px rgba(255,170,40,0.5))',
            }}
          />
          <FadeImage
            src="/gamora-logo.png"
            alt="Gamora"
            className="-mt-4 select-none"
            draggable={false}
            style={{
              height: 76,
              width: 'auto',
              mixBlendMode: 'screen',
              filter: 'drop-shadow(0 0 18px rgba(255,170,40,0.4))',
            }}
          />
        </div>

        {/* AIRDROP + balance */}
        <div className="relative z-20 flex items-center justify-between pb-2 -mt-2">
          <Link
            to="/airdrop"
            className="flex items-center gap-1.5 pl-1.5 pr-3 py-1.5 rounded-full transition-all active:scale-95"
            style={{
              border: '1px solid rgba(243,207,122,0.55)',
              background: 'linear-gradient(135deg, rgba(50,10,76,0.95), rgba(16,3,28,0.95))',
              boxShadow: '0 3px 10px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,225,150,0.18)',
            }}
          >
            <Gift className="w-3.5 h-3.5" style={{ color: GOLD }} />
            <span className="text-[9px] font-black uppercase tracking-[0.14em]" style={{ color: GOLD }}>
              {t('Airdrop')}
            </span>
          </Link>

          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-full transition-all active:scale-95"
            style={{
              border: demoMode ? '1px solid rgba(74,222,128,0.65)' : '1px solid rgba(243,207,122,0.55)',
              background: demoMode
                ? 'linear-gradient(135deg, rgba(6,78,59,0.92), rgba(2,44,31,0.95))'
                : 'linear-gradient(135deg, rgba(50,10,76,0.95), rgba(16,3,28,0.95))',
              boxShadow: '0 3px 10px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,225,150,0.18)',
            }}
          >
            <Wallet className="w-3.5 h-3.5" style={{ color: demoMode ? '#6ee7b7' : GOLD }} />
            <span
              className="text-xs font-black tabular-nums"
              style={{ color: demoMode ? '#6ee7b7' : GOLD }}
            >
              {'$' + balance.toFixed(2)}
            </span>
          </Link>
        </div>

        {menu === 'lang' && (
          <div className="absolute right-3 top-11 z-40 w-44 rounded-xl p-1.5" style={PANEL}>
            <LanguageSwitcher variant="compact" />
          </div>
        )}
        {menu === 'links' && (
          <div className="absolute right-3 top-11 z-40 w-40 rounded-xl overflow-hidden py-1" style={PANEL}>
            {MENU_LINKS.map((item) => (
              <Link
                key={item[1]}
                to={item[1]}
                onClick={() => setMenu(null)}
                className="block px-3 py-2 text-[12px] font-semibold transition-colors hover:bg-white/5"
                style={{ color: '#f0d69a', fontFamily: "'Cinzel', Georgia, serif" }}
              >
                {t(item[0])}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
