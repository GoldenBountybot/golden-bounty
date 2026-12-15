import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, Play } from 'lucide-react';
import { preloadAssets, isCached } from '@/lib/assetPreloader';
import { GAME_ASSET_MAP } from '@/lib/gameAssets';
import FadeImage from '@/components/FadeImage';

// Premium lobby tile: metallic gold frame, royal purple surface, magenta inner
// glow and a readable label plate along the bottom.
function CasinoGameCard({ game }) {
  const path = game.path || '/games/' + game.id;

  // Start preloading this game's assets the moment the player hovers or
  // touches the card, so most images are already cached by the time the
  // loading screen appears — making the wait much shorter.
  const warm = () => {
    const assets = GAME_ASSET_MAP[game.id];
    if (assets && !isCached(assets[0])) preloadAssets(assets);
  };

  const inner = (
    <div
      className="group relative rounded-[13px] p-[1.5px] transition-transform active:scale-[0.985] hover:-translate-y-0.5"
      style={{
        background:
          'linear-gradient(160deg, rgba(255,226,150,0.95) 0%, rgba(196,140,40,0.7) 36%, rgba(255,110,215,0.55) 70%, rgba(255,226,150,0.9) 100%)',
        boxShadow: '0 6px 18px rgba(0,0,0,0.6), 0 0 16px rgba(168,40,255,0.28)',
        contentVisibility: 'auto',
        containIntrinsicSize: '180px',
      }}
    >
      <div
        className="relative aspect-[3/4] overflow-hidden rounded-[12px]"
        style={{ background: '#180a2a', boxShadow: 'inset 0 0 22px rgba(168,40,255,0.35)' }}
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
          <div className={'absolute inset-0 bg-gradient-to-br ' + game.accent} />
        )}

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(8,1,16,0.96) 2%, rgba(8,1,16,0.6) 32%, rgba(8,1,16,0.05) 60%, rgba(8,1,16,0.35) 100%)',
          }}
        />

        {game.tag && (
          <span
            className="absolute top-1.5 left-1.5 px-1.5 py-[1px] rounded-[4px] text-[7px] font-black tracking-[0.12em]"
            style={{
              background: 'linear-gradient(180deg,#ffe9a8,#f0b93c 55%,#b8760c)',
              color: '#2a1400',
              boxShadow: '0 1px 6px rgba(0,0,0,0.6), 0 0 10px rgba(255,180,60,0.55)',
            }}
          >
            {game.tag}
          </span>
        )}

        <div className="absolute bottom-0 inset-x-0 px-1.5 pb-1.5">
          <h3
            className="leading-tight text-[11.5px] font-bold"
            style={{
              fontFamily: "'Cinzel', Georgia, serif",
              color: '#fff7e2',
              textShadow: '0 1px 4px rgba(0,0,0,0.95), 0 0 10px rgba(255,170,40,0.35)',
            }}
          >
            {game.title}
          </h3>
          <p
            className="text-[8px] leading-tight mt-[1px] line-clamp-2"
            style={{ color: 'rgba(240,215,165,0.82)' }}
          >
            {game.desc}
          </p>
        </div>

        {game.coming ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-black/60">
            <Lock className="w-4 h-4 text-amber-200/85" />
            <span
              className="text-[7px] font-bold tracking-[0.18em] text-amber-100/90"
              style={{ fontFamily: "'Cinzel', Georgia, serif" }}
            >
              COMING SOON
            </span>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
            <span
              className="flex items-center gap-0.5 px-2 py-1 rounded-[5px] text-[9px] font-black"
              style={{
                background: 'linear-gradient(to bottom,#ffe9a8,#c8881e)',
                color: '#2a1400',
                fontFamily: "'Cinzel', Georgia, serif",
              }}
            >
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
  return (
    <Link to={path} onMouseEnter={warm} onTouchStart={warm}>
      {inner}
    </Link>
  );
}

export default React.memo(CasinoGameCard);
