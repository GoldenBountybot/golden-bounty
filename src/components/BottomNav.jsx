import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/LanguageContext';

// Bottom bar rendered from the supplied artwork (public/bottom-nav.png).
// The five slots on the bar are transparent links laid over it.
const NAV_ART = '/bottom-nav.png';

export default function BottomNav() {
  const { t } = useLanguage();

  const slots = [
    { to: '/dashboard', label: t('Dashboard') },
    { to: '/dashboard?tab=stack', label: t('Stack') },
    { to: '/', label: t('Play Games') },
    { to: '/dashboard?tab=vip', label: t('VIP') },
    { to: '/profile', label: t('Profile') },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-30 pointer-events-none">
      <div className="relative mx-auto max-w-md">
        <img
          src={NAV_ART}
          alt=""
          draggable={false}
          className="block w-full h-auto select-none"
          style={{ mixBlendMode: 'screen' }}
        />
        <div className="absolute inset-0 grid grid-cols-5 pointer-events-auto">
          {slots.map(({ to, label }) => (
            <Link
              key={label}
              to={to}
              aria-label={label}
              title={label}
              className="transition-opacity active:opacity-70"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
