# Foresight

**Creator intelligence for the on-chain era.**

Foresight aggregates growth signals across YouTube, TikTok, X, GitHub, Spotify, and Substack — scoring creators on their breakout potential before the market catches up.

---

## Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Framework   | Next.js 15 (App Router)             |
| Auth        | Privy (social + wallet)             |
| Database    | Supabase (Postgres + RLS)           |
| On-chain    | Helius (Solana RPC), Birdeye        |
| Styling     | Tailwind CSS                        |
| Deploy      | Vercel                              |

---

## Local development

```bash
# 1. Clone
git clone https://github.com/frex1307/foresight.git
cd foresight

# 2. Install dependencies
npm install

# 3. Environment variables
cp .env.example .env.local
# Fill in all values (see .env.example)

# 4. Set up Supabase schema
# Open supabase-schema.sql and run in your Supabase SQL editor

# 5. Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Vercel via CLI (VPS)

```bash
# Install Vercel CLI globally
npm install -g vercel

# Login
vercel login

# First deploy (from project root)
vercel

# Production deploy
vercel --prod
```

### Environment variables on Vercel

```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add BIRDEYE_API_KEY
vercel env add HELIUS_API_KEY
vercel env add NEXT_PUBLIC_PRIVY_APP_ID
vercel env add NEXT_PUBLIC_APP_URL
```

Or set them all at once in the Vercel dashboard under **Settings → Environment Variables**.

---

## Project structure

```
foresight/
├── app/
│   ├── (auth)/login/          ← Login page (Privy)
│   ├── (dashboard)/
│   │   ├── dashboard/         ← Overview with hot list
│   │   ├── creators/          ← Browse & filter creators
│   │   ├── creators/[id]/     ← Creator detail + score breakdown
│   │   ├── watchlist/         ← Personal watchlist with alerts
│   │   └── alerts/            ← Notification center
│   ├── api/
│   │   ├── scout/             ← POST: run AI scout engine
│   │   ├── creators/          ← GET: list/filter creators
│   │   ├── watchlist/         ← GET/POST/DELETE: watchlist management
│   │   └── alerts/            ← GET/PATCH: alerts
│   └── page.tsx               ← Landing page
├── lib/
│   ├── scorer.ts              ← Foresight scoring engine
│   ├── birdeye.ts             ← Birdeye API client
│   ├── helius.ts              ← Helius API client
│   └── supabase.ts            ← Supabase client
├── hooks/
│   ├── use-creators.ts
│   └── use-watchlist.ts
└── types/index.ts             ← Shared TypeScript types
```

---

## Scoring model

The Foresight score (0–100) is a weighted composite across four dimensions:

| Dimension       | Weight | Signal source                          |
|-----------------|--------|----------------------------------------|
| Growth rate     | 35%    | Follower delta / baseline (7d)         |
| Viral potential | 30%    | Engagement rate + view velocity        |
| Timing          | 20%    | Score acceleration vs previous period  |
| Niche fit       | 15%    | Content niche specificity classifier   |

---

## API partners

- **[Birdeye](https://birdeye.so)** — token overview, trending, trade history
- **[Helius](https://helius.xyz)** — Solana RPC, wallet activity, token holders
- **[Privy](https://privy.io)** — social login + embedded wallets
- **[Supabase](https://supabase.com)** — database, auth, row-level security

---

## License

MIT
