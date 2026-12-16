// Central registry of ALL image assets used across the app's non-game pages
// (Home, Dashboard, Pay, Withdraw, Profile, Airdrop, Referrals, Swap, etc.).
//
// These are preloaded during the app splash screen so that every page's
// images, banners, and icons are already in the browser cache the moment
// the user navigates — nothing pops in or downloads visibly after entry.
//
// Game-specific assets live in gameAssets.js and are preloaded by each
// game's own loading screen (GameAssetLoader).

import { PG_GAMES } from '@/lib/pgGames';
import { JILI_GAMES } from '@/lib/jiliGames';
import { ENDORPHINA_GAMES } from '@/lib/endorphinaGames';
import { SUPABASE_URL } from '@/api/supabaseClient';

const CDN = 'https://cdn.jsdelivr.net/gh/GoldenBountybot/golden-bounty-assets@main/b44';
const u = (id) => `${CDN}/${id}`;

// ---- Splash + shared backgrounds ----
const SPLASH = [
  u('e1d861111_golden_bounty_fullscreen_vertical.png'),     // loading screen background
  u('f8c7eb4bd_golden_bounty_fullscreen_vertical.png'),     // splash image (phase 1)
  u('b1a2d7d3e_file_000000009ef4820baac5161c2e45158b.png'), // old splash image
  u('179c569bf7b1b446c60093c769a77a18_bg-purple.png'), // app background (purple)
  u('c39869f00_file_000000003b6c821193c37e7c968d77f2.png'), // Golden Bounty logo
  u('89345e410_file_00000000f5f88207ba2a1422c54f7ec0.png'), // Bounty Bot support logo
  u('e0ebe2f88_InShot_20260722_150739877.jpg'),             // GB logo (shared)
  u('670fa1a3e_generated_image.png'),                      // plaque bg (GameTitleBar)
  u('11d70dbce_file_000000007ca8820782fc88a9cf61d873.png'), // BOUNTY token logo
];

// ---- Home page banners ----
const HOME = [
  'https://media.base44.com/images/public/6a5698edffaa42a5b6637776/c5be74b57_file_0000000070fc8211810809fdf8ca482e.png', // airdrop banner
];

// ---- WesternGameBanners carousel ----
const BANNERS = [
  'https://base44.app/api/apps/6b1fac6f5372e15c5abc24d2/files/mp/public/6b1fac6f5372e15c5abc24d2/50e79770f1e0aca9549168ee0d1834ec_gamora-banner-1.png',
  'https://base44.app/api/apps/6b1fac6f5372e15c5abc24d2/files/mp/public/6b1fac6f5372e15c5abc24d2/119b5e66471c35178059bfca7e95f439_gamora-banner-2.png',
  'https://base44.app/api/apps/6b1fac6f5372e15c5abc24d2/files/mp/public/6b1fac6f5372e15c5abc24d2/0d46821a08a8b6965d5d1f951f40f0a4_gamora-banner-3.png',
];

// ---- Bottom navigation tiles ----
const BOTTOM_NAV = [
  u('0bf2d07ee_file_000000009cf082119790d647b9b4d6d2.png'), // Dashboard
  u('5ee916b61_file_0000000084f082119192d2d5866b87d5.png'), // Stack
  u('a37f15d57_file_00000000710c8207a086cbd3402c46e3.png'), // 777 Play
  u('e130df042_file_00000000003c81fab9a795d126ebcf40.png'), // VIP
  u('991ab5d3e_file_00000000a2b081fa9b55e7aca49962fc.png'), // Profile
];

// ---- Dashboard / Stack ----
const DASHBOARD = [
  u('e4a14a054_file_0000000014cc821197a44e24a1a46272.png'), // stack banner default
];

// ---- VIP level logos (Dashboard VIP tab + Profile) ----
const VIP = [
  u('3e04a9a62_generated_image.png'), // Bronze
  u('dab6ce874_generated_image.png'), // Silver
  u('fb7b17675_generated_image.png'), // Gold
  u('a522ed354_generated_image.png'), // Platinum
  u('1e31ecaa4_generated_image.png'), // Diamond
];

// ---- PromoWelcome ----
const PROMO = [
  u('f23530b9f_file_00000000588c81f7b3cdd650f71b7b28.png'), // promo banner
];

// ---- Airdrop page ----
const AIRDROP = [
  u('c36d89e4b_file_000000000d648211a1ae80116606f30d.png'), // BOUNTY token banner
];

// ---- Bonus page banners (Supabase media bucket) ----
const BONUS = [
  `${SUPABASE_URL}/storage/v1/object/public/media/bonus/weekly-bonus.png`,
  `${SUPABASE_URL}/storage/v1/object/public/media/bonus/monthly-bonus.png`,
];

