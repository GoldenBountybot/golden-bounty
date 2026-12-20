import { useState, useEffect } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useNavigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import UserBannedError from '@/components/UserBannedError';
import ScrollToTop from './components/ScrollToTop';
import { tgWebApp } from '@/lib/telegram';
// Add page imports here
import Home from './pages/Home';
import HiLo from './pages/HiLo';
import Plinko from './pages/Plinko';
import Mines from './pages/Mines';
import FullHouse from './pages/FullHouse';
import RocketCrash from './pages/RocketCrash';
import CrownCoins from './pages/CrownCoins';
import BigBrown from './pages/BigBrown';
import Thimbles from './pages/Thimbles';
import PgGame from './pages/PgGame';
import JiliGame from './pages/JiliGame';
import EndorphinaGame from './pages/EndorphinaGame';
import WgGame from './pages/WgGame';
import FreeSpin from './pages/FreeSpin';
import ProviderGame from './pages/ProviderGame';
import Login from './pages/Login';
import Register from './pages/Register';
import PromoWelcome from './pages/PromoWelcome';
import Dashboard from './pages/Dashboard';
import Wallet from './pages/Wallet';
import Admin from './pages/Admin';
import Profile from './pages/Profile';
import HistoryPage from './pages/HistoryPage';
import Notifications from './pages/Notifications';
import PayMethod from './pages/PayMethod';
import Withdraw from './pages/Withdraw';
import About from './pages/About';
import Terms from './pages/Terms';
import Agreement from './pages/Agreement';
import Privacy from './pages/Privacy';
import ResponsibleGaming from './pages/ResponsibleGaming';
import Licenses from './pages/Licenses';
import Faq from './pages/Faq';
import Bonus from './pages/Bonus';
import BonusTurnover from './pages/BonusTurnover';
import BonusOffer from './pages/BonusOffer';
import LiveSupport from './pages/LiveSupport';
import Referrals from './pages/Referrals';
import Events from './pages/Events';
import Swap from './pages/Swap';
import MigrateTelegram from './pages/MigrateTelegram';
import AgentPanel from './pages/AgentPanel';
import Agents from './pages/Agents';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminRoute from '@/components/AdminRoute';
import BottomNavLayout from '@/components/BottomNavLayout';
import NotificationToaster from '@/components/NotificationToaster';
import TelegramBackButton from '@/components/TelegramBackButton';
import PromoWelcomeGate from '@/components/PromoWelcomeGate';
import GeoBlockGate from '@/components/GeoBlockGate';
import AppLoadingScreen from '@/components/AppLoadingScreen';
import { LanguageProvider } from '@/lib/LanguageContext';
import { TonConnectUIProvider } from '@tonconnect/ui-react';
import { preloadAssets, preloadDynamicAssets, preloadAllGameAssets, preloadImage } from '@/lib/assetPreloader';
import { CRITICAL_ASSETS, DEFERRED_ASSETS, PROVIDER_CARDS_REST } from '@/lib/appAssets';
import { base44 } from '@/api/base44Client';
import { SUPABASE_URL } from '@/api/supabaseClient';
import { isStandaloneApp } from '@/lib/isStandaloneApp';
import { warmAllAccountData } from '@/lib/warmAccount';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isAuthenticated, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const loading = isLoadingPublicSettings || isLoadingAuth;

  // Bot buttons now launch the app through the Main Mini App link with a
  // startapp payload — route straight to the matching screen on entry
  // (freespins -> the Free Spin page).
  const startParamNavigate = useNavigate();
  useEffect(() => {
    const sp = tgWebApp()?.initDataUnsafe?.start_param;
    if (sp === 'freespin') startParamNavigate('/free-spin');
  }, []);

  // No splash image — the app opens straight on the branded loading screen and
  // stays there until every app image is downloaded AND decoded, so nothing is
  // ever seen loading in after entry.
  const [staticReady, setStaticReady] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  // The loading screen stays up until auth AND every app image (static assets
  // plus admin-uploaded banners / QR codes / avatars) is fully decoded.
  const showLoadingScreen = loading || !staticReady || !dataReady;

  useEffect(() => {
    // The loading screen's own background + logo first, so it paints instantly.
    preloadImage('/gamora-emblem.webp');
    preloadImage('https://cdn.jsdelivr.net/gh/GoldenBountybot/golden-bounty-assets@main/b44/c39869f00_file_000000003b6c821193c37e7c968d77f2.png');
    // Account data (profile, transactions, history, stake numbers) is fetched
    // WHILE the images download — waiting until the loading screen finished
    // was what made the account data appear seconds after entry.
    // Hold the loading screen until the CURRENT account's data has actually
    // landed, so the user never sees details updating after entering.
    // Account data is warmed in the effect below — only AFTER authentication
    // finished, otherwise the requests run without a session and return nothing.
    // Track static preload progress (0..100) for the loading bar; dynamic
    // assets don't report progress so we just fold them into the final 100.
    // Only the first-screen assets block entry — everything else is warmed
    // afterwards, so opening the app is fast.
    preloadAssets(CRITICAL_ASSETS, (p) => setLoadProgress(Math.min(p, 95)), false, true, true)
      .then(() => { setStaticReady(true); setLoadProgress(100); })
      .catch(() => setStaticReady(true));
    // The lobby's first row (game cards + banners) must be fully decoded before
    // entry, so the screen is held up to 3.2s instead of 1.2s — the extra ~2s
    // is exactly what stops cards and banners from visibly downloading once the
    // app is open. Anything still missing keeps loading in the background.
    const staticCap = setTimeout(() => { setStaticReady(true); setLoadProgress(100); }, 3200);
    // Global safety net: no matter what happens (a hanging CDN, a stalled
    // decode, anything), never let the loading screen trap the user — force
    // the app open after 15s so they can use it even with missing assets.
    const safety = setTimeout(() => {
      setStaticReady(true);
      setDataReady(true);
      setLoadProgress(100);
    }, 7000);
    return () => { clearTimeout(staticCap); clearTimeout(safety); };
  }, []);

  // Preload EVERY account dataset (profile name/username, wallet, transactions,
  // game history, stake, notifications) while the loading screen is still up —
  // but only once authentication resolved, so the requests actually carry the
  // signed-in session. Inside Telegram this is what made the profile open empty:
  // the warm-up ran before the account was authenticated.
  useEffect(() => {
    if (isLoadingAuth) return;
    if (!isAuthenticated) { setDataReady(true); return; }
    let alive = true;
    // Admin-uploaded banners, live banners, QR codes and the avatar are only
    // known once the session exists — they are fetched and decoded here, while
    // the loading screen is still up, so none of them pops in after entry.
    Promise.all([warmAllAccountData(), preloadDynamicAssets(base44)])
      .finally(() => { if (alive) setDataReady(true); });
    // Account data that is slow to arrive fills in on its own after entry.
    const dataCap = setTimeout(() => { if (alive) setDataReady(true); }, 3200);
    return () => { alive = false; clearTimeout(dataCap); };
  }, [isLoadingAuth, isAuthenticated]);

  // The boot background video in index.html sits behind the app until the
  // loading screen is gone — remove it so it never shows behind the real UI.
  useEffect(() => {
    if (showLoadingScreen) return;
    const bootVideo = document.getElementById('boot-bg-video');
    if (bootVideo) bootVideo.pause();
    const boot = document.getElementById('boot-bg');
    if (boot) boot.remove();
  }, [showLoadingScreen]);

  // Once the loading screen is done, warm all game assets in the background so they
  // are already cached when the user taps into a game — near-instant load.
  useEffect(() => {
    if (showLoadingScreen) return;
    // Warm the remaining PG SOFT + JILI lobby covers (beyond the first
    // screenful) at low priority so scrolling the lobby never shows an image
    // downloading.
    preloadAssets(DEFERRED_ASSETS, null, true, false, true);
    preloadAssets(PROVIDER_CARDS_REST, null, true);
    const t = setTimeout(() => { preloadAllGameAssets(); }, 300);
    return () => clearTimeout(t);
  }, [showLoadingScreen]);

  // The promo/referral check runs while the loading screen is still up, so the
  // promo code banner is ready the instant the app opens (it used to wait for
  // the loading screen to finish, then do a slow referral check, then navigate).
  if (showLoadingScreen) {
    return (
      <>
        <PromoWelcomeGate />
        <AppLoadingScreen progress={loadProgress} />
      </>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'user_banned') {
      return <UserBannedError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <>
    <TelegramBackButton />
    <NotificationToaster />
    <PromoWelcomeGate />
    <GeoBlockGate />
    <Routes>
      {/* Public auth pages — no login required */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Public lobby — viewable without login */}
      <Route path="/" element={<Home />} />

      {/* Partner (B2B) hosted game — public route, session-token auth via pp-launch */}
      <Route path="/provider-game" element={<ProviderGame />} />

      {/* Everything below requires authentication */}
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/promo-welcome" element={<PromoWelcome />} />

        {/* Game pages — own headers, no bottom nav */}
        <Route path="/free-spin" element={<FreeSpin />} />
        <Route path="/games/hi-lo" element={<HiLo />} />
        <Route path="/games/plinko" element={<Plinko />} />
        <Route path="/games/mines" element={<Mines />} />
        <Route path="/games/fullhouse" element={<FullHouse />} />
        <Route path="/games/rocket-crash" element={<RocketCrash />} />
        <Route path="/games/crown-coins" element={<CrownCoins />} />
        <Route path="/games/big-brown" element={<BigBrown />} />
        <Route path="/games/thimbles" element={<Thimbles />} />
        <Route path="/games/pg/:gameId" element={<PgGame />} />
        <Route path="/games/jili/:gameId" element={<JiliGame />} />
        <Route path="/games/endorphina/:gameId" element={<EndorphinaGame />} />
        <Route path="/games/wg/:gameId" element={<WgGame />} />

        {/* Admin — admin-only */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<Admin />} />
        </Route>

        {/* App pages — persistent bottom nav */}
        <Route element={<BottomNavLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/pay" element={<PayMethod />} />
          <Route path="/withdraw" element={<Withdraw />} />
          <Route path="/about" element={<About />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/agreement" element={<Agreement />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/responsible-gaming" element={<ResponsibleGaming />} />
          <Route path="/licenses" element={<Licenses />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/bonus" element={<Bonus />} />
          <Route path="/bonus-turnover" element={<BonusTurnover />} />
          <Route path="/bonus-offer/:id" element={<BonusOffer />} />
          <Route path="/live-support" element={<LiveSupport />} />
          <Route path="/referrals" element={<Referrals />} />
          <Route path="/events" element={<Events />} />
          <Route path="/swap" element={<Swap />} />
          <Route path="/migrate" element={<MigrateTelegram />} />
          <Route path="/agent" element={<AgentPanel />} />
          <Route path="/agents" element={<Agents />} />
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </>
  );
};


function App() {

  return (
    <AuthProvider>
      <LanguageProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <ScrollToTop />
            <TonConnectUIProvider manifestUrl={`${SUPABASE_URL}/functions/v1/tonconnect-manifest`}>
              <AuthenticatedApp />
            </TonConnectUIProvider>
          </Router>
          <Toaster />
        </QueryClientProvider>
      </LanguageProvider>
    </AuthProvider>
  )
}

export default App