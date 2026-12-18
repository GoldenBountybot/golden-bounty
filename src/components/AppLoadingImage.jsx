import React, { useState, useRef, useEffect } from 'react';

const SPLASH_LOGO = 'https://base44.app/api/apps/6b1fac6f5372e15c5abc24d2/files/mp/public/6b1fac6f5372e15c5abc24d2/4e0abb542bd2afb149a1eae6d34438e2_gamora-splash-logo.png';

// Purple luxury splash (Phase 1): deep royal-purple gradient backdrop, the
// GAMORA emblem centred with a soft violet halo, one gold light sweep,
// drifting gold dust and a gentle vignette. No UI - pure brand reveal.
export default function AppLoadingImage() {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, []);

  // 8 gold dust particles drifting upward
  const dust = Array.from({ length: 8 }, (_, i) => (
    <div
      key={i}
      className="absolute pointer-events-none"
      style={{
        left: `${10 + i * 11}%`,
        bottom: `${10 + (i % 4) * 8}%`,
        width: `${2 + (i % 3)}px`,
        height: `${2 + (i % 3)}px`,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,235,150,0.9), rgba(255,200,80,0.1))',
        animation: `appParticle ${4 + (i % 3)}s ease-in ${i * 0.5}s infinite`,
      }}
    />
  ));

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
      style={{ background: 'radial-gradient(circle at 50% 42%, #4a1789 0%, #2c0a54 42%, #150528 74%, #0a0113 100%)' }}
    >
      {/* Soft violet halo behind the emblem */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div
          style={{
            width: '360px',
            height: '360px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(180,110,255,0.30) 0%, rgba(120,40,200,0.12) 45%, transparent 72%)',
            animation: 'loaderGlow 4s ease-in-out infinite',
          }}
        />
      </div>

      {/* GAMORA emblem - screen blend drops the artwork's black backdrop so
          only the gold crown and wordmark sit on the purple gradient. */}
      <img
        ref={imgRef}
        src={SPLASH_LOGO}
        alt="GAMORA"
        draggable={false}
        fetchPriority="high"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className="relative w-[80%] max-w-[360px] select-none"
        style={{
          opacity: loaded ? 1 : 0,
          transition: 'opacity 600ms ease',
          mixBlendMode: 'screen',
          animation: loaded ? 'appSplashModelZoom 1.6s cubic-bezier(0.33, 1, 0.68, 1) forwards' : 'none',
          transformOrigin: 'center center',
        }}
      />

      {/* Single diagonal gold light sweep */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(105deg, transparent 35%, rgba(255,220,130,0.16) 50%, transparent 65%)',
          animation: 'appLightSweep 3s ease-in-out 0.3s 1 both',
        }}
      />

      {/* Gold dust particles */}
      {dust}

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(9,1,18,0.72) 100%)' }} />
    </div>
  );
}
