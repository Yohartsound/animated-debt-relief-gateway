# AGA Dispute Desk

U.S. consumer debt-rights tools: free SOL education, evidence-supported dispute organization, and AGA Legal Intelligence. **Not a law firm. No guarantees of debt removal or credit changes.** Initial consumer experience is free.

Homepage headline: **Before You Pay That Old Collection, Know Your Rights.**

## Quick start (no paid credentials)

```bash
npm ci
# Generate local secrets (do not commit):
#   export DOCUMENT_ENCRYPTION_KEY=$(openssl rand -hex 32)
#   export DEMO_ADMIN_PASSWORD='…' DEMO_CUSTOMER_PASSWORD='…'
export ALLOW_DEMO_SEED=true
npm run db:migrate
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo accounts (fictional emails only — passwords come from your env):

| Role | Email | Password |
| --- | --- | --- |
| Customer | `jordan.lee@example.com` | `$DEMO_CUSTOMER_PASSWORD` |
| Admin | `admin@aga-demo.local` | `$DEMO_ADMIN_PASSWORD` |

Free public tool: `/tools/sol-checker` (50 states + DC). Education: `/learn`. Admin intelligence: `/admin/intelligence`.

## Tests

```bash
npm test
```

## Stack

- Next.js App Router + TypeScript + Tailwind
- Postgres via Drizzle — **PGlite** locally, **Supabase** when `DATABASE_URL` is set
- AGA Legal Intelligence: versioned corpus, RAG-style context, schema-validated OpenAI (demo mode without keys)
- Encrypted documents + optional Supabase private Storage
- Durable job queue + Vercel cron (`vercel.json`) — requires `CRON_SECRET` in production
- Prefer **Vercel** hosting

See `IMPLEMENTATION.md` for V2/V3 phase tracker and provider honesty.

## Environment

Copy `.env.example` → `.env.local`. Never commit secrets. Demo/rules AI paths are **not** production-ready.

## License / data

Demo content is fictional. Do not mail real letters or charge cards without credentials and an explicit launch decision.
