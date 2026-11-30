# AGA Dispute Desk

U.S. consumer debt-rights tools: free SOL education, evidence-supported dispute organization, and admin oversight. **Not a law firm. No guarantees of debt removal or credit changes.** Initial consumer experience is free.

Homepage headline: **Before You Pay That Old Collection, Know Your Rights.**

## Quick start (no paid credentials)

```bash
npm ci
npm run db:migrate
ALLOW_DEMO_SEED=true npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Role | Email | Password |
| --- | --- | --- |
| Customer | `jordan.lee@example.com` | `ChangeMe-Customer-2026` |
| Admin | `admin@aga-demo.local` | `ChangeMe-Admin-2026` |

Free public tool: `/tools/sol-checker` (no account). Education: `/learn`.

Optional worker: `npm run worker` or `npm run jobs:tick` / `POST /api/jobs/tick`.

## Tests

```bash
npm test
```

## Stack

- Next.js App Router + TypeScript + Tailwind
- Postgres via Drizzle — **PGlite** locally, **Supabase** when `DATABASE_URL` is set
- Encrypted documents + optional Supabase private Storage
- Durable job queue + Vercel cron (`vercel.json`)
- Optional OpenAI / Lob test / Resend; Stripe behind `BILLING_ENABLED=false`
- Prefer **Vercel** hosting (Netlify is unsuitable as primary for this stack)

See `IMPLEMENTATION.md` for phase tracker and provider honesty.

## Environment

Copy `.env.example` → `.env.local`. Never commit secrets. Mock/sandbox paths are **not** production-ready.

## Deployment

1. Vercel project + env vars from `.env.example`
2. Supabase free Postgres + private Storage bucket
3. Keep billing and live mail disabled until approval

## License / data

Demo content is fictional. Do not mail real letters or charge cards without credentials and an explicit launch decision.
