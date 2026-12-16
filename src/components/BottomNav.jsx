import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/LanguageContext';

// Bottom bar rendered from the supplied artwork. The artwork already carries its
// own gold labels (Dashboard / Wallet / 777 / VIP / Profile), so the bar is one
// image cropped to the visible pill with five transparent tap zones over it.
const NAV_ART = 'https://base44.app/api/apps/6b1fac6f5372e15c5abc24d2/files/mp/public/6b1fac6f5372e15c5abc24d2/280dbe74c436ecd87dac3cbc24ce1257_gamora-navbar.gif';

// Source art is 4096x2289 with transparent padding; the pill sits between 22.3%
// and 74.4% of its height, i.e. a 4096x1237 band (3.31:1).
const NAV_ASPECT = '4096 / 1237';
const NAV_FOCUS = '50% 48.4%';

export default function BottomNav() {
  const { t } = useLanguage();

  const slots = [
    { to: '/dashboard', aria: t('Dashboard') },
    { to: '/dashboard?tab=wallet', aria: t('Wallet') },
    { to: '/', aria: t('Play Games') },
    { to: '/dashboard?tab=vip', aria: t('VIP') },
    { to: '/profile', aria: t('Profile') },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-30">
      <div className="relative mx-auto max-w-md">
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: NAV_ASPECT }}>
          <img
            src={NAV_ART}
            alt=""
            draggable={false}
            className="absolute inset-0 w-full h-full select-none object-cover"
            style={{ objectPosition: NAV_FOCUS }}
          />
          <div className="absolute inset-0 grid grid-cols-5">
            {slots.map(({ to, aria }, i) => (
              <Link
                key={i}
                to={to}
                aria-label={aria}
                title={aria}
                className="transition-opacity active:opacity-70"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
