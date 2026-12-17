import React from 'react';
import { Link } from 'react-router-dom';
import {
  RotateCcw, Users, Sparkles, Gift, ArrowDownToLine, ArrowUpFromLine,
  History, Headphones, ArrowRightLeft,
} from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

const tileStyle = {
  border: '1px solid rgba(212,175,55,0.28)',
  background: 'linear-gradient(135deg, rgba(26,26,26,0.9), rgba(16,16,16,0.85))',
  boxShadow: '0 4px 14px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)',
};

// Action buttons shown at the bottom of the Profile page.
export default function ProfileQuickActions({ onCashback }) {
  const { t } = useLanguage();

  const items = [
    { label: t('Deposit'), Icon: ArrowDownToLine, to: '/pay', color: '#34d399' },
    { label: t('Withdraw'), Icon: ArrowUpFromLine, to: '/withdraw', color: '#f87171' },
    { label: t('History'), Icon: History, to: '/history', color: '#D4AF37' },
    { label: t('Bonus'), Icon: Gift, to: '/bonus', color: '#D4AF37' },
    { label: t('Cashback'), Icon: RotateCcw, onClick: onCashback, color: '#34d399' },
    { label: t('Referrals'), Icon: Users, to: '/referrals', color: '#D4AF37' },
    { label: t('Events'), Icon: Sparkles, to: '/events', color: '#D4AF37' },
    { label: t('Support 7/24'), Icon: Headphones, to: '/live-support', color: '#34d399' },
    { label: t('Bind Old Account'), Icon: ArrowRightLeft, to: '/migrate', color: '#D4AF37' },
  ];

  const cls = 'flex items-center gap-2.5 px-3 py-3 rounded-[14px] transition-all duration-200 active:scale-[0.98]';

  return (
    <div className="grid grid-cols-2 gap-3" style={{ animation: 'dashFadeIn 400ms ease both' }}>
      {items.map((item) => {
        const Inner = (
          <>
            <span
              className="flex items-center justify-center w-9 h-9 rounded-xl shrink-0"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(212,175,55,0.22)' }}
            >
              <item.Icon className="w-4 h-4" style={{ color: item.color }} />
            </span>
            <span className="text-[12.5px] font-bold leading-tight text-left" style={{ color: 'rgba(255,255,255,0.92)' }}>
              {item.label}
            </span>
          </>
        );
        return item.to ? (
          <Link key={item.label} to={item.to} className={cls} style={tileStyle}>{Inner}</Link>
        ) : (
          <button key={item.label} onClick={item.onClick} className={cls} style={tileStyle}>{Inner}</button>
        );
      })}
    </div>
  );
}
