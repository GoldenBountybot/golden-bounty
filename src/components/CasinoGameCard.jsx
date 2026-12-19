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

function CasinoGameCard({ game, priority = false }) {
  const path = game.path || `/games/${game.id}`;

  // Start preloading this game's assets the moment the player hovers or
  // touches the card, so most images are already cached by the time the
  // loading screen appears — making the wait much shorter.
  const warm = () => {
    const assets = GAME_ASSET_MAP[game.id];
    if (assets && !isCached(assets[0])) preloadAssets(assets);
  };

  const provider = providerLabel(game);

  // PG's lobby artwork sits inside a white frame, so those tiles keep the white
  // inner line while every tile gets the same bright gold outer frame.
  const isPG = (game.provider || '').toUpperCase().includes('PG');

  const inner = (
    <div
      className="group relative w-full aspect-square rounded-[10px] p-[2px]"
      style={{
        background:
          'linear-gradient(135deg,#fff6c2 0%,#f7cf5a 22%,#b8860b 48%,#ffeaa0 72%,#e6b53c 100%)',
        boxShadow: '0 0 7px rgba(247,207,90,0.6), 0 1px 4px rgba(0,0,0,0.6)',
      }}
    >
      {/* The art box is absolutely pinned to the square frame, so every tile in
          the lobby is exactly the same size no matter what the image is. */}
      <div
        className={`absolute inset-0 overflow-hidden rounded-[8px] bg-stone-900${
          isPG ? ' ring-2 ring-inset ring-white' : ''
        }`}
      >
        {game.image ? (
        <FadeImage
          src={game.image}
          alt={game.title}
          className={`absolute inset-0 w-full h-full object-cover origin-center${isPG ? ' scale-[1.16]' : ''}`}
          durationMs={350}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-br ${game.accent}`} />
      )}

      {provider && (
        <span
          className="absolute top-1 right-1 text-[7px] font-black tracking-wider text-white/85"
          style={{ fontFamily: 'Georgia, serif', textShadow: '0 1px 2px rgba(0,0,0,0.9)' }}
        >
          {provider}
        </span>
      )}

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
    </div>
  );

  if (game.coming) {
    return <div className="cursor-default select-none">{inner}</div>;
  }
  return <Link to={path} onMouseEnter={warm} onTouchStart={warm}>{inner}</Link>;
}

export default React.memo(CasinoGameCard);
