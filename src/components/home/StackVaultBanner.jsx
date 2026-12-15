import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

const ART =
  'https://media.base44.com/images/public/6b1fac6f5372e15c5abc24d2/1e0f415f7eba96d44f1f9e3fce07a599_generated_image.png';

// Compact Golden Stack Vault banner — deliberately short so the game cards keep
// the largest share of the screen.
export default function StackVaultBanner() {
  const { t } = useLanguage();

  return (
    <div className="px-3 pt-2">
      <Link
        to="/dashboard?tab=stack"
        className="relative block overflow-hidden rounded-[15px] transition-transform active:scale-[0.995]"
        style={{
          border: '1px solid rgba(255,214,120,0.8)',
          boxShadow:
            '0 10px 26px rgba(0,0,0,0.6), 0 0 20px rgba(255,150,40,0.22), inset 0 1px 0 rgba(255,240,190,0.4)',
        }}
      >
        <div className="relative" style={{ aspectRatio: '16 / 6.2' }}>
          <img src={ART} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(62% 96% at 50% 52%, rgba(26,2,44,0.9) 0%, rgba(26,2,44,0.66) 52%, rgba(26,2,44,0.18) 100%)',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-1/2"
            style={{ background: 'linear-gradient(to top, rgba(18,1,30,0.72), rgba(18,1,30,0))' }}
          />

          <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
            <h2
              className="text-[19px] font-extrabold leading-none tracking-wide"
              style={{
                fontFamily: "'Cinzel', Georgia, serif",
                color: '#ffe9a8',
                textShadow: '0 2px 8px rgba(0,0,0,0.9), 0 0 20px rgba(255,170,40,0.55)',
              }}
            >
              Golden Stack Vault
            </h2>

            <div className="flex items-center gap-1.5 mt-1.5">
              <span
                className="block h-px w-6"
                style={{ background: 'linear-gradient(to right, transparent, rgba(255,214,120,0.9))' }}
              />
              <span
                className="text-[8.5px] font-bold tracking-[0.2em] uppercase"
                style={{ fontFamily: "'Cinzel', Georgia, serif", color: '#f2c76a' }}
              >
                Stack Gold Profits
              </span>
              <span
                className="block h-px w-6"
                style={{ background: 'linear-gradient(to left, transparent, rgba(255,214,120,0.9))' }}
              />
            </div>

            <p
              className="mt-1.5 text-[8.5px] leading-snug max-w-[94%]"
              style={{ color: 'rgba(255,235,200,0.85)', fontFamily: 'Georgia, serif' }}
            >
              {t(
                'Stake any amount from $5 and watch your balance compound. The longer it stays locked, the more daily gold you harvest.'
              )}
            </p>

            <span
              className="inline-flex items-center gap-0.5 mt-2 pl-4 pr-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider"
              style={{
                border: '1px solid rgba(255,232,160,0.95)',
                background: 'linear-gradient(180deg,#ffe9a8 0%,#f5c33c 45%,#c8881e 100%)',
                color: '#2a1400',
                fontFamily: "'Cinzel', Georgia, serif",
                boxShadow:
                  'inset 0 1px 0 rgba(255,250,220,0.7), 0 4px 12px rgba(200,136,30,0.55), 0 0 16px rgba(255,170,40,0.4)',
              }}
            >
              {t('Stack Now')}
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}
