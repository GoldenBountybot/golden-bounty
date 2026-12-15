import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/LanguageContext';
import FadeImage from '@/components/FadeImage';

// Bottom bar rendered from the supplied artwork. The five slots on the bar are
// transparent links laid over it, so the picture stays exactly as designed.
const NAV_ART = 'https://base44.app/api/apps/6b1fac6f5372e15c5abc24d2/files/mp/public/6b1fac6f5372e15c5abc24d2/2e4dd5bc97ca282647bb2dd9e9e0c0b0_bottom-nav.png';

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
        <FadeImage
          src={NAV_ART}
          alt=""
          draggable={false}
          durationMs={250}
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
