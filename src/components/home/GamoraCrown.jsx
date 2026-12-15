import React from 'react';

// Ornate royal crown with purple gems — used above the GAMORA wordmark and on
// the 777 button in the bottom bar.
export default function GamoraCrown({ className = '', style = {} }) {
  return (
    <svg viewBox="0 0 128 78" className={className} style={style} aria-hidden="true">
      <defs>
        <linearGradient id="gmCrownGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff6c2" />
          <stop offset="30%" stopColor="#ffd75e" />
          <stop offset="62%" stopColor="#e0a520" />
          <stop offset="100%" stopColor="#8b5a06" />
        </linearGradient>
        <linearGradient id="gmCrownGem" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6b8ff" />
          <stop offset="45%" stopColor="#a824e0" />
          <stop offset="100%" stopColor="#4a0878" />
        </linearGradient>
      </defs>
      <path
        d="M14 62 L19 26 L40 44 L55 16 L64 8 L73 16 L88 44 L109 26 L114 62 Z"
        fill="url(#gmCrownGold)"
        stroke="#6f4404"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M14 62 L19 26 L40 44 L55 16 L64 8 L73 16 L88 44 L109 26 L114 62 Z"
        fill="none"
        stroke="rgba(255,247,205,0.75)"
        strokeWidth="0.8"
      />
      <rect x="13" y="60" width="102" height="14" rx="4" fill="url(#gmCrownGold)" stroke="#6f4404" strokeWidth="2" />
      <rect x="20" y="64" width="88" height="2" rx="1" fill="rgba(120,72,4,0.55)" />
      <circle cx="64" cy="34" r="6" fill="url(#gmCrownGem)" stroke="#ffd75e" strokeWidth="1.6" />
      <circle cx="41" cy="49" r="4" fill="url(#gmCrownGem)" stroke="#ffd75e" strokeWidth="1.4" />
      <circle cx="87" cy="49" r="4" fill="url(#gmCrownGem)" stroke="#ffd75e" strokeWidth="1.4" />
      <circle cx="19" cy="24" r="3.6" fill="url(#gmCrownGold)" stroke="#6f4404" strokeWidth="1.2" />
      <circle cx="109" cy="24" r="3.6" fill="url(#gmCrownGold)" stroke="#6f4404" strokeWidth="1.2" />
      <circle cx="64" cy="9" r="4" fill="url(#gmCrownGold)" stroke="#6f4404" strokeWidth="1.2" />
    </svg>
  );
}
