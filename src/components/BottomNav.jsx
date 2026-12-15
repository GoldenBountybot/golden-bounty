import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/LanguageContext';
import NavLabel from '@/components/NavLabel';

// Bottom bar rendered from the supplied artwork (public/bottom-nav.png).
// Five tap zones sit over the bar; each one carries a gold Western label that
// is drawn in the empty strip inside the bar, just under its icon, and follows
// the app language.
const NAV_ART = '/bottom-nav.png';

export default function BottomNav() {
  const { t } = useLanguage();

  const slots = [
    { to: '/dashboard', label: t('Dashboard') },
    { to: '/dashboard?tab=stack', label: t('Stack') },
    { to: '/', label: null, aria: t('Play Games') },
    { to: '/dashboard?tab=vip', label: t('VIP') },
    { to: '/profile', label: t('Profile') },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-30">
      <div className="relative mx-auto max-w-md">
        <img
          src={NAV_ART}
          alt=""
          draggable={false}
          className="block w-full h-auto select-none"
        />
        <div className="absolute inset-0 grid grid-cols-5">
          {slots.map(({ to, label, aria }, i) => (
            <Link
              key={i}
              to={to}
              aria-label={label || aria}
              title={label || aria || ''}
              className="relative transition-opacity active:opacity-70"
            >
              {label ? <NavLabel text={label} /> : null}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
