-- B2B provider platform: partners launch OUR in-house games for their players.
-- pp_partners    : one row per partner app (API key + their wallet endpoint).
-- pp_sessions    : each launch creates a session the hosted game uses for wallet ops.
-- pp_rounds      : server-side pre-decided round outcomes (same model as beginRound/settleBet).
-- pp_transactions: idempotent wallet movement log (bet / win / rollback).
create table if not exists pp_partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  api_key text not null unique,
  status text not null default 'active',
  currency text not null default 'USD',
  wallet_url text,
  wallet_token text,
  rtp numeric not null default 50,
  min_bet numeric not null default 0.01,
  max_bet numeric not null default 500,
  games text[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table pp_partners enable row level security;

create table if not exists pp_sessions (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references pp_partners(id),
  session_token text not null unique,
  external_player_id text not null,
  game_id text not null,
  currency text not null default 'USD',
  mock_balance numeric,
  balance numeric,
  valid boolean not null default true,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table pp_sessions enable row level security;
create index if not exists pp_sessions_token_idx on pp_sessions(session_token);

create table if not exists pp_rounds (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references pp_sessions(id),
  round_token text not null unique,
  game_id text not null,
  bet_amount numeric not null,
  settle_mode text not null,
  win_amount numeric not null,
  status text not null default 'pending',
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  settled_at timestamptz
);
alter table pp_rounds enable row level security;
create index if not exists pp_rounds_session_idx on pp_rounds(session_id);

create table if not exists pp_transactions (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null,
  session_id uuid,
  tx_id text not null unique,
  kind text not null,
  amount numeric not null,
  balance_after numeric,
  created_at timestamptz not null default now()
);
alter table pp_transactions enable row level security;
