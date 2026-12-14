-- Cloudflare D1 (SQLite) schema
-- Converted from supabase_schema.sql + 6 migrations. Tables: 32
-- Postgres-only parts (RLS policies, triggers, plpgsql functions, auth.users FKs) are not applicable in D1.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS "profiles" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT,
  "full_name" TEXT,
  "role" TEXT NOT NULL DEFAULT 'user' check (role in ('user','admin')),
  "avatar_url" TEXT DEFAULT '',
  "x_username" TEXT DEFAULT '',
  "promo_welcome_seen" INTEGER NOT NULL DEFAULT 0,
  "uid" TEXT,
  "promo_code" TEXT,
  "promo_claimed" INTEGER NOT NULL DEFAULT 0,
  "telegram_id" TEXT,
  "telegram_username" TEXT,
  "referred_by" TEXT,
  "tokens" REAL NOT NULL DEFAULT 0,
  "staked_amount" REAL NOT NULL DEFAULT 0,
  "staked_at" TEXT,
  "last_profit_claim" TEXT,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "wallets" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL UNIQUE,
  "balance" REAL NOT NULL DEFAULT 0,
  "wager_remaining" REAL NOT NULL DEFAULT 0,
  "staked_amount" REAL NOT NULL DEFAULT 0,
  "staked_at" TEXT,
  "last_profit_claim" TEXT,
  "cashback_claimed_loss" REAL NOT NULL DEFAULT 0,
  "banned" INTEGER NOT NULL DEFAULT 0,
  "rtp" REAL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "transactions" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "user_email" TEXT DEFAULT '',
  "type" TEXT NOT NULL DEFAULT 'deposit' check (type in ('deposit','withdraw','bonus','adjustment')),
  "amount" REAL NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'pending' check (status in ('pending','approved','rejected','completed')),
  "method" TEXT DEFAULT 'stripe',
  "reference" TEXT DEFAULT '',
  "note" TEXT DEFAULT '',
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "pending_rounds" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "round_token" TEXT NOT NULL UNIQUE,
  "game_id" TEXT NOT NULL,
  "bet_amount" REAL NOT NULL DEFAULT 0,
  "win_amount" REAL NOT NULL DEFAULT 0,
  "is_free_spin" INTEGER NOT NULL DEFAULT 0,
  "settle_mode" TEXT NOT NULL DEFAULT 'fixed' check (settle_mode in ('fixed','cap')),
  "status" TEXT NOT NULL DEFAULT 'pending' check (status in ('pending','settled','expired')),
  "settle_claim" TEXT DEFAULT '',
  "expires_at" TEXT,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "player_activity" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "user_email" TEXT DEFAULT '',
  "game_id" TEXT NOT NULL,
  "bet" REAL NOT NULL DEFAULT 0,
  "win" REAL NOT NULL DEFAULT 0,
  "outcome" TEXT NOT NULL DEFAULT 'loss' check (outcome in ('win','loss','push')),
  "multiplier" REAL NOT NULL DEFAULT 0,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "game_settings" (
  "id" TEXT PRIMARY KEY,
  "game_id" TEXT NOT NULL UNIQUE,
  "game_name" TEXT NOT NULL,
  "rtp" REAL NOT NULL DEFAULT 50,
  "demo_rtp" REAL NOT NULL DEFAULT 50,
  "enabled" INTEGER NOT NULL DEFAULT 1,
  "min_bet" REAL NOT NULL DEFAULT 1,
  "max_bet" REAL NOT NULL DEFAULT 500,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "crash_rounds" (
  "id" TEXT PRIMARY KEY,
  "current" INTEGER NOT NULL DEFAULT 1,
  "round_id" INTEGER NOT NULL DEFAULT 1,
  "phase" TEXT NOT NULL DEFAULT 'waiting' check (phase in ('waiting','running','crashed')),
  "crash_point" REAL NOT NULL DEFAULT 1,
  "wait_start" INTEGER NOT NULL DEFAULT 0,
  "run_start" INTEGER NOT NULL DEFAULT 0,
  "crash_at" INTEGER NOT NULL DEFAULT 0,
  "final_multiplier" REAL NOT NULL DEFAULT 1,
  "history" TEXT NOT NULL DEFAULT '[]',
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "payment_addresses" (
  "id" TEXT PRIMARY KEY,
  "method" TEXT NOT NULL check (method in ('usdt','crypto','binance')),
  "network" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "address" TEXT DEFAULT '',
  "qr_image_url" TEXT DEFAULT '',
  "symbol" TEXT DEFAULT '',
  "color" TEXT DEFAULT '',
  "active" INTEGER NOT NULL DEFAULT 1,
  "order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "solana_deposit_requests" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "user_email" TEXT DEFAULT '',
  "amount" REAL NOT NULL,
  "pay_units" INTEGER NOT NULL UNIQUE,
  "status" TEXT NOT NULL DEFAULT 'pending' check (status in ('pending','completed')),
  "signature" TEXT DEFAULT '',
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "pgsoft_sessions" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "session_token" TEXT NOT NULL UNIQUE,
  "game_id" TEXT DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'active' check (status in ('active','expired')),
  "expires_at" TEXT,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "pgsoft_transactions" (
  "id" TEXT PRIMARY KEY,
  "transaction_id" TEXT NOT NULL UNIQUE,
  "user_id" TEXT NOT NULL,
  "kind" TEXT NOT NULL DEFAULT 'bet_payout' check (kind in ('bet_payout','adjustment')),
  "game_id" TEXT DEFAULT '',
  "bet_id" TEXT DEFAULT '',
  "parent_bet_id" TEXT DEFAULT '',
  "bet_amount" REAL NOT NULL DEFAULT 0,
  "win_amount" REAL NOT NULL DEFAULT 0,
  "transfer_amount" REAL NOT NULL DEFAULT 0,
  "balance_after" REAL NOT NULL DEFAULT 0,
  "updated_time" INTEGER NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'success' check (status in ('success','failed')),
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "user_notifications" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT,
  "type" TEXT NOT NULL DEFAULT 'system' check (type in ( 'bonus_arrived','bonus_claimed','cashback_claimed','token_claimed', 'deposit_approved','withdraw_approved','withdraw_requested','system')),
  "title" TEXT NOT NULL,
  "body" TEXT DEFAULT '',
  "amount" REAL NOT NULL DEFAULT 0,
  "link" TEXT DEFAULT '',
  "read" INTEGER NOT NULL DEFAULT 0,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "support_messages" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "user_email" TEXT DEFAULT '',
  "sender" TEXT NOT NULL DEFAULT 'user' check (sender in ('user','admin','bot')),
  "text" TEXT NOT NULL,
  "kind" TEXT NOT NULL DEFAULT 'message' check (kind in ('message','agent_request','agent_connected','agent_ended')),
  "show_agent_button" INTEGER NOT NULL DEFAULT 0,
  "read" INTEGER NOT NULL DEFAULT 0,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "banners" (
  "id" TEXT PRIMARY KEY,
  "title" TEXT NOT NULL,
  "description" TEXT DEFAULT '',
  "image_url" TEXT DEFAULT '',
  "link" TEXT DEFAULT '',
  "link_label" TEXT DEFAULT '',
  "active" INTEGER NOT NULL DEFAULT 1,
  "order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "site_settings" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "image_url" TEXT DEFAULT '',
  "active" INTEGER NOT NULL DEFAULT 1,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "bonus_settings" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "label" TEXT DEFAULT '',
  "amount" REAL NOT NULL DEFAULT 0,
  "deposit_percent" REAL NOT NULL DEFAULT 0,
  "active" INTEGER NOT NULL DEFAULT 1,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "task_links" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "label" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "reward" REAL NOT NULL DEFAULT 5,
  "active" INTEGER NOT NULL DEFAULT 1,
  "order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "avatars" (
  "id" TEXT PRIMARY KEY,
  "gender" TEXT NOT NULL check (gender in ('male','female')),
  "image_url" TEXT NOT NULL,
  "assigned_to" TEXT,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "x_post_submissions" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "user_email" TEXT DEFAULT '',
  "x_username" TEXT NOT NULL,
  "post_link" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending' check (status in ('pending','approved','rejected','expired')),
  "reward" REAL NOT NULL DEFAULT 10,
  "claimed" INTEGER NOT NULL DEFAULT 0,
  "reviewed_at" TEXT,
  "admin_note" TEXT DEFAULT '',
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "agent_profiles" (
  "id" TEXT PRIMARY KEY,
  "agent_user_id" TEXT NOT NULL UNIQUE,
  "username" TEXT NOT NULL DEFAULT '',
  "full_name" TEXT NOT NULL DEFAULT '',
  "uid" TEXT NOT NULL DEFAULT '',
  "country_code" TEXT NOT NULL DEFAULT '',
  "country_name" TEXT NOT NULL DEFAULT '',
  "active" INTEGER NOT NULL DEFAULT 1,
  "description" TEXT DEFAULT '',
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "hacksaw_sessions" (
  "id" TEXT PRIMARY KEY,
  "session_token" TEXT NOT NULL UNIQUE,
  "user_id" TEXT NOT NULL,
  "game_id" TEXT,
  "valid" INTEGER NOT NULL DEFAULT 1,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expires_at" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "hacksaw_transactions" (
  "id" TEXT PRIMARY KEY,
  "transaction_id" TEXT NOT NULL UNIQUE,
  "user_id" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "game_id" TEXT,
  "round_id" TEXT,
  "amount" REAL NOT NULL DEFAULT 0,
  "balance_after" REAL,
  "status" TEXT NOT NULL DEFAULT 'success',
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "endorphina_sessions" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "token" TEXT NOT NULL UNIQUE,
  "game" TEXT NOT NULL DEFAULT '',
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "status" TEXT NOT NULL DEFAULT 'active',
  "expires_at" TEXT NOT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "endorphina_transactions" (
  "id" TEXT PRIMARY KEY,
  "provider_id" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "user_id" TEXT,
  "token" TEXT NOT NULL DEFAULT '',
  "game" TEXT NOT NULL DEFAULT '',
  "game_id" TEXT NOT NULL DEFAULT '',
  "amount" REAL NOT NULL DEFAULT 0,
  "balance_after" REAL NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'ok',
  "response" TEXT,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
UNIQUE ("provider_id", "kind")
);

CREATE TABLE IF NOT EXISTS "jili_sessions" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL references profiles(id) on delete cascade,
  "session_token" TEXT NOT NULL UNIQUE,
  "game_id" INTEGER NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'active',
  "expires_at" TEXT,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "jili_transactions" (
  "id" INTEGER PRIMARY KEY,
  "tx_key" TEXT NOT NULL UNIQUE,
  "kind" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "game" INTEGER NOT NULL DEFAULT 0,
  "bet_amount" REAL NOT NULL DEFAULT 0,
  "winlose_amount" REAL NOT NULL DEFAULT 0,
  "delta" REAL NOT NULL DEFAULT 0,
  "balance_after" REAL,
  "status" TEXT NOT NULL DEFAULT 'success',
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "pp_partners" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "api_key" TEXT NOT NULL UNIQUE,
  "status" TEXT NOT NULL DEFAULT 'active',
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "wallet_url" TEXT,
  "wallet_token" TEXT,
  "rtp" REAL NOT NULL DEFAULT 50,
  "min_bet" REAL NOT NULL DEFAULT 0.01,
  "max_bet" REAL NOT NULL DEFAULT 500,
  "games" TEXT [] NOT NULL DEFAULT '{}',
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "pp_sessions" (
  "id" TEXT PRIMARY KEY,
  "partner_id" TEXT NOT NULL references pp_partners(id),
  "session_token" TEXT NOT NULL UNIQUE,
  "external_player_id" TEXT NOT NULL,
  "game_id" TEXT NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "mock_balance" REAL,
  "balance" REAL,
  "valid" INTEGER NOT NULL DEFAULT 1,
  "expires_at" TEXT NOT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "pp_rounds" (
  "id" TEXT PRIMARY KEY,
  "session_id" TEXT NOT NULL references pp_sessions(id),
  "round_token" TEXT NOT NULL UNIQUE,
  "game_id" TEXT NOT NULL,
  "bet_amount" REAL NOT NULL,
  "settle_mode" TEXT NOT NULL,
  "win_amount" REAL NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "expires_at" TEXT NOT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "settled_at" TEXT
);

CREATE TABLE IF NOT EXISTS "pp_transactions" (
  "id" TEXT PRIMARY KEY,
  "partner_id" TEXT NOT NULL,
  "session_id" TEXT,
  "tx_id" TEXT NOT NULL UNIQUE,
  "kind" TEXT NOT NULL,
  "amount" REAL NOT NULL,
  "balance_after" REAL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "wg_sessions" (
  "id" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "token" TEXT NOT NULL UNIQUE,
  "kind_id" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'active',
  "expires_at" TEXT NOT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "wg_transactions" (
  "id" TEXT PRIMARY KEY,
  "transfer_id" TEXT NOT NULL UNIQUE,
  "kind" TEXT NOT NULL,
  "user_id" TEXT,
  "account" TEXT NOT NULL DEFAULT '',
  "session_token" TEXT NOT NULL DEFAULT '',
  "kind_id" TEXT NOT NULL DEFAULT '',
  "record_id" TEXT NOT NULL DEFAULT '',
  "porder_id" TEXT NOT NULL DEFAULT '',
  "bet_money" REAL NOT NULL DEFAULT 0,
  "valid_bet" REAL NOT NULL DEFAULT 0,
  "win" REAL NOT NULL DEFAULT 0,
  "delta" REAL NOT NULL DEFAULT 0,
  "balance_after" REAL NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'ok',
  "response" TEXT,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Auth tables used by the Cloudflare Worker (Supabase auth.users replacement).
CREATE TABLE IF NOT EXISTS "app_users" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT NOT NULL UNIQUE,
  "password_hash" TEXT NOT NULL,
  "salt" TEXT NOT NULL,
  "created_at" INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS "app_sessions" (
  "token" TEXT PRIMARY KEY,
  "user_id" TEXT NOT NULL,
  "expires_at" INTEGER NOT NULL,
  "created_at" INTEGER NOT NULL
);

-- Which D1 shard holds each player (see cloudflare/api-lib/shard.js)
CREATE TABLE IF NOT EXISTS "user_shards" (
  "user_id" TEXT PRIMARY KEY,
  "shard" INTEGER NOT NULL DEFAULT 0,
  "created_at" TEXT
);
CREATE INDEX IF NOT EXISTS "user_shards_shard_idx" ON "user_shards" ("shard");
