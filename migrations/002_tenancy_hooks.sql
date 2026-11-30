-- Multi-tenant future hooks (nullable = single-tenant / default brand)
CREATE TABLE IF NOT EXISTS tenants (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (now()::text)
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS tenant_id TEXT REFERENCES tenants(id);
CREATE INDEX IF NOT EXISTS users_tenant_idx ON users(tenant_id);

ALTER TABLE cases ADD COLUMN IF NOT EXISTS tenant_id TEXT REFERENCES tenants(id);
CREATE INDEX IF NOT EXISTS cases_tenant_idx ON cases(tenant_id);

-- Admin MFA enrollment stub (TOTP secrets never logged; production wiring launch-blocked)
ALTER TABLE users ADD COLUMN IF NOT EXISTS mfa_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS mfa_secret_encrypted TEXT;

-- Referral codes without PII payload
CREATE TABLE IF NOT EXISTS referral_events (
  id TEXT PRIMARY KEY,
  event TEXT NOT NULL,
  referral_code TEXT,
  state TEXT,
  created_at TEXT NOT NULL DEFAULT (now()::text)
);
