# AGA Dispute Desk — Implementation tracker (Master Instructions V2)

Status legend:

| Status | Meaning |
| --- | --- |
| Implemented | Code present and wired |
| Tested | Automated tests cover the path |
| Provider-connected | Live third-party credentials configured & exercised |
| Simulated / mock | Works without credentials; **not** production-ready |
| Launch-blocked | Needs owner credentials, legal, spend, or go-live decision |

## Phase status

| Phase | Status | Notes |
| --- | --- | --- |
| **1 Infra / deploy** | Implemented (local + Vercel config); Launch-blocked for live Supabase/Vercel | Postgres-first (PGlite local / `DATABASE_URL` Supabase); SQL migrations; private Storage adapter; durable jobs + Vercel cron `/api/jobs/tick`; sessions/RBAC/rate limits/webhooks stub; prefer **Vercel** over Netlify |
| **2 Free SOL checker** | Implemented, Tested | `/tools/sol-checker` + `/api/tools/sol-check` — no account/PII; litigation vs reporting vs enforceability vs collection vs judgments + uncertainty |
| **3 Free AI analyzers** | Implemented (rules + optional OpenAI); Simulated without OpenAI | Verified-user `/api/tools/analyze-document` + Documents UI; cross-bureau differences ≠ violations |
| **4 Prioritization engine** | Implemented, Tested | Categories, evidence, authority ids, deadlines, evidence-quality confidence, risks — wired into case analyze |
| **5 Case mgmt + assistant** | Implemented | Persistent cases, timeline, grounded assistant (mock/OpenAI); no fabricated progress claims in prompts |
| **6 Adapters + admin** | Implemented stubs | OpenAI/Lob/Resend/Stripe adapters + `.env.example`; billing disabled; admin Legal KB / Analytics / Security (MFA stub) |
| **7 Security + compliance** | Partial Implemented, Tested | Rate limits, gates, crypto tests; counsel compliance pack in Project store — **not** counsel-approved |
| **8 Synthetic demo** | Implemented (local + publish proposed) | Seeded demo; screenshots in Project store `media/`; Cursor publish proposed as `aga-dispute-desk` (awaiting owner confirm — not live until confirmed). Simulated features remain non-production. |

## Feature matrix

| Area | Status | Notes |
| --- | --- | --- |
| Homepage headline | Implemented | “Before You Pay That Old Collection, Know Your Rights.” |
| SEO education pages | Implemented | `/learn`, `/learn/fdcpa`, `/learn/fcra` |
| Legal KB | Implemented, Tested | FDCPA/FCRA/Reg F/Reg V/CROA/TSR/privacy + SOL notes; human review gate metadata |
| Auth signup/login/logout | Implemented | Rate-limited |
| Email verify / reset | Implemented | Outbox unless Resend — **not provider-connected** by default |
| Consent / identity gates | Implemented, Tested | |
| Document center + encryption | Implemented, Tested | AES-GCM; Supabase private Storage when configured |
| Case workflow + prioritization | Implemented, Tested | |
| Letter engine | Implemented, Tested | Templates |
| Postal adapter | Simulated | Lob test-only; refuses live keys |
| AI assistant | Simulated / optional OpenAI | Grounded + no-guarantee |
| Durable jobs | Implemented | DB queue + tick/worker/cron |
| Admin portal | Implemented | Exceptions, jobs, audit, KB, analytics, MFA stub |
| Billing | Launch-blocked | `BILLING_ENABLED=false` |
| Multi-tenant hooks | Implemented | `tenants`, nullable `tenant_id` |
| Referral analytics | Implemented | Safe events only — no sensitive ad payloads |
| Admin MFA | Stub / Launch-blocked | Schema + admin UI; TOTP not enforced |
| Demo seed | Implemented | Synthetic only |
| Vercel hosting | Config Implemented | `vercel.json` cron; owner must connect project |
| Netlify | Unsuitable primary | Ephemeral FS; keep CI-only |
| Live Lob / Stripe / real docs | Launch-blocked | |

## Provider honesty

| Provider | Default | Production path |
| --- | --- | --- |
| Database | PGlite (local) | Supabase Postgres free tier `DATABASE_URL` |
| Storage | Encrypted local/tmp | Supabase private bucket |
| OpenAI | Mock rules | `OPENAI_API_KEY` |
| Lob | Local sandbox | `test_` key only until counsel/spend |
| Resend | Outbox table | `RESEND_API_KEY` |
| Stripe | Disabled | Flag + keys + approval |

## Owner next steps (exact)

1. Create **Vercel** project pointing at this repo/branch; set env from `.env.example` (never commit secrets).
2. Create **Supabase** free project → copy pooler `DATABASE_URL`; create private Storage bucket `aga-documents`; set `SUPABASE_*`.
3. Optional: OpenAI credits for analyzer quality (rules engine works without).
4. Create **Lob** test account + **Resend** free account when ready for mail/email demos (still no live mail without review).
5. Counsel review of Legal KB + disclosures before marketing claims.
6. Do **not** enable `BILLING_ENABLED` or buy paid plans without explicit approval.