// ---- Game card cover images (Home lobby grid) ----
const GAME_CARDS = [
  u('580f5a5e8_file_00000000f1f081fb9825395d20f29cb7.png'), // free-spin
  u('af2b94fcd_InShot_20260717_194156078.jpg'),              // wild-bounty
  u('162440517_generated_image.png'),                        // hi-lo
  u('22ada4a2e_generated_image.png'),                        // plinko
  u('199c00bd0_generated_image.png'),                        // super ace
  u('446327a76_mines.jpg'),                                  // mines
  u('61f59a253_aviator-game-cover.png'),                     // rocket-crash
  u('ef3b69c4c_generated_image.png'),                         // crown-coins
  u('a6f715d21_generated_image.png'),                         // big-brown
  u('2125c8cfd_generated_image.png'),                         // gates
  u('25ec953a6_generated_image.png'),                         // thimbles
];

// ---- External coin logos (PayMethod) ----
const COIN_LOGOS = [
  'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400',
  'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628',
  'https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661',
  'https://coin-images.coingecko.com/coins/images/825/large/bnb-icon2_2x.png?1696501970',
  'https://coin-images.coingecko.com/coins/images/4128/large/solana.png?1718769756',
  'https://coin-images.coingecko.com/coins/images/1094/large/photo_2026-04-13_09-59-16.png?1776048311',
  'https://coin-images.coingecko.com/coins/images/5/large/dogecoin.png?1696501409',
  'https://coin-images.coingecko.com/coins/images/2/large/litecoin.png?1696501400',
  'https://coin-images.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png?1696512369',
  'https://coin-images.coingecko.com/coins/images/12171/large/polkadot.jpg?1766533446',
  'https://coin-images.coingecko.com/coins/images/26455/large/Aptos-Network-Symbol-Black-RGB-1x.png?1761789140',
  'https://coin-images.coingecko.com/coins/images/4713/large/polygon.png?1698233745',
  'https://coin-images.coingecko.com/coins/images/17980/large/Gram_Circular_Badge.png?1781524778',
  'https://cdn.simpleicons.org/binance/F0B90B',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Trust_Wallet_logo_%282026%29.png/330px-Trust_Wallet_logo_%282026%29.png',
  'https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg',
  u('1a373c31c_file_00000000bf088207bca808f6fa5670a3.png'), // Phantom logo
];

// ---- Support panel brand icons ----
const SUPPORT = [
  'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg',
  'https://upload.wikimedia.org/wikipedia/commons/8/82/Telegram_logo.svg',
  'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg',
];

// ---- PG SOFT + JILI lobby covers ----
// The lobby's first screenful alternates PG SOFT popular titles with JILI
// popular titles, so both leading slices are preloaded on the splash. The rest
// of both catalogues (300+ covers) are warmed in the background after entry
// via PROVIDER_CARDS_REST, before the user can scroll to them.
const PG_CARD_URLS = PG_GAMES.map((g) => g.image).filter(Boolean);
const JILI_POPULAR_URLS = JILI_GAMES.filter((g) => g.cat === 2).map((g) => g.cover);
const JILI_OTHER_URLS = JILI_GAMES.filter((g) => g.cat !== 2).map((g) => g.cover);
const PG_CARDS = [...PG_CARD_URLS.slice(0, 30), ...JILI_POPULAR_URLS.slice(0, 30)];
const ENDO_CARD_URLS = ENDORPHINA_GAMES.map((g) => g.cover).filter(Boolean);
export const PROVIDER_CARDS_REST = [...PG_CARD_URLS.slice(30), ...JILI_POPULAR_URLS.slice(30), ...JILI_OTHER_URLS, ...ENDO_CARD_URLS.slice(24)];

// Only what the user actually SEES on entry (loading screen + home lobby's
// first screenful). The loading screen waits for these — keeping it short is
// what makes app entry fast.
export const CRITICAL_ASSETS = [
  ...SPLASH,
  ...BOTTOM_NAV,
  ...HOME,
  ...BANNERS,
  ...GAME_CARDS,
  ...PG_CARD_URLS.slice(0, 8),
  ...JILI_POPULAR_URLS.slice(0, 8),
];

// Everything else (other pages, coin logos, VIP badges, remaining provider
// covers) is warmed in the background right after entry, so those pages are
// still instant without delaying the app opening.
export const DEFERRED_ASSETS = [
  ...PG_CARD_URLS.slice(8, 30),
  ...JILI_POPULAR_URLS.slice(8, 30),
  ...ENDO_CARD_URLS.slice(0, 24),
  ...DASHBOARD,
  ...VIP,
  ...PROMO,
  ...AIRDROP,
  ...BONUS,
  ...COIN_LOGOS,
  ...SUPPORT,
];

// The complete list of app-wide images.
export const APP_ASSETS = [...CRITICAL_ASSETS, ...DEFERRED_ASSETS];