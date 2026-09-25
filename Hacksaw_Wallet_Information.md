# Hacksaw Gaming — Wallet Integration Information

## Operator details
- Brand / product: Golden Bounty
- Website: https://golden-bounty.com
- Currency: USD

## Wallet API (endpoints Hacksaw calls on our side)
Base URL: https://ovyrljtgviabkamomjso.supabase.co/functions/v1/hacksaw-wallet

| Action      | Endpoint (POST)                  |
|-------------|----------------------------------|
| Authenticate| https://ovyrljtgviabkamomjso.supabase.co/functions/v1/hacksaw-wallet/authenticate |
| Balance     | https://ovyrljtgviabkamomjso.supabase.co/functions/v1/hacksaw-wallet/balance |
| Bet         | https://ovyrljtgviabkamomjso.supabase.co/functions/v1/hacksaw-wallet/bet |
| Win         | https://ovyrljtgviabkamomjso.supabase.co/functions/v1/hacksaw-wallet/win |
| Rollback    | https://ovyrljtgviabkamomjso.supabase.co/functions/v1/hacksaw-wallet/rollback |
| EndSession  | https://ovyrljtgviabkamomjso.supabase.co/functions/v1/hacksaw-wallet/endsession |

Authentication: every call carries the API key shared with Hacksaw —
'Authorization: Bearer <key>' or 'X-API-Key: <key>' (Supabase secret: HACKSAW_API_KEY).

## Supabase secrets required
- HACKSAW_API_KEY — API key agreed with Hacksaw (set once issued)
- HACKSAW_CURRENCY — optional, defaults to USD
- HACKSAW_LAUNCH_BASE — Hacksaw game launch base URL (provided with API credentials)

## Notes
- Wallet callbacks: supabase/functions/hacksaw-wallet (single function, path-routed).
- Game launch: supabase/functions/hacksaw-launch-game (Supabase-JWT protected).
- Payload fields accept both camelCase and snake_case names.
- Transactions are idempotent on transaction_id (duplicates replay the stored result).
- Launch URL parameters get finalized once Hacksaw provides the launch API details.
