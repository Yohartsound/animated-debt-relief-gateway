# AGA Dispute Desk

Software for U.S. consumers organizing documented disputes with third-party debt collectors and credit reporting agencies. Clear updates, durable automation, and an admin exception queue. **Not a law firm. No guarantees of debt removal or credit changes.**

## Quick start (no paid credentials)

```bash
npm install
npm run db:migrate
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo accounts (fictional):

| Role | Email | Password |
| --- | --- | --- |
| Customer | `jordan.lee@example.com` | `ChangeMe-Customer-2026` |
| Admin | `admin@aga-demo.local` | `ChangeMe-Admin-2026` |

Optional worker (processes document/letter/reminder jobs):

```bash
npm run worker
```

Or tick once: `npm run jobs:tick` / `POST /api/jobs/tick`.

## Tests

```bash
npm test
```

Includes crypto round-trip, letter template checks, and the document-extraction **eval set** against the mock classifier (`evals/document-extraction.eval.json`).

## Stack

- Next.js App Router + TypeScript + Tailwind
- SQLite via Drizzle (`better-sqlite3`) for zero-Docker demo
- Encrypted local document store (AES-256-GCM)
- Durable job queue in SQLite
- Optional OpenAI Responses API, Lob test letters, Resend email
- Billing behind `BILLING_ENABLED=false`

See `IMPLEMENTATION.md` for implemented / tested / provider-connected / launch-blocked status.

## Environment

Copy `.env.example` to `.env.local`. Leave provider keys empty for honest mock/sandbox modes. Never describe mock/sandbox paths as operational provider integrations.

## Deployment

- `Dockerfile` builds a Node production image.
- `docker-compose.yml` optionally starts Postgres + Mailpit (app itself defaults to SQLite).
- Set strong `SESSION_SECRET` and `DOCUMENT_ENCRYPTION_KEY` before any real customer data.

## Customer journey (demo)

1. Sign up or use seeded customer → complete consent onboarding if needed
2. Dashboard → Documents upload → Cases open/link evidence
3. Draft letter → Letters approve → job tick sandbox “send”
4. Record inbound reply → review job / exception queue
5. Admin signs in → Exceptions / Jobs / Audit

## License / data

Demo content is fictional. Do not mail real letters or charge cards without credentials and an explicit launch decision.
