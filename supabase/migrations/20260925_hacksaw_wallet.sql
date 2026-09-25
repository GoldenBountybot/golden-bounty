-- Hacksaw Gaming single-wallet integration
create table if not exists public.hacksaw_sessions (
  id uuid primary key default gen_random_uuid(),
  session_token text not null unique,
  user_id uuid not null,
  game_id text,
  valid boolean not null default true,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create table if not exists public.hacksaw_transactions (
  id uuid primary key default gen_random_uuid(),
  transaction_id text not null unique,
  user_id uuid not null,
  kind text not null,
  game_id text,
  round_id text,
  amount numeric not null default 0,
  balance_after numeric,
  status text not null default 'success',
  created_at timestamptz not null default now()
);
create index if not exists hacksaw_sessions_user_idx on public.hacksaw_sessions (user_id);
create index if not exists hacksaw_tx_user_idx on public.hacksaw_transactions (user_id);
create index if not exists hacksaw_tx_round_idx on public.hacksaw_transactions (round_id);
alter table public.hacksaw_sessions enable row level security;
alter table public.hacksaw_transactions enable row level security;