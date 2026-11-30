# AGA Dispute Desk — Implementation tracker

Status legend:

| Status | Meaning |
| --- | --- |
| Implemented | Code present and wired |
| Tested | Automated tests cover the path |
| Provider-connected | Live third-party credentials configured & exercised |
| Launch-blocked | Needs owner credentials, legal, spend, or go-live decision |

| Area | Status | Notes |
| --- | --- | --- |
| Public product page | Implemented | `/` |
| Auth signup/login/logout | Implemented, Tested (password helpers via bcrypt path in seed) | Sessions + cookies |
| Email verify / reset | Implemented | Uses email outbox unless `RESEND_API_KEY` set — **not provider-connected** by default |
| Consent / e-sign onboarding | Implemented | Versioned disclosures |
| Customer dashboard | Implemented | |
| Document center + encryption | Implemented, Tested (crypto) | Local AES-GCM store |
| AI document processing | Implemented, Tested (mock eval set) | OpenAI optional — mock when unset (**not** described as operational) |
| Case workflow | Implemented | Status machine + evidence + replies |
| Letter engine | Implemented, Tested (templates) | |
| Postal adapter | Implemented | Lob test key optional; otherwise local sandbox — **no live mail** |
| Reply review jobs | Implemented | Routes high-impact language to exceptions |
| AI assistant | Implemented | Mock or OpenAI; includes no-guarantee disclaimer |
| Timeline / reminders | Implemented | |
| Durable jobs | Implemented | SQLite queue + `/api/jobs/tick` + `npm run worker` |
| Admin portal + exception queue | Implemented | |
| Billing | Implemented behind flag | `BILLING_ENABLED=false` — **launch-blocked** for charging |
| Demo seed | Implemented | Fictional data only |
| Deployment config | Implemented | Dockerfile, compose (optional Postgres), `netlify.toml`, GitHub Actions CI |
| Netlify deploy previews | Launch-blocked / unsuitable as primary host | Three existing Netlify sites failed preview; SQLite needs writable durable disk — use Docker/Fly/Vercel+volume or Postgres. Netlify `/tmp` fallback is ephemeral only. |
| Production Postgres adapter | Launch-blocked / reversible | Schema is SQLite-first; Postgres URL path documented as future swap |
| Live Lob mailing | Launch-blocked | App refuses non-`test_` keys |
| Stripe live checkout | Launch-blocked | Flag + credentials required |
| Legal TOS/privacy counsel review | Launch-blocked | Owner decision |
| Domain / hosting / monitoring | Launch-blocked | Owner spend |

## Provider selections

See `docs` in the Project store and `README.md` for links and rationale.
