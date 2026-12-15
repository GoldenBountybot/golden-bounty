import React from 'react';

// Deep royal-purple stage behind the mobile lobby: a magenta energy bloom at the
// top, a slow drifting field of gold dust and a bottom vignette so the game
// cards keep their contrast.
export default function PremiumBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg,#1b0433 0%,#13031f 40%,#0c0216 74%,#06010b 100%)' }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(85% 40% at 50% -8%, rgba(206,0,255,0.34), transparent 62%),' +
            'radial-gradient(65% 38% at 4% 26%, rgba(118,42,255,0.26), transparent 70%),' +
            'radial-gradient(70% 45% at 102% 58%, rgba(255,0,140,0.18), transparent 72%),' +
            'radial-gradient(60% 30% at 50% 104%, rgba(150,20,255,0.20), transparent 70%)',
        }}
      />
      <div className="absolute inset-0 premium-dust" />
      <div
        className="absolute inset-x-0 bottom-0 h-2/5"
        style={{ background: 'linear-gradient(to top, rgba(5,1,10,0.92), rgba(5,1,10,0))' }}
      />
    </div>
  );
}
