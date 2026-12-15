import React, { useEffect, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Trophy, TrendingDown, History as HistoryIcon, Wallet } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import BackButton from '@/components/BackButton';
import AnimatedNumber from '@/components/AnimatedNumber';
import { useLanguage } from '@/lib/LanguageContext';
import { formatDateTime } from '@/lib/dateFormat';
import PeriodTabs, { periodStart } from '@/components/history/PeriodTabs';
import BetStatsPanel from '@/components/history/BetStatsPanel';
import { gameLabel } from '@/lib/gameLabel';
import { getProfileCache } from '@/lib/profileCache';
import { getCurrentUserIdSync } from '@/lib/currentUserId';

const SANS = "'Inter', 'Poppins', ui-sans-serif, system-ui, -apple-system, sans-serif";

const OUTCOME_META = {
  win:  { color: '#34d399', bg: 'rgba(52,211,153,0.14)', border: 'rgba(52,211,153,0.4)', label: 'Win' },
  loss: { color: '#f87171', bg: 'rgba(248,113,113,0.14)', border: 'rgba(248,113,113,0.4)', label: 'Loss' },
  push: { color: '#fb923c', bg: 'rgba(251,146,60,0.14)', border: 'rgba(251,146,60,0.4)', label: 'Push' },
};

const TX_META = {
  deposit:  { color: '#34d399', bg: 'rgba(52,211,153,0.14)', border: 'rgba(52,211,153,0.4)', label: 'Deposit' },
  withdraw: { color: '#f87171', bg: 'rgba(248,113,113,0.14)', border: 'rgba(248,113,113,0.4)', label: 'Withdraw' },
  bonus:    { color: '#D4AF37', bg: 'rgba(212,175,55,0.14)', border: 'rgba(212,175,55,0.4)', label: 'Bonus' },
  adjustment: { color: '#fb923c', bg: 'rgba(251,146,60,0.14)', border: 'rgba(251,146,60,0.4)', label: 'Adjustment' },
};

function StatCard({ icon: Icon, label, value, color, prefix = '' }) {
  return (
    <div
      className="dash-card p-4 flex items-center gap-3"
      style={{ animation: 'dashFadeIn 400ms ease both' }}
    >
      <div
        className="flex items-center justify-center w-11 h-11 rounded-xl shrink-0"
        style={{ background: color.bg, border: `1px solid ${color.border}` }}
      >
        <Icon className="w-5 h-5" style={{ color: color.color }} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold tracking-wider uppercase" style={{ color: 'rgba(255,255,255,0.5)' }}>{label}</p>
        <AnimatedNumber
          value={value}
          prefix={prefix}
          decimals={2}
          className="text-lg font-extrabold tabular-nums"
          style={{ color: color.color, fontFamily: SANS }}
        />
      </div>
    </div>
  );
}

