import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/LanguageContext';

// Bottom bar drawn from the supplied artwork: it already carries its own gold
// labels (Dashboard / Wallet / 777 / VIP / Profile) plus the crown, so the bar
// is the image with five invisible tap zones on top.
//
// The art is painted as a CSS background, not an <img>: a background cannot be
// long-pressed or right-click-saved, and the container also blocks the context
// menu, dragging and selection. The box reserves its height with padding-bottom
// (not aspect-ratio) so old webviews render it too.
const NAV_ART = '/nav-compact.gif';
const NAV_RATIO = '24.0122%';

export default function BottomNav() {
  const { t } = useLanguage();

  // Warm the cache so the bar never pops in late.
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
          className="relative w-full"
          style={{ paddingBottom: NAV_RATIO, WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `url("${NAV_ART}")`,
              backgroundSize: '100% 100%',
              backgroundRepeat: 'no-repeat',
            }}
          />
        </div>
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
