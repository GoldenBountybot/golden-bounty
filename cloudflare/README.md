# Cloudflare-এ ডিপ্লয়

## একবারের সেটআপ (আপনার কাজ)

1. cloudflare.com-এ ফ্রি অ্যাকাউন্ট খুলুন
2. Workers & Pages → Create → Pages → আপনার এই GitHub রিপো কানেক্ট করুন
   - Build command: `npm run build`
   - Build output: `dist`
3. My Profile → API Tokens → Create Token → "Edit Cloudflare Workers" টেমপ্লেট → টোকেন কপি
4. GitHub রিপো → Settings → Secrets and variables → Actions → দুটো secret যোগ করুন:
   - `CLOUDFLARE_API_TOKEN` = ওই টোকেন
   - `CLOUDFLARE_ACCOUNT_ID` = Cloudflare ড্যাশবোর্ডের Account ID

এরপর প্রতিবার `main`-এ পুশ করলেই সাইট অটো ডিপ্লয় হবে।

## ডেটাবেস (D1)

```bash
npx wrangler d1 create golden-bounty
```

যে `database_id` আসবে সেটা `cloudflare/wrangler.toml`-এ বসাতে হবে।
