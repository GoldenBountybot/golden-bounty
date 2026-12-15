import React from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, Layers, Crown, User } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';
import NavLabel from '@/components/NavLabel';
import GamoraCrown from '@/components/home/GamoraCrown';

// Premium bottom bar: royal purple and gold, five tap zones with the raised 777
// button sitting in the middle. Labels stay in the app language and shrink to
// fit any cell (see NavLabel).
export default function BottomNav() {
  const { t } = useLanguage();

  const items = [
    { to: '/dashboard', label: t('Dashboard'), Icon: LayoutGrid },
    { to: '/dashboard?tab=stack', label: t('Stack'), Icon: Layers },
    { to: '/', center: true, aria: t('Play Games') },
    { to: '/dashboard?tab=vip', label: t('VIP'), Icon: Crown },
    { to: '/profile', label: t('Profile'), Icon: User },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-30">
      <div className="relative mx-auto max-w-md premium-nav">
        <div
          className="relative"
          style={{
            height: 66,
            background:
              'linear-gradient(180deg, rgba(56,11,86,0.98) 0%, rgba(26,4,42,0.99) 52%, rgba(12,1,22,1) 100%)',
            borderTop: '1px solid rgba(247,201,74,0.6)',
            boxShadow:
              '0 -10px 26px rgba(0,0,0,0.75), 0 0 26px rgba(180,30,255,0.25), inset 0 1px 0 rgba(255,225,150,0.28)',
          }}
        >
          <div className="absolute inset-0 grid grid-cols-5">
            {items.map((item, i) =>
              item.center ? (
                <Link key={i} to={item.to} aria-label={item.aria} className="relative" />
              ) : (
                <Link
                  key={i}
                  to={item.to}
                  aria-label={item.label}
                  title={item.label}
                  className="relative flex items-start justify-center pt-2 transition-opacity active:opacity-70"
                >
                  <item.Icon
                    className="w-[21px] h-[21px]"
                    strokeWidth={1.9}
                    style={{ color: '#f3cf7a', filter: 'drop-shadow(0 0 6px rgba(255,180,60,0.5))' }}
                  />
                  <NavLabel text={item.label} />
                </Link>
              )
            )}
          </div>
        </div>

        <Link
          to="/"
          aria-label="777"
          className="absolute left-1/2 -translate-x-1/2 z-10"
          style={{ top: -30 }}
        >
          <span className="flex flex-col items-center">
            <GamoraCrown
              className="w-[34px] h-[22px] -mb-[6px] relative z-10"
              style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.8))' }}
            />
            <span
              className="relative flex items-center justify-center w-[62px] h-[62px] rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 34% 24%, #fff6c2 0%, #ffd75e 32%, #e0a520 62%, #9c6508 88%, #5f3600 100%)',
                border: '2px solid rgba(255,232,160,0.95)',
                boxShadow:
                  '0 8px 20px rgba(0,0,0,0.7), 0 0 22px rgba(255,170,40,0.6), inset 0 2px 8px rgba(255,255,255,0.6), inset 0 -4px 10px rgba(120,70,0,0.6)',
              }}
            >
              <span
                className="text-[17px] font-black tracking-tight"
                style={{
                  fontFamily: "'Cinzel', Georgia, serif",
                  color: '#3b1d00',
                  textShadow: '0 1px 0 rgba(255,245,205,0.85)',
                }}
              >
                777
              </span>
            </span>
          </span>
        </Link>
      </div>
    </div>
  );
}
