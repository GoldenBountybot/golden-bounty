import React from 'react';

// Premium luxury iconic loading screen (Phase 2) — shown after the cinematic
// splash while the app preloads assets and auth. Ultra-luxe casino-brand
// visual language: rotating sunburst rays, quad-ring gold emblem with reeded
// coin edge + 12 studs, glowing "GOLDEN BOUNTY" wordmark with shimmer sweep,
// ornamental corner flourishes, floating gold particles, and an elegant
// progress bar with a glowing leading dot. Pure loading indicator.

// Same logo artwork as a 25KB 192px copy (the full-size file is 2.1MB and made
// the loading screen wait seconds on a phone connection). Preloaded in
// index.html, so it paints with the ring instantly.
const LOGO_URL = 'https://base44.app/api/apps/6b1fac6f5372e15c5abc24d2/files/mp/public/6b1fac6f5372e15c5abc24d2/4e0abb542bd2afb149a1eae6d34438e2_gamora-splash-logo.png';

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
            background: 'linear-gradient(135deg, #b8964f, #6a4f21)',
            boxShadow: '0 0 5px rgba(190,140,60,0.4)',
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
            background: 'rgba(214,172,88,0.8)',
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
      {/* The background video is NOT rendered here: the one in index.html (#boot-bg)
          already plays behind the app and is removed only after this screen closes.
          Rendering a second copy here was what made the video start over twice. */}

      {/* Rotating sunburst light rays behind the emblem */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: '680px', height: '680px', borderRadius: '50%',
          background: `conic-gradient(from 0deg, transparent 0deg, rgba(255,200,80,0.035) 7deg, transparent 14deg, transparent 28deg, rgba(255,200,80,0.03) 35deg, transparent 42deg, transparent 56deg, rgba(255,200,80,0.03) 63deg, transparent 70deg, transparent 84deg, rgba(255,200,80,0.03) 91deg, transparent 98deg, transparent 112deg, rgba(255,200,80,0.03) 119deg, transparent 126deg, transparent 140deg, rgba(255,200,80,0.03) 147deg, transparent 154deg, transparent 168deg, rgba(255,200,80,0.03) 175deg, transparent 182deg, transparent 196deg, rgba(255,200,80,0.03) 203deg, transparent 210deg, transparent 224deg, rgba(255,200,80,0.03) 231deg, transparent 238deg, transparent 252deg, rgba(255,200,80,0.03) 259deg, transparent 266deg, transparent 280deg, rgba(255,200,80,0.03) 287deg, transparent 294deg, transparent 308deg, rgba(255,200,80,0.03) 315deg, transparent 322deg, transparent 336deg, rgba(255,200,80,0.03) 343deg, transparent 350deg)`,
          animation: 'appRayRotate 45s linear infinite',
        }}
      />

      {/* Pulsing center radial gold glow */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: '520px', height: '520px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,200,80,0.03) 0%, rgba(255,180,60,0.02) 40%, transparent 70%)',
          animation: 'loaderGlow 3s ease-in-out infinite',
        }}
      />

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(8,2,16,0.30) 100%)' }} />

      {/* Floating gold particles */}
      {particles}

      {/* ===== Quad-ring gold emblem with reeded coin medallion ===== */}
      <div
        className="relative mb-12 lg:scale-110"
        style={{ width: '160px', height: '160px', animation: 'appEmblemFloat 4s ease-in-out infinite' }}
      >
        {/* Outer ring — slow spin with 12 gold studs */}
        <div
          className="absolute inset-0"
          style={{
            borderRadius: '50%',
            border: '2px solid rgba(226,186,102,0.85)',
            boxShadow: '0 0 28px rgba(230,180,80,0.34), inset 0 0 14px rgba(230,180,80,0.16)',
            animation: 'appRingOuter 14s linear infinite',
          }}
        >
          {studs}
        </div>

        {/* Second ring — ornamental dots, counter spin */}
        <div
          className="absolute inset-[8px]"
          style={{ borderRadius: '50%', animation: 'appRingMid 10s linear infinite' }}
        >
          {Array.from({ length: 24 }, (_, i) => {
            const angle = (i / 24) * 360;
            return (
              <div key={i} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${angle}deg) translateY(-68px)` }}>
                <div style={{ width: '3.5px', height: '3.5px', borderRadius: '50%', background: 'rgba(232,196,116,0.9)', boxShadow: '0 0 4px rgba(230,180,80,0.6)', transform: 'translate(-50%, -50%)' }} />
              </div>
            );
          })}
        </div>

        {/* Third ring — dashed gold, forward spin */}
        <div
          className="absolute inset-[18px]"
          style={{
            borderRadius: '50%',
            border: '1.5px dashed rgba(226,186,102,0.8)',
            animation: 'appRingInner 6s linear infinite',
          }}
        />

        {/* Fourth ring — solid gold arc, fast counter spin */}
        <div
          className="absolute inset-[28px] rounded-full"
          style={{
            border: '2px solid transparent',
            borderTopColor: 'rgba(255,219,130,0.98)',
            borderLeftColor: 'rgba(214,172,88,0.6)',
            boxShadow: '0 0 18px rgba(240,195,95,0.42)',
            animation: 'appRingMid 4s linear infinite',
          }}
        />

        {/* Reeded coin edge — rotating ridged ring */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ animation: 'appCoinEdge 20s linear infinite' }}
        >
          <div className="relative" style={{ width: '96px', height: '96px' }}>
            {ridges}
          </div>
        </div>

        {/* Coin medallion with logo — center */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="rounded-full flex items-center justify-center"
            style={{
              width: '80px', height: '80px',
              border: '3px solid rgba(232,192,104,1)',
              background: 'radial-gradient(circle, rgba(32,11,58,1), rgba(9,2,18,1))',
              /* One single calm glow. Previously two glow animations (2.2s +
                 3s) ran together and their peaks lined up every few seconds,
                 producing a sudden lightning-like flash behind the ring. */
              boxShadow: '0 0 20px rgba(200,150,60,0.22), inset 0 0 12px rgba(200,150,60,0.1)',
              animation: 'appCoinGlow 3s ease-in-out infinite',
            }}
          >
            <div
              role="img"
              aria-label="GAMORA"
              style={{
                width: '76px', height: '76px',
                background: `url(${LOGO_URL}) center/contain no-repeat`,
                /* screen blend drops the emblem's black backdrop so only the gold
                   crown + GAMORA wordmark sit on the coin. */
                mixBlendMode: 'screen',
                filter: 'brightness(1.1) contrast(1.05) saturate(1.05) drop-shadow(0 0 8px rgba(255,215,120,0.4))',
              }}
            />
          </div>
        </div>
      </div>

      {/* ===== Elegant progress bar with glowing leading dot ===== */}
      <div className="relative w-[280px] sm:w-[320px] lg:w-[400px]">
        <div
          className="relative w-full h-[3px] rounded-full overflow-hidden"
          style={{
            background: 'rgba(20,14,7,0.95)',
            border: '1px solid rgba(190,140,55,0.55)',
            boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.6)',
            animation: 'appBarGlow 2s ease-in-out infinite',
          }}
        >
          <div
            className="h-full rounded-full relative overflow-hidden transition-[width] duration-200"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(to right, #b8860b 0%, #ffd75a 50%, #fff3c4 100%)',
              boxShadow: '0 0 10px rgba(255,210,100,0.7)',
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%)',
                animation: 'loaderShimmer 1.5s ease-in-out infinite',
              }}
            />
          </div>
        </div>
        {/* Glowing leading dot at the progress edge */}
        {pct > 0 && pct < 100 && (
          <div
            className="absolute top-1/2 rounded-full pointer-events-none"
            style={{
              left: `calc(${pct}% - 4px)`,
              width: '8px', height: '8px',
              transform: 'translateY(-50%)',
              background: 'radial-gradient(circle, #fff8d4, #ffd75a)',
              animation: 'appBarDot 1s ease-in-out infinite',
            }}
          />
        )}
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