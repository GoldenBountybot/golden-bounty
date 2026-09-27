import React, { useEffect, useState, useRef } from 'react';
import { preloadAssets } from '@/lib/assetPreloader';
import AppLoadingScreen from '@/components/AppLoadingScreen';
import { isPartnerMode } from '@/lib/partnerMode';

// Game loading screen that shows REAL preload progress (0% → 100%) while all
// the game's image assets are fetched in parallel and decoded. Only once
// every asset is ready does it call `onDone`, so the game UI appears
// fully-formed with no symbols or backgrounds popping in one-by-one.
//
// A minimum display time (`minDuration`) keeps the branded intro visible even
// when assets resolve instantly from the browser cache, so the transition
// never feels jarring on a fast connection.
//
// Partner (B2B) mode: when the game is served to a partner app through
// /provider-game, our branded loading screen stays hidden — the partner app
// shows its own loading UI. Assets are still preloaded silently and `onDone`
// still fires, so the game still appears fully-formed.
export default function GameAssetLoader({
  title = 'Loading',
  assets = [],
  onDone,
  bgImage,
  minDuration = 2000,
}) {
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);
  const assetsDoneRef = useRef(false);
  const partner = isPartnerMode();
  const minMs = partner ? 0 : minDuration;

  useEffect(() => {
    let cancelled = false;
    const start = performance.now();

    const finish = () => {
      if (cancelled || doneRef.current) return;
      doneRef.current = true;
      // Game is fully loaded and ready — tell an embedding page (e.g. a
      // partner app's cross-origin iframe) so its loading overlay can hide at
      // exactly the right moment. Harmless in our own app, which never runs
      // inside an iframe.
      if (window.parent !== window) {
        window.parent.postMessage({ type: 'game_ready' }, '*');
      }
      onDone && onDone();
    };

    // Wait for BOTH: all assets loaded AND the minimum display time elapsed.
    const minTimer = setTimeout(() => {
      // If assets finished before the minimum display time, finish now.
      if (assetsDoneRef.current) finish();
    }, minMs);

    // No safety timeout: the user explicitly wants to wait as long as needed
    // so that no symbol/image pops in after the game appears. The browser's
    // own network timeout handles truly dead requests.

    preloadAssets(assets, (p) => {
      if (cancelled) return;
      setProgress(p);
      if (p >= 100) {
        assetsDoneRef.current = true;
        const elapsed = performance.now() - start;
        if (elapsed >= minMs) finish();
        // else: minTimer will fire finish() once minDuration is reached
      }
    }, false, true).then(() => {
      if (cancelled) return;
      assetsDoneRef.current = true;
      setProgress(100);
      const elapsed = performance.now() - start;
      if (elapsed >= minMs) finish();
    });

    return () => {
      cancelled = true;
      clearTimeout(minTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Partner (B2B) mode: no branded loading screen — assets preload silently.
  if (partner) return null;

  // Same branded loading screen the app itself opens with — one single
  // loading experience across app entry and every game.
  return <AppLoadingScreen progress={progress} />;
}
