# Cloudflare-এ চালু করার ধাপ

## ১. Cloudflare অ্যাকাউন্ট
cloudflare.com-এ ফ্রি অ্যাকাউন্ট খুলুন।

## ২. Pages প্রজেক্ট
Workers & Pages → Create → Pages → Connect to Git → এই রিপো বাছুন।
- Build command: `npm run build`
- Build output directory: `dist`

## ৩. ডেটাবেস (D1)
```bash
npx wrangler d1 create golden-bounty
npx wrangler d1 execute golden-bounty --remote --file=cloudflare/d1-schema.sql
```

## ৪. বাইন্ডিং
Pages প্রজেক্ট → Settings → Bindings:
- D1 database → Variable name: `DB` → golden-bounty
- R2 bucket → Variable name: `MEDIA` → (ফাইল আপলোডের জন্য, খালি বাকেট তৈরি করুন)

## ৫. ডিপ্লয়
`main`-এ পুশ করলেই অটো ডিপ্লয় হবে। GitHub → Settings → Secrets → Actions-এ `CLOUDFLARE_API_TOKEN` আর `CLOUDFLARE_ACCOUNT_ID` বসাতে হবে।

## কী কী কাজ করবে
- ইমেইল/পাসওয়ার্ড দিয়ে রেজিস্টার ও লগইন (`/api/auth/*`)
- সব ৩২টি টেবিল পড়া/লেখা (`/api/db/<table>`)
- ফাইল আপলোড R2-তে (`/api/storage/*`)

## এখনো বাকি
- পুরনো ৫৯টি ফাংশন (`/api/rpc/<name>`) এখনো নতুন করে লেখা হয়নি — এখন 501 রেসপন্স দেয়।
- রিয়েলটাইম আপডেট (লাইভ চ্যাট/নোটিফিকেশন) এখনো নেই।
