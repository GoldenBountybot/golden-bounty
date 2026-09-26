# Golden Bounty — B2B Game Provider Integration

Serve Golden Bounty in-house games inside YOUR app. The model is identical to
how operators consume JILI / PG SOFT: your backend requests a game launch, we
return a hosted game URL to embed, and during play our game server calls YOUR
wallet API for every bet and win. Player money never touches our balance.

## 1. Games

| game_id | Game | Settlement |
| --- | --- | --- |
| plinko | Plinko | fixed (server-decided outcome) |
| fullhouse | Full House | fixed |
| crown-coins | Crown Coins | fixed |
| mines | Mines | cap (player cash-out, server caps max win) |
| hi-lo | Hi-Lo | cap |
| rocket-crash | Rocket Crash | cap |
| thimbles | Thimbles | cap |
| big-brown | Big Brown | cap |

Free Spin is not available for partners.

## 2. Launch API (you call us)

`POST https://ovyrljtgviabkamomjso.supabase.co/functions/v1/pp-launch`

```json
{
  "api_key": "<your api key>",
  "player_id": "<your player's id>",
  "game_id": "mines"
}
```

Response:

```json
{
  "ok": true,
  "url": "https://golden-bounty.com/provider-game?sessionToken=...&gameId=mines",
  "session_token": "...",
  "currency": "USD",
  "expires_at": "2026-09-27T00:00:00.000Z"
}
```

Open `url` in an iframe or webview. Sessions are valid 24 hours. One session =
one game; launch again with a different `game_id` to open another game.

Errors: `unauthorized`, `unknown-game`, `game-not-allowed`, `missing-params`.

## 3. Wallet API (we call you)

Provide one HTTPS endpoint that accepts JSON POST and returns JSON. Every call
carries `Authorization: Bearer <wallet_token>` (the token you give us).

```json
{
  "action": "getbalance | bet | win | rollback",
  "player_id": "<your player's id>",
  "tx_id": "<unique id, use for idempotency>",
  "amount": 1.50,
  "currency": "USD"
}
```

Response:

```json
{ "ok": true, "balance": 123.45 }
{ "ok": false, "error": "insufficient_funds" }
```

- `getbalance` — return the player's current balance.
- `bet` — debit `amount` immediately. Reject with `insufficient_funds` if the
  balance is too low.
- `win` — credit `amount` (the server-decided win; `tx_id` is unique per credit).
- `rollback` — refund `amount` (recovery after a failed round creation).

`tx_id` is unique per call — store it and replay the stored result on duplicates.

## 4. Security model

- Round outcomes are decided server-side from the configured RTP; a 'fixed'
  game credits exactly the server's outcome and a 'cap' game credits at most
  the server's cap. The game client can never inflate a win.
- The bet is debited at round start; an unsettled round (player closes the
  page) expires after 1 hour.
- Your api key and wallet token are stored per partner and never exposed to
  players' browsers.

## 5. Test wallet

For integration testing before your wallet API is ready, a partner can be
configured with the built-in mock wallet (players start with a 1000.00 test
balance) — ask Golden Bounty support to enable it.
