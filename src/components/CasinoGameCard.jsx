import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, Play } from 'lucide-react';
import { preloadAssets, isCached } from '@/lib/assetPreloader';
import { GAME_ASSET_MAP } from '@/lib/gameAssets';
import FadeImage from '@/components/FadeImage';

// Provider-lobby tile: square artwork, gold game name over the art and the
// provider mark in the top corner — the same look as the PG / JILI lobbies.
function providerLabel(game) {
  if (game.provider) return game.provider;
  const head = (game.desc || '').split('·')[0].trim();
  return head && head.length <= 12 ? head : '';
}

function CasinoGameCard({ game }) {
  const path = game.path || `/games/${game.id}`;

  // Start preloading this game's assets the moment the player hovers or
  // touches the card, so most images are already cached by the time the
  // loading screen appears — making the wait much shorter.
  const warm = () => {
    const assets = GAME_ASSET_MAP[game.id];
    if (assets && !isCached(assets[0])) preloadAssets(assets);
  };

  const provider = providerLabel(game);

  const inner = (
    <div
      className="group relative w-full aspect-square overflow-hidden rounded-[8px] bg-stone-900"
      style={{
        boxShadow: '0 1px 4px rgba(0,0,0,0.6)',
        // Skip painting tiles that are off-screen while scrolling.
        contentVisibility: 'auto',
        containIntrinsicSize: '120px',
      }}
    >
      {game.image ? (
        <FadeImage
          src={game.image}
          alt={game.title}
          className="absolute inset-0 w-full h-full object-cover"
          durationMs={350}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-br ${game.accent}`} />
      )}

      {/* Bottom shading keeps the gold title readable on any artwork. */}
      <div className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

      {provider && (
        <span
          className="absolute top-1 right-1 text-[7px] font-black tracking-wider text-white/85"
          style={{ fontFamily: 'Georgia, serif', textShadow: '0 1px 2px rgba(0,0,0,0.9)' }}
        >
          {provider}
        </span>
      )}

      <div className="absolute bottom-0 inset-x-0 px-1 pb-[3px]">
        <h3
          className="text-center font-black leading-[1.1] text-[11px] truncate"
          style={{
            fontFamily: 'Georgia, serif',
            color: '#ffd76a',
            textShadow: '0 0 3px rgba(0,0,0,0.95), 0 1px 2px rgba(0,0,0,0.95), 0 0 9px rgba(255,175,50,0.55)',
          }}
        >
          {game.title}
        </h3>
      </div>

      {game.coming ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-black/55">
          <Lock className="w-4 h-4 text-amber-200/80" />
          <span className="text-[7px] font-bold italic text-amber-100/90 tracking-widest" style={{ fontFamily: 'Georgia, serif' }}>COMING SOON</span>
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
          <span className="flex items-center gap-0.5 px-2 py-1 rounded-[5px] text-[9px] font-black italic" style={{ background: 'linear-gradient(to bottom,#f5c542,#c8881e)', color: '#2a1a06', fontFamily: 'Georgia, serif' }}>
            <Play className="w-2.5 h-2.5" /> PLAY
          </span>
        </div>
      )}
    </div>
  );

  if (game.coming) {
    return <div className="cursor-default select-none">{inner}</div>;
  }
  return <Link to={path} onMouseEnter={warm} onTouchStart={warm}>{inner}</Link>;
}

export default React.memo(CasinoGameCard);
