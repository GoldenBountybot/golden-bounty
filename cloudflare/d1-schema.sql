-- Cloudflare D1 (SQLite) schema — auto-converted from supabase_schema.sql + 6 migrations
-- Tables: 32
-- RLS policies / triggers / plpgsql functions are Postgres-only and are handled in Worker code instead.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS "profiles" (
"id" TEXT .users(id) on delete cascade,
"email" TEXT,
"full_name" TEXT,
"role" TEXT 'user' check (role in ('user','admin')),
"avatar_url" TEXT '',
"x_username" TEXT '',
"promo_welcome_seen" INTEGER,
"referred_by" TEXT .users(id),
"tokens" REAL 0,
"last_profit_claim" TEXT,
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "wallets" (
"id" TEXT _random_uuid(),
"user_id" TEXT .users(id) on delete cascade,
"balance" REAL 0,
"wager_remaining" REAL 0,
"staked_amount" REAL 0,
"staked_at" TEXT,
"last_profit_claim" TEXT,
"cashback_claimed_loss" REAL 0,
"banned" INTEGER,
"rtp" REAL,
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "transactions" (
"id" TEXT _random_uuid(),
"user_id" TEXT .users(id) on delete cascade,
"user_email" TEXT '',
"type" TEXT 'deposit' check (type in ('deposit','withdraw','bonus','adjustment')),
"amount" REAL 0,
"status" TEXT 'pending' check (status in ('pending','approved','rejected','completed')),
"method" TEXT 'stripe',
"reference" TEXT '',
"note" TEXT '',
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "pending_rounds" (
"id" TEXT _random_uuid(),
"user_id" TEXT .users(id) on delete cascade,
"round_token" TEXT,
"game_id" TEXT,
"bet_amount" REAL 0,
"win_amount" REAL 0,
"is_free_spin" INTEGER,
"settle_mode" TEXT 'fixed' check (settle_mode in ('fixed','cap')),
"status" TEXT 'pending' check (status in ('pending','settled','expired')),
"settle_claim" TEXT '',
"expires_at" TEXT,
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "player_activity" (
"id" TEXT _random_uuid(),
"user_id" TEXT .users(id) on delete cascade,
"user_email" TEXT '',
"game_id" TEXT,
"bet" REAL 0,
"win" REAL 0,
"outcome" TEXT 'loss' check (outcome in ('win','loss','push')),
"multiplier" REAL 0,
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "game_settings" (
"id" TEXT _random_uuid(),
"game_id" TEXT,
"game_name" TEXT,
"rtp" REAL 50,
"demo_rtp" REAL 50,
"enabled" INTEGER,
"min_bet" REAL 1,
"max_bet" REAL 500,
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "crash_rounds" (
"id" TEXT _random_uuid(),
"current" INTEGER,
"round_id" INTEGER 1,
"phase" TEXT 'waiting' check (phase in ('waiting','running','crashed')),
"crash_point" REAL 1,
"wait_start" INTEGER 0,
"run_start" INTEGER 0,
"crash_at" INTEGER 0,
"final_multiplier" REAL 1,
"history" TEXT '[]',
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "payment_addresses" (
"id" TEXT _random_uuid(),
"method" TEXT ),
"network" TEXT,
"label" TEXT,
"address" TEXT '',
"qr_image_url" TEXT '',
"symbol" TEXT '',
"color" TEXT '',
"active" INTEGER,
"order" INTEGER 0,
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "solana_deposit_requests" (
"id" TEXT _random_uuid(),
"user_id" TEXT .users(id) on delete cascade,
"user_email" TEXT '',
"amount" REAL,
"pay_units" INTEGER,
"status" TEXT 'pending' check (status in ('pending','completed')),
"signature" TEXT '',
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "pgsoft_sessions" (
"id" TEXT _random_uuid(),
"user_id" TEXT .users(id) on delete cascade,
"session_token" TEXT,
"game_id" TEXT '',
"status" TEXT 'active' check (status in ('active','expired')),
"expires_at" TEXT,
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "pgsoft_transactions" (
"id" TEXT _random_uuid(),
"transaction_id" TEXT,
"kind" TEXT 'bet_payout' check (kind in ('bet_payout','adjustment')),
"game_id" TEXT '',
"bet_id" TEXT '',
"parent_bet_id" TEXT '',
"bet_amount" REAL 0,
"win_amount" REAL 0,
"transfer_amount" REAL 0,
"balance_after" REAL 0,
"updated_time" INTEGER 0,
"status" TEXT 'success' check (status in ('success','failed')),
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "user_notifications" (
"id" TEXT _random_uuid(),
"user_id" TEXT .users(id) on delete cascade,
"type" TEXT 'system' check (type in ( 'bonus_arrived','bonus_claimed','cashback_claimed','token_claimed', 'deposit_approved','withdraw_approved','withdraw_requested','system')),
"title" TEXT,
"body" TEXT '',
"amount" REAL 0,
"link" TEXT '',
"read" INTEGER,
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "support_messages" (
"id" TEXT _random_uuid(),
"user_id" TEXT .users(id) on delete cascade,
"user_email" TEXT '',
"sender" TEXT 'user' check (sender in ('user','admin','bot')),
"text" TEXT,
"kind" TEXT 'message' check (kind in ('message','agent_request','agent_connected','agent_ended')),
"show_agent_button" INTEGER,
"read" INTEGER,
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "banners" (
"id" TEXT _random_uuid(),
"title" TEXT,
"description" TEXT '',
"image_url" TEXT '',
"link" TEXT '',
"link_label" TEXT '',
"active" INTEGER,
"order" INTEGER 0,
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "site_settings" (
"id" TEXT _random_uuid(),
"name" TEXT,
"image_url" TEXT '',
"active" INTEGER,
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "bonus_settings" (
"id" TEXT _random_uuid(),
"name" TEXT,
"amount" REAL 0,
"deposit_percent" REAL 0,
"active" INTEGER,
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "task_links" (
"id" TEXT _random_uuid(),
"name" TEXT,
"label" TEXT,
"url" TEXT,
"reward" REAL 5,
"active" INTEGER,
"order" INTEGER 0,
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "avatars" (
"id" TEXT _random_uuid(),
"gender" TEXT ),
"image_url" TEXT,
"assigned_to" TEXT .users(id) on delete set null,
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "x_post_submissions" (
"id" TEXT _random_uuid(),
"user_id" TEXT .users(id) on delete cascade,
"user_email" TEXT '',
"x_username" TEXT,
"post_link" TEXT,
"status" TEXT 'pending' check (status in ('pending','approved','rejected','expired')),
"reward" REAL 10,
"claimed" INTEGER,
"reviewed_at" TEXT,
"admin_note" TEXT '',
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "agent_profiles" (
"id" TEXT _random_uuid(),
"agent_user_id" TEXT .users(id) on delete cascade,
"username" TEXT '',
"full_name" TEXT '',
"uid" TEXT '',
"country_code" TEXT '',
"country_name" TEXT '',
"active" INTEGER,
"description" TEXT '',
"created_at" TEXT,
"updated_at" TEXT
);

CREATE TABLE IF NOT EXISTS "hacksaw_sessions" (
"id" TEXT _random_uuid(),
"session_token" TEXT,
"user_id" TEXT,
"game_id" TEXT,
"valid" INTEGER,
"created_at" TEXT,
"expires_at" TEXT
);

CREATE TABLE IF NOT EXISTS "hacksaw_transactions" (
"id" TEXT _random_uuid(),
"transaction_id" TEXT,
"user_id" TEXT,
"kind" TEXT,
"game_id" TEXT,
"round_id" TEXT,
"amount" REAL 0,
"balance_after" REAL,
"status" TEXT 'success',
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "endorphina_sessions" (
"id" TEXT _random_uuid(),
"user_id" TEXT .users(id) on delete cascade,
"token" TEXT,
"game" TEXT '',
"currency" TEXT 'USD',
"status" TEXT 'active',
"expires_at" TEXT,
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "endorphina_transactions" (
"id" TEXT _random_uuid(),
"kind" TEXT,
"token" TEXT '',
"game" TEXT '',
"game_id" TEXT '',
"amount" REAL 0,
"status" TEXT 'ok',
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "jili_sessions" (
"id" TEXT _random_uuid(),
"user_id" TEXT .profiles(id) on delete cascade,
"session_token" TEXT,
"game_id" INTEGER 0,
"status" TEXT 'active',
"expires_at" TEXT,
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "jili_transactions" (
"id" INTEGER,
"tx_key" TEXT,
"kind" TEXT,
"user_id" TEXT,
"game" INTEGER 0,
"bet_amount" REAL 0,
"winlose_amount" REAL 0,
"delta" REAL 0,
"balance_after" REAL,
"status" TEXT 'success',
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "pp_partners" (
"id" TEXT _random_uuid(),
"name" TEXT,
"api_key" TEXT,
"status" TEXT 'active',
"currency" TEXT 'USD',
"wallet_url" TEXT,
"wallet_token" TEXT,
"rtp" REAL 50,
"min_bet" REAL 0.01,
"max_bet" REAL 500,
"games" TEXT [] NOT NULL DEFAULT '{}',
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "pp_sessions" (
"id" TEXT _random_uuid(),
"partner_id" TEXT _partners(id),
"session_token" TEXT,
"external_player_id" TEXT,
"game_id" TEXT,
"currency" TEXT 'USD',
"mock_balance" REAL,
"balance" REAL,
"valid" INTEGER,
"expires_at" TEXT,
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "pp_rounds" (
"id" TEXT _random_uuid(),
"session_id" TEXT _sessions(id),
"round_token" TEXT,
"game_id" TEXT,
"bet_amount" REAL,
"settle_mode" TEXT,
"win_amount" REAL,
"status" TEXT 'pending',
"expires_at" TEXT,
"created_at" TEXT,
"settled_at" TEXT
);

CREATE TABLE IF NOT EXISTS "pp_transactions" (
"id" TEXT _random_uuid(),
"partner_id" TEXT,
"session_id" TEXT,
"tx_id" TEXT,
"kind" TEXT,
"amount" REAL,
"balance_after" REAL,
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "wg_sessions" (
"id" TEXT _random_uuid(),
"user_id" TEXT .users(id) on delete cascade,
"kind_id" TEXT '',
"status" TEXT 'active',
"expires_at" TEXT,
"created_at" TEXT
);

CREATE TABLE IF NOT EXISTS "wg_transactions" (
"id" TEXT _random_uuid(),
"kind" TEXT,
"account" TEXT '',
"session_token" TEXT '',
"kind_id" TEXT '',
"record_id" TEXT '',
"porder_id" TEXT '',
"bet_money" REAL 0,
"valid_bet" REAL 0,
"win" REAL 0,
"delta" REAL 0,
"status" TEXT 'ok',
"created_at" TEXT
);
