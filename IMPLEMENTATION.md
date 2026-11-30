# AGA Dispute Desk — Implementation tracker (Master Instructions V3)

Status legend: **Implemented** · **Tested** · **Provider-connected** · **Simulated/demo (not production-ready)** · **Launch-blocked**

## V3 — AGA Legal Intelligence Engine

| Item | Status | Notes |
| --- | --- | --- |
| Real AI adapters | Implemented | `openai-client` — schema validation, retries, cache, token/spend budgets; demo when no key |
| Versioned legal corpus | Implemented, Tested | FDCPA/FCRA/Reg F/Reg V/CROA/FCBA/TILA/TSR/privacy + searchable RAG context |
| 50 states + DC SOL | Implemented, Tested | Litigation vs reporting; educational_unverified; escalate on missing facts |
| Evidence intelligence | Implemented, Tested | Untrusted input sanitize; evidence refs; no invented facts |
| Dispute opportunities | Implemented, Tested | Required fields; evidenceConfidence ≠ success %; no manufactured disputes |
| Persistent assistant memory | Implemented | DB `assistant_memory` + scheduled reviews; court-paper escalate |
| Correspondence workflows | Implemented (V2 preserved) | Customer approval; sandbox mail/email |
| Admin legal update gate | Implemented | `/api/admin/legal-updates` pending_review |
| Cost management | Implemented | Model routing + usage dashboard `/admin/usage` |
| Creditor/collector intel | Implemented, Tested | Synthetic directory; no last-4 merge; research workflow |
| Security remediations | Implemented | No hardcoded demo passwords; no fixed doc-key default; cron auth |
| V3 tests | Implemented | Corpus, SOL×51, evidence, injection, creditors, prior suites |

## V2 phases (preserved)

| Phase | Status |
| --- | --- |
| 1 Infra / deploy | Implemented (local); Launch-blocked live Supabase/Vercel; **Netlify deploy-previews fail / unsuitable** (prefer Vercel; disconnect unused Netlify sites) |
| 2 Free SOL checker | Implemented, Tested (now 51 jurisdictions) |
| 3 Document analyzers | Implemented (demo/OpenAI) |
| 4 Prioritization | Implemented, Tested |
| 5 Case mgmt + assistant | Implemented (+ memory) |
| 6 Adapters + admin | Implemented stubs; billing disabled |
| 7 Security + compliance | Partial; counsel draft updated |
| 8 Synthetic demo | Implemented locally; publish blocked until secrets review cleared |

## Honesty

Demo AI, outbox email, Lob sandbox are **not production-ready**. Live mail, billing (`BILLING_ENABLED=false`), and counsel-approved claims remain **launch-blocked**.

## Owner next steps

1. Set `DOCUMENT_ENCRYPTION_KEY`, `CRON_SECRET`, optional `OPENAI_API_KEY` in Vercel/Supabase — never commit.
2. Confirm Cursor publish or connect Vercel after security remediations.
3. Counsel human-review of legal corpus (`verificationStatus`).
4. Optional Lob test / Resend — no paid plans without approval.