export default function HistoryPage() {
  const { t } = useLanguage();
  // Seed from the warm account cache so history paints instantly on entry; the
  // full (larger) history still loads in the background right after.
  const cached = getProfileCache();
  const sumTotals = (txs, acts) => {
    let dep = 0, wd = 0, win = 0, loss = 0;
    (txs || []).forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      const ok = tx.status === 'completed' || tx.status === 'approved';
      if (tx.type === 'deposit' && ok) dep += amt;
      if (tx.type === 'withdraw' && ok) wd += amt;
    });
    (acts || []).forEach((a) => {
      if (a.outcome === 'win') win += Number(a.win) || 0;
      else if (a.outcome === 'loss') loss += Number(a.bet) || 0;
    });
    return { deposit: dep, withdraw: wd, win, loss };
  };
  const [loading, setLoading] = useState(!(cached.txs && cached.activity));
  const [error, setError] = useState(false);
  const [totals, setTotals] = useState(() => sumTotals(cached.txs, cached.activity));
  const [transactions, setTransactions] = useState(() => (cached.txs || []).filter((x) => x.type === 'deposit' || x.type === 'withdraw'));
  const [activities, setActivities] = useState(cached.activity || []);
  const [view, setView] = useState('games'); // 'games' | 'wallet'
  const [period, setPeriod] = useState('daily'); // daily | weekly | monthly | lifetime

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        // The user id is already known synchronously from the stored session,
        // so the queries start immediately instead of waiting for a profile
        // round-trip first.
        const uid = getCurrentUserIdSync() || (await base44.auth.me())?.id;
        if (!uid || !active) return;
        const [txs, acts] = await Promise.all([
          base44.entities.Transaction.filter({ user_id: uid }, '-created_date', 500).catch(() => []),
          base44.entities.PlayerActivity.filter({ user_id: uid }, '-created_date', 1000).catch(() => []),
        ]);
        if (!active) return;

        let dep = 0, wd = 0, win = 0, loss = 0;
        txs.forEach((tx) => {
          const amt = Number(tx.amount) || 0;
          const ok = tx.status === 'completed' || tx.status === 'approved';
          if (tx.type === 'deposit' && ok) dep += amt;
          if (tx.type === 'withdraw' && ok) wd += amt;
        });
        acts.forEach((a) => {
          const w = Number(a.win) || 0;
          const b = Number(a.bet) || 0;
          if (a.outcome === 'win') win += w;
          else if (a.outcome === 'loss') loss += b;
        });

        setTotals({ deposit: dep, withdraw: wd, win, loss });
        setTransactions(txs.filter((x) => x.type === 'deposit' || x.type === 'withdraw'));
        setActivities(acts);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const net = totals.win - totals.loss;

  // Bets inside the selected period (daily / weekly / monthly / lifetime).
  const from = periodStart(period);
  const periodActivities = activities.filter((a) => {
    if (!from) return true;
    const ts = new Date(a.created_date).getTime();
    return isFinite(ts) && ts >= from;
  });
  const periodStats = periodActivities.reduce((s, a) => {
    const bet = Number(a.bet) || 0;
    const win = Number(a.win) || 0;
    s.bet += bet;
    s.win += win;
    s.loss += Math.max(0, bet - win);
    s.rounds += 1;
    return s;
  }, { bet: 0, win: 0, loss: 0, rounds: 0 });

  return (
    <div className="flex flex-col min-h-screen pb-24" style={{ background: '#0D0D0D', fontFamily: SANS }}>
      <div className="pointer-events-none fixed inset-0 z-0" style={{ background: 'radial-gradient(120% 60% at 50% -10%, rgba(212,175,55,0.10), transparent 60%), radial-gradient(80% 50% at 100% 110%, rgba(212,175,55,0.05), transparent 60%), url(https://base44.app/api/apps/6b1fac6f5372e15c5abc24d2/files/mp/public/6b1fac6f5372e15c5abc24d2/179c569bf7b1b446c60093c769a77a18_bg-purple.png) center/cover no-repeat', backgroundAttachment: 'fixed' }} />

      <header
        className="sticky top-0 z-20 backdrop-blur-xl"
        style={{ background: 'rgba(13,13,13,0.78)', borderBottom: '1px solid rgba(212,175,55,0.22)' }}
      >
        <div className="max-w-none mx-auto px-4 py-3 flex items-center gap-3">
          <BackButton href="/" label={t('Back')} />
          <div className="flex-1 flex items-center justify-center gap-2">
            <HistoryIcon className="w-5 h-5" style={{ color: '#D4AF37' }} />
            <h1 className="text-lg font-extrabold" style={{ color: '#D4AF37' }}>{t('History')}</h1>
          </div>
          <div className="w-10" />
        </div>
      </header>

      <main className="relative z-10 max-w-none mx-auto w-full px-4 py-6">
        {/* Summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <StatCard icon={ArrowDownToLine} label={t('Total Deposit')} value={totals.deposit} color={{ color: '#34d399', bg: 'rgba(52,211,153,0.14)', border: 'rgba(52,211,153,0.4)' }} prefix="$" />
          <StatCard icon={ArrowUpFromLine} label={t('Total Withdraw')} value={totals.withdraw} color={{ color: '#f87171', bg: 'rgba(248,113,113,0.14)', border: 'rgba(248,113,113,0.4)' }} prefix="$" />
          <StatCard icon={Trophy} label={t('Total Win')} value={totals.win} color={{ color: '#D4AF37', bg: 'rgba(212,175,55,0.14)', border: 'rgba(212,175,55,0.4)' }} prefix="$" />
          <StatCard icon={TrendingDown} label={t('Total Loss')} value={totals.loss} color={{ color: '#fb923c', bg: 'rgba(251,146,60,0.14)', border: 'rgba(251,146,60,0.4)' }} prefix="$" />
        </div>

        {/* Net P/L summary */}
        <div className="dash-card p-4 mb-6 flex items-center justify-between" style={{ animation: 'dashFadeIn 400ms ease both' }}>
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5" style={{ color: '#D4AF37' }} />
            <span className="text-sm font-semibold" style={{ color: 'rgba(255,255,255,0.8)' }}>{t('Net P/L')}</span>
          </div>
          <span className="text-xl font-extrabold tabular-nums" style={{ color: net >= 0 ? '#34d399' : '#f87171' }}>
            {net >= 0 ? '+' : '-'}${Math.abs(net).toFixed(2)}
          </span>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          {[
            { id: 'games', label: t('Games') },
            { id: 'wallet', label: t('Wallet') },
          ].map((tb) => (
            <button
              key={tb.id}
              onClick={() => setView(tb.id)}
              className="px-4 py-2 rounded-xl text-sm font-bold transition-all"
              style={{
                border: view === tb.id ? '1px solid rgba(212,175,55,0.85)' : '1px solid rgba(212,175,55,0.3)',
                background: view === tb.id ? 'linear-gradient(135deg,rgba(255,215,0,0.18),rgba(200,155,60,0.08))' : 'rgba(20,17,13,0.6)',
                color: view === tb.id ? '#f5c542' : 'rgba(255,255,255,0.7)',
              }}
            >
              {tb.label}
            </button>
          ))}
        </div>

        {/* Bet stats by period */}
        <PeriodTabs value={period} onChange={setPeriod} />
        <BetStatsPanel stats={periodStats} />

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 rounded-full border-2 border-amber-400/30 border-t-amber-400 animate-spin" />
          </div>
        ) : error ? (
          <div className="dash-card p-6 text-center" style={{ color: 'rgba(255,255,255,0.6)' }}>
            {t('Failed to load')}
          </div>
        ) : view === 'games' ? (
          periodActivities.length === 0 ? (
            <div className="dash-card p-6 text-center" style={{ color: 'rgba(255,255,255,0.6)' }}>
              {t('No games played yet.')}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {periodActivities.map((a) => {
                const meta = OUTCOME_META[a.outcome] || OUTCOME_META.loss;
                const amt = a.outcome === 'win' ? (Number(a.win) || 0) : (Number(a.bet) || 0);
                return (
                  <div key={a.id} className="dash-card p-3 flex items-center justify-between" style={{ animation: 'dashFadeIn 400ms ease both' }}>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex items-center justify-center w-9 h-9 rounded-lg shrink-0" style={{ background: meta.bg, border: `1px solid ${meta.border}` }}>
                        <span className="text-xs font-extrabold" style={{ color: meta.color }}>{gameLabel(a.game_id).charAt(0)}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate" style={{ color: '#fff' }}>{gameLabel(a.game_id)}</p>
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: meta.bg, border: `1px solid ${meta.border}`, color: meta.color }}>
                          {t(meta.label)}
                        </span>
                        <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
                          {t('Bet')} ${(Number(a.bet) || 0).toFixed(2)}
                          {a.created_date ? ` · ${formatDateTime(a.created_date, { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-extrabold tabular-nums" style={{ color: a.outcome === 'win' ? '#34d399' : '#f87171' }}>
                        {a.outcome === 'win' ? '+' : '-'}${amt.toFixed(2)}
                      </p>
                      {a.multiplier > 0 && <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.5)' }}>×{a.multiplier.toFixed(2)}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : transactions.length === 0 ? (
          <div className="dash-card p-6 text-center" style={{ color: 'rgba(255,255,255,0.6)' }}>
            {t('No transactions yet.')}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {transactions.map((tx) => {
              const meta = TX_META[tx.type] || TX_META.deposit;
              const amt = Number(tx.amount) || 0;
              return (
                <div key={tx.id} className="dash-card p-3 flex items-center justify-between" style={{ animation: 'dashFadeIn 400ms ease both' }}>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center justify-center w-9 h-9 rounded-lg shrink-0" style={{ background: meta.bg, border: `1px solid ${meta.border}` }}>
                      {tx.type === 'deposit' ? <ArrowDownToLine className="w-4 h-4" style={{ color: meta.color }} /> : <ArrowUpFromLine className="w-4 h-4" style={{ color: meta.color }} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate" style={{ color: '#fff' }}>{t(meta.label)}</p>
                      <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold capitalize" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.6)' }}>
                        {tx.status}
                      </span>
                      {tx.created_date && (
                        <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                          {formatDateTime(tx.created_date, { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="text-sm font-extrabold tabular-nums shrink-0" style={{ color: meta.color }}>
                    {tx.type === 'deposit' ? '+' : '-'}${amt.toFixed(2)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}