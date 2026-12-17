import React from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet, Gamepad2, ArrowDownToLine, ArrowUpFromLine, Gift, RotateCcw, Users, Sparkles, History,
} from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

const activeStyle = {
  background: 'linear-gradient(135deg, #FFD700, #C89B3C)',
  color: '#1a1408',
  boxShadow: '0 6px 18px rgba(212,175,55,0.4)',
};
const idleStyle = {
  border: '1px solid rgba(212,175,55,0.25)',
  background: 'rgba(255,255,255,0.03)',
  color: '#D4AF37',
};

// Profile page actions: the Wallet / Games tabs plus every quick action,
// arranged 3 per row (9 buttons).
export default function ProfileQuickActions({ tab, setTab, onCashback }) {
  const { t } = useLanguage();

  const tabs = [
    { id: 'wallet', label: t('Wallet'), Icon: Wallet },
    { id: 'games', label: t('Games'), Icon: Gamepad2 },
  ];

  const links = [
    { label: t('Deposit'), Icon: ArrowDownToLine, to: '/pay' },
    { label: t('Withdraw'), Icon: ArrowUpFromLine, to: '/withdraw' },
    { label: t('Bonus'), Icon: Gift, to: '/bonus' },
    { label: t('Cashback'), Icon: RotateCcw, onClick: onCashback },
    { label: t('Referrals'), Icon: Users, to: '/referrals' },
    { label: t('Events'), Icon: Sparkles, to: '/events' },
    { label: t('History'), Icon: History, to: '/history' },
  ];

  const cls = 'flex items-center justify-center gap-1.5 px-2 py-3 rounded-[14px] text-[13px] font-bold transition-all active:scale-95';

  return (
    <div className="grid grid-cols-3 gap-2.5" style={{ animation: 'dashFadeIn 400ms ease both' }}>
      {tabs.map((tb) => (
        <button
          key={tb.id}
          onClick={() => setTab(tb.id)}
          className={cls}
          style={tab === tb.id ? activeStyle : idleStyle}
        >
          <tb.Icon className="w-4 h-4 shrink-0" />
          <span className="truncate">{tb.label}</span>
        </button>
      ))}

      {links.map((item) => {
        const Inner = (
          <>
            <item.Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </>
        );
        return item.to ? (
          <Link key={item.label} to={item.to} className={cls} style={idleStyle}>{Inner}</Link>
        ) : (
          <button key={item.label} onClick={item.onClick} className={cls} style={idleStyle}>{Inner}</button>
        );
      })}
    </div>
  );
}
