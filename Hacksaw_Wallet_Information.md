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

Message authentication: **shared secret** — every request carries the secret inside
the payload (`"secret" field`). The same value is also accepted via
'Authorization: Bearer <key>' or 'X-API-Key: <key>' headers for operator-side testing.
The secret will be shared with Hacksaw over a secure channel once issued
(Supabase secret: HACKSAW_API_KEY).

## Supabase secrets required
- HACKSAW_API_KEY — API key agreed with Hacksaw (set once issued)
- HACKSAW_CURRENCY — optional, defaults to USD
- HACKSAW_LAUNCH_BASE — Hacksaw game launch base URL (provided with API credentials)

## Answers to Hacksaw's integration questions
- Message authentication method: shared secret (secret field in the request payload) — no HMAC headers needed.
- Base wallet credentials: the single shared secret above; no per-call token or partner login is required.
- We use the default endpoint approach: one base URL, actions routed by path suffix (see table above).
- We are ready to run the integration against your wallet tester (wallet-tester.hacksawgaming.com) as soon as staging partner credentials are issued.

## Response format (Hacksaw wallet spec)
Every wallet call returns HTTP 200 with a JSON body:
- Success: `{ "statusCode": 0, "accountBalance": 123.45, "accountCurrency": "USD", "transactionId": "...", "playerId": "..." }`
  (operator-style `balance` / `currency` fields are included too for compatibility)
- Business error: `{ "statusCode": <non-zero>, "message": "..." }` — still HTTP 200
- A failed shared-secret check returns HTTP 401.

statusCode map:
| statusCode | Meaning |
|---|---|
| 0 | OK |
| 1 | Invalid request (missing/invalid parameters) |
| 2 | Unauthorized (bad shared secret) |
| 3 | Player not found |
| 4 | Session not found or expired |
| 5 | Insufficient funds |
| 6 | Transaction not found (rollback target) |
| 7 | Previous transaction attempt failed |
| 9 | Internal error |

## Notes
- Wallet callbacks: supabase/functions/hacksaw-wallet (single function, path-routed).
- Game launch: supabase/functions/hacksaw-launch-game (Supabase-JWT protected).
- Payload fields accept both camelCase and snake_case names.
- Transactions are idempotent on transaction_id (duplicates replay the stored result).
- Launch URL parameters get finalized once Hacksaw provides the launch API details.