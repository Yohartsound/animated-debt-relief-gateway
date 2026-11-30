-- AGA Legal Intelligence Engine tables (V3)

CREATE TABLE IF NOT EXISTS ai_usage (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  purpose TEXT NOT NULL,
  model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  estimated_cents INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (now()::text)
);
CREATE INDEX IF NOT EXISTS ai_usage_created_idx ON ai_usage(created_at);

CREATE TABLE IF NOT EXISTS assistant_memory (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  case_id TEXT,
  kind TEXT NOT NULL DEFAULT 'note',
  content TEXT NOT NULL,
  source_event_id TEXT,
  created_at TEXT NOT NULL DEFAULT (now()::text)
);
CREATE INDEX IF NOT EXISTS assistant_memory_user_idx ON assistant_memory(user_id);

CREATE TABLE IF NOT EXISTS legal_provisions (
  id TEXT PRIMARY KEY,
  citation TEXT NOT NULL,
  short_title TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  source_url TEXT NOT NULL,
  summary TEXT NOT NULL,
  applicability TEXT,
  exceptions_text TEXT,
  effective_date TEXT,
  retrieval_date TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'unverified',
  corpus_version TEXT NOT NULL,
  topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TEXT NOT NULL DEFAULT (now()::text)
);
CREATE INDEX IF NOT EXISTS legal_provisions_citation_idx ON legal_provisions(citation);

CREATE TABLE IF NOT EXISTS legal_update_proposals (
  id TEXT PRIMARY KEY,
  provision_id TEXT,
  proposed_json JSONB NOT NULL,
  source_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending_review',
  reviewer_note TEXT,
  created_at TEXT NOT NULL DEFAULT (now()::text),
  reviewed_at TEXT
);

CREATE TABLE IF NOT EXISTS creditor_entities (
  id TEXT PRIMARY KEY,
  legal_name TEXT NOT NULL,
  dba_names JSONB NOT NULL DEFAULT '[]'::jsonb,
  entity_type TEXT NOT NULL,
  states JSONB NOT NULL DEFAULT '[]'::jsonb,
  mailing_street TEXT,
  mailing_city TEXT,
  mailing_state TEXT,
  mailing_zip TEXT,
  phone TEXT,
  website TEXT,
  source_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  verification_status TEXT NOT NULL DEFAULT 'synthetic_directory',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (now()::text),
  updated_at TEXT NOT NULL DEFAULT (now()::text)
);

CREATE TABLE IF NOT EXISTS debt_accounts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  case_id TEXT,
  entity_id TEXT REFERENCES creditor_entities(id),
  original_creditor TEXT,
  current_owner TEXT,
  account_full_ref TEXT,
  account_last4 TEXT,
  amount_cents INTEGER,
  classification TEXT,
  on_credit_report INTEGER NOT NULL DEFAULT 0,
  eligibility_notes TEXT,
  reconciliation_key TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  monitor_until TEXT,
  created_at TEXT NOT NULL DEFAULT (now()::text),
  updated_at TEXT NOT NULL DEFAULT (now()::text)
);
CREATE INDEX IF NOT EXISTS debt_accounts_user_idx ON debt_accounts(user_id);

CREATE TABLE IF NOT EXISTS scheduled_reviews (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  case_id TEXT,
  kind TEXT NOT NULL,
  due_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled',
  payload JSONB,
  created_at TEXT NOT NULL DEFAULT (now()::text)
);
