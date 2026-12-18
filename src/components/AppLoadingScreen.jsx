import React from 'react';

// Premium luxury iconic loading screen (Phase 2) — shown after the cinematic
// splash while the app preloads assets and auth. Ultra-luxe casino-brand
// visual language: rotating sunburst rays, quad-ring gold emblem with reeded
// coin edge + 12 studs, glowing "GOLDEN BOUNTY" wordmark with shimmer sweep,
// ornamental corner flourishes, floating gold particles, and an elegant
// progress bar with a glowing leading dot. Pure loading indicator.

// Same logo artwork, but a small 192px copy (25KB instead of 715KB) and it is
// painted as a CSS background — preloaded in index.html, so it appears with the
// ring instantly instead of being visibly downloaded every time.
const LOGO_URL = 'https://base44.app/api/apps/6b1fac6f5372e15c5abc24d2/files/mp/public/6b1fac6f5372e15c5abc24d2/4e0abb542bd2afb149a1eae6d34438e2_gamora-splash-logo.png';

// Full-bleed background video (muted, looping) behind the loading UI.
const BG_VIDEO_URL = 'https://base44.app/api/apps/6b1fac6f5372e15c5abc24d2/files/mp/public/6b1fac6f5372e15c5abc24d2/56a4fc3e411f145f0f33e12b7f25b2bc_gamora-bg.mp4';

export default function AppLoadingScreen({ progress = 0 }) {
  const pct = Math.max(0, Math.min(100, Math.round(progress)));

  // 12 gold studs evenly placed on the outer ring
  const studs = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * 360;
    return (
      <div
        key={i}
        className="absolute left-1/2 top-1/2"
        style={{ transform: `rotate(${angle}deg) translateY(-72px)` }}
      >
        <div
          style={{
            width: '6px', height: '6px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #fff3c4, #d4a843)',
            boxShadow: '0 0 5px rgba(255,210,100,0.85)',
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>
    );
  });

  // 24 reeded-edge ridges around the coin medallion
  const ridges = Array.from({ length: 36 }, (_, i) => {
    const angle = (i / 36) * 360;
    return (
      <div
        key={i}
        className="absolute left-1/2 top-1/2"
        style={{ transform: `rotate(${angle}deg) translateY(-44px)` }}
      >
        <div
          style={{
            width: '1.5px', height: '6px',
            background: 'rgba(214,178,98,0.6)',
            borderRadius: '1px',
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>
    );
  });

  // 8 floating gold particles for ambient sparkle
  const particles = Array.from({ length: 8 }, (_, i) => (
    <div
      key={i}
      className="absolute pointer-events-none"
      style={{
        left: `${12 + i * 10}%`,
        bottom: '16%',
        width: `${3 + (i % 3)}px`,
        height: `${3 + (i % 3)}px`,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,235,150,0.9), rgba(255,200,80,0.15))',
        animation: `appParticle ${3.5 + (i % 4)}s ease-in ${i * 0.45}s infinite`,
      }}
    />
  ));

  return (
    <div
      className="fixed inset-0 z-[9998] flex flex-col items-center justify-center overflow-hidden"
      style={{ background: 'transparent' }}
    >
      {/* Background video — muted, looping, covers the whole screen */}
      <video
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        src={BG_VIDEO_URL}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      {/* Purple wash over the video so the emblem and wordmark stay readable */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle at 50% 45%, rgba(36,10,70,0.30) 0%, rgba(18,4,31,0.70) 100%)' }}
      />
      </div>

      {/* Tick marks under the bar */}
      <div className="relative flex justify-between mt-2 w-[280px] sm:w-[320px] lg:w-[400px]">
        {[0, 25, 50, 75, 100].map((t) => (
          <div key={t} style={{ width: '1px', height: '5px', background: 'rgba(190,140,55,0.4)' }} />
        ))}
      </div>

      {/* Percentage */}
      <p
        className="mt-3 text-[11px] tracking-[0.35em] uppercase tabular-nums"
        style={{ color: 'rgba(255,220,150,0.6)', fontFamily: 'Cinzel, Georgia, serif' }}
      >
        {pct}% Loading
      </p>
    </div>
  );
}