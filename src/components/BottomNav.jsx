import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/LanguageContext';

// Bottom bar drawn from the supplied artwork. The art already carries its own
// gold labels (Dashboard / Wallet / 777 / VIP / Profile) and the crown, so the
// bar is the image plus five invisible tap zones.
//
// It is painted as a CSS background instead of an <img>: a background cannot be
// long-pressed or right-click-saved, and the container also blocks the context
// menu, dragging and text selection.
const NAV_ART = 'https://media.base44.com/images/public/6b1fac6f5372e15c5abc24d2/104f1f807363d2601fb685930d485763_gamora-nav-9f4392d859.gif/v1/fit/w_1080,h_260,q_80,usm_0.66_1.00_0.01,enc_webp,quality_auto/104f1f807363d2601fb685930d485763_gamora-nav-9f4392d859.gif';
const NAV_ASPECT = '3949 / 950';

export default function BottomNav() {
  const { t } = useLanguage();

  // Warm the cache so the bar does not pop in after the page.
  useEffect(() => {
    const img = new Image();
    img.src = NAV_ART;
  }, []);

  const slots = [
    { to: '/dashboard', aria: t('Dashboard') },
    { to: '/dashboard?tab=wallet', aria: t('Wallet') },
    { to: '/', aria: t('Play Games') },
    { to: '/dashboard?tab=vip', aria: t('VIP') },
    { to: '/profile', aria: t('Profile') },
  ];

  const block = (e) => e.preventDefault();

  return (
    <div className="fixed bottom-0 inset-x-0 z-30" onContextMenu={block}>
      <div className="relative mx-auto max-w-md select-none" onDragStart={block}>
        <div
          aria-hidden="true"
          className="relative w-full pointer-events-none"
          style={{
            aspectRatio: NAV_ASPECT,
            backgroundImage: `url("${NAV_ART}")`,
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
            WebkitTouchCallout: 'none',
            WebkitUserSelect: 'none',
          }}
        />
        <div className="absolute inset-0 grid grid-cols-5">
          {slots.map(({ to, aria }, i) => (
            <Link
              key={i}
              to={to}
              aria-label={aria}
              title={aria}
              draggable={false}
              onContextMenu={block}
              className="transition-opacity active:opacity-70"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
