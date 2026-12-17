import React from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Users, Sparkles, Gift, ArrowDownToLine, ArrowUpFromLine, History } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

// Same look as the Wallet / Games tabs on the Profile page.
const tileStyle = {
  border: '1px solid rgba(212,175,55,0.25)',
  background: 'rgba(255,255,255,0.03)',
  color: '#D4AF37',
};

// Action buttons shown at the bottom of the Profile page.
export default function ProfileQuickActions({ onCashback }) {
  const { t } = useLanguage();

  const items = [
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
    <div className="grid grid-cols-3 gap-3" style={{ animation: 'dashFadeIn 400ms ease both' }}>
      {items.map((item) => {
        const Inner = (
          <>
            <item.Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{item.label}</span>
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
