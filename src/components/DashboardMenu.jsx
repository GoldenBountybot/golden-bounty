import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet, Crown, Layers, Lock, ArrowLeftRight, Shield, ArrowDownToLine, ArrowUpFromLine,
  History, Gift, RotateCcw, Users, Sparkles, Headphones, ArrowRightLeft, ChevronRight,
} from 'lucide-react';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useLanguage } from '@/lib/LanguageContext';

// Same dropdown look as the Profile menu, listing the dashboard tabs plus every
// Profile menu entry.
export default function DashboardMenu({ tab, goTab, onClose, user }) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const items = [
    { id: 'stack', label: t('Stack'), Icon: Layers, isTab: true, active: tab === 'stack' },
    { id: 'vip', label: t('VIP'), Icon: Crown, isTab: true, active: tab === 'vip' },
    { id: 'wallet', label: t('Wallet'), Icon: Wallet, to: '/wallet' },
    { id: 'paypin', label: t('Pay Pin'), Icon: Lock, isTab: true, active: tab === 'paypin' },
    { id: 'swap', label: t('Swap'), Icon: ArrowLeftRight, to: '/swap' },
    ...(user?.role !== 'agent' && user?.role !== 'admin'
      ? [{ id: 'agents', label: t('Agents'), Icon: Shield, to: '/agents' }]
      : []),
    ...(user?.role === 'agent' || user?.role === 'admin'
      ? [{ id: 'agent', label: t('Agent Panel'), Icon: Shield, to: '/agent' }]
      : []),
    ...(user?.role === 'admin'
      ? [{ id: 'admin', label: t('Admin Panel'), Icon: Shield, to: '/admin' }]
      : []),
    { id: 'deposit', label: t('Deposit'), Icon: ArrowDownToLine, to: '/pay', color: '#34d399' },
    { id: 'withdraw', label: t('Withdraw'), Icon: ArrowUpFromLine, to: '/withdraw', color: '#f87171' },
    { id: 'history', label: t('History'), Icon: History, to: '/history' },
    { id: 'bonus', label: t('Bonus'), Icon: Gift, to: '/bonus' },
    { id: 'cashback', label: t('Cashback'), Icon: RotateCcw, to: '/profile?view=cashback', color: '#34d399' },
    { id: 'referrals', label: t('Referrals'), Icon: Users, to: '/referrals' },
    { id: 'events', label: t('Events'), Icon: Sparkles, to: '/events' },
    { id: 'support', label: t('Support 7/24'), Icon: Headphones, to: '/live-support', color: '#34d399' },
    { id: 'migrate', label: t('Bind Old Account'), Icon: ArrowRightLeft, to: '/migrate' },
  ];

  const hoverClass = 'transition-all duration-200 active:scale-[0.98] hover:-translate-y-0.5';

  return (
    <div
      className="absolute left-4 top-full mt-1 z-40 w-[280px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-3xl p-2.5 flex flex-col gap-1.5"
      style={{
        border: '1px solid rgba(212,175,55,0.35)',
        background: 'rgba(10,10,10,0.82)',
        backdropFilter: 'blur(22px)',
        WebkitBackdropFilter: 'blur(22px)',
        boxShadow: '0 24px 60px rgba(0,0,0,0.75), 0 0 30px rgba(212,175,55,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
        animation: 'dashFadeIn 220ms ease both',
      }}
    >
      {items.map((item) => {
        const color = item.color || '#D4AF37';
        const baseStyle = {
          background: item.active
            ? 'linear-gradient(135deg, rgba(255,215,0,0.14), rgba(212,175,55,0.06), rgba(20,20,20,0.6))'
            : 'linear-gradient(135deg, rgba(26,26,26,0.9), rgba(16,16,16,0.85))',
          border: `1px solid ${item.active ? 'rgba(255,215,0,0.55)' : 'rgba(212,175,55,0.2)'}`,
          boxShadow: item.active
            ? '0 0 18px rgba(255,215,0,0.28), 0 6px 18px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)'
            : '0 4px 14px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)',
        };
        const Inner = (
          <>
            <div
              className="flex items-center justify-center w-9 h-9 rounded-xl shrink-0 transition-all"
              style={{
                background: item.active
                  ? 'linear-gradient(135deg, rgba(255,215,0,0.22), rgba(212,175,55,0.12))'
                  : 'rgba(255,255,255,0.04)',
                border: `1px solid ${item.active ? 'rgba(255,215,0,0.5)' : 'rgba(212,175,55,0.22)'}`,
                boxShadow: item.active ? '0 0 12px rgba(255,215,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)' : 'inset 0 1px 0 rgba(255,255,255,0.04)',
              }}
            >
              <item.Icon className="w-4 h-4" style={{ color, filter: item.active ? 'drop-shadow(0 0 5px rgba(255,215,0,0.6))' : 'none' }} />
            </div>
            <span className="flex-1 text-[13px] font-semibold tracking-tight" style={{ color: item.active ? '#fff' : 'rgba(255,255,255,0.92)' }}>
              {item.label}
            </span>
            <ChevronRight className="w-4 h-4 shrink-0 transition-transform" style={{ color: item.active ? '#FFD700' : 'rgba(212,175,55,0.55)' }} />
          </>
        );

        return item.isTab ? (
          <button
            key={item.id}
            onClick={() => { goTab(item.id); onClose(); }}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl w-full text-left ${hoverClass}`}
            style={baseStyle}
          >
            {Inner}
          </button>
        ) : (
          <Link
            key={item.id}
            to={item.to}
            onClick={onClose}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl ${hoverClass}`}
            style={baseStyle}
          >
            {Inner}
          </Link>
        );
      })}
      <div className="mt-1 px-1 pt-2" style={{ borderTop: '1px solid rgba(212,175,55,0.15)' }}>
        <LanguageSwitcher variant="compact" />
      </div>
    </div>
  );
}
