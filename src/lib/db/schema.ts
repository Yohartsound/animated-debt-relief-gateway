import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
} from "drizzle-orm/pg-core";

const nowText = sql`(now()::text)`;

export const tenants = pgTable("tenants", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  displayName: text("display_name").notNull(),
  createdAt: text("created_at").notNull().default(nowText),
});

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("customer"),
  tenantId: text("tenant_id"),
  emailVerifiedAt: text("email_verified_at"),
  phone: text("phone"),
  mailingStreet: text("mailing_street"),
  mailingCity: text("mailing_city"),
  mailingState: text("mailing_state"),
  mailingZip: text("mailing_zip"),
  identityStatus: text("identity_status").notNull().default("unverified"),
  identityVerifiedAt: text("identity_verified_at"),
  mfaEnabled: integer("mfa_enabled").notNull().default(0),
  mfaSecretEncrypted: text("mfa_secret_encrypted"),
  deletedAt: text("deleted_at"),
  retentionUntil: text("retention_until"),
  createdAt: text("created_at").notNull().default(nowText),
  updatedAt: text("updated_at").notNull().default(nowText),
});

export const referralEvents = pgTable("referral_events", {
  id: text("id").primaryKey(),
  event: text("event").notNull(),
  referralCode: text("referral_code"),
  state: text("state"),
  createdAt: text("created_at").notNull().default(nowText),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: text("expires_at").notNull(),
    createdAt: text("created_at").notNull().default(nowText),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const emailTokens = pgTable("email_tokens", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  purpose: text("purpose").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: text("expires_at").notNull(),
  usedAt: text("used_at"),
  createdAt: text("created_at").notNull().default(nowText),
});

export const consents = pgTable("consents", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  version: text("version").notNull(),
  typedName: text("typed_name").notNull(),
  signatureDataUrl: text("signature_data_url"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  acceptedDisclosures: jsonb("accepted_disclosures").$type<string[]>().notNull(),
  signedAt: text("signed_at").notNull().default(nowText),
});

export const identityVerifications = pgTable("identity_verifications", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  method: text("method").notNull().default("manual_attestation"),
  status: text("status").notNull().default("pending"),
  attestationJson: jsonb("attestation_json").$type<Record<string, unknown>>(),
  reviewerNote: text("reviewer_note"),
  submittedAt: text("submitted_at").notNull().default(nowText),
  decidedAt: text("decided_at"),
});

export const documents = pgTable(
  "documents",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    caseId: text("case_id"),
    originalName: text("original_name").notNull(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    storageKey: text("storage_key").notNull(),
    storageProvider: text("storage_provider").notNull().default("local"),
    sha256: text("sha256").notNull(),
    classification: text("classification").default("unclassified"),
    status: text("status").notNull().default("uploaded"),
    extractionJson: jsonb("extraction_json").$type<Record<string, unknown>>(),
    extractionProvider: text("extraction_provider"),
    retentionUntil: text("retention_until"),
    createdAt: text("created_at").notNull().default(nowText),
  },
  (t) => [index("documents_user_idx").on(t.userId)],
);

export const cases = pgTable(
  "cases",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tenantId: text("tenant_id"),
    title: text("title").notNull(),
    disputeType: text("dispute_type").notNull(),
    counterpartyName: text("counterparty_name").notNull(),
    accountReference: text("account_reference"),
    amountCents: integer("amount_cents"),
    status: text("status").notNull().default("intake"),
    priority: text("priority").notNull().default("normal"),
    summary: text("summary"),
    nextActionAt: text("next_action_at"),
    monitorUntil: text("monitor_until"),
    strategyJson: jsonb("strategy_json").$type<Record<string, unknown>>(),
    createdAt: text("created_at").notNull().default(nowText),
    updatedAt: text("updated_at").notNull().default(nowText),
  },
  (t) => [
    index("cases_user_idx").on(t.userId),
    index("cases_status_idx").on(t.status),
    index("cases_tenant_idx").on(t.tenantId),
  ],
);

export const caseEvidence = pgTable("case_evidence", {
  id: text("id").primaryKey(),
  caseId: text("case_id")
    .notNull()
    .references(() => cases.id, { onDelete: "cascade" }),
  documentId: text("document_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  note: text("note"),
  createdAt: text("created_at").notNull().default(nowText),
});

export const letters = pgTable("letters", {
  id: text("id").primaryKey(),
  caseId: text("case_id")
    .notNull()
    .references(() => cases.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  templateKey: text("template_key").notNull(),
  subject: text("subject").notNull(),
  bodyHtml: text("body_html").notNull(),
  status: text("status").notNull().default("draft"),
  approvedAt: text("approved_at"),
  sentAt: text("sent_at"),
  provider: text("provider"),
  providerRef: text("provider_ref"),
  proofUrl: text("proof_url"),
  trackingJson: jsonb("tracking_json").$type<Record<string, unknown>>(),
  citationsJson: jsonb("citations_json").$type<string[]>(),
  humanReviewRequired: integer("human_review_required").notNull().default(0),
  toName: text("to_name").notNull(),
  toStreet: text("to_street").notNull(),
  toCity: text("to_city").notNull(),
  toState: text("to_state").notNull(),
  toZip: text("to_zip").notNull(),
  createdAt: text("created_at").notNull().default(nowText),
  updatedAt: text("updated_at").notNull().default(nowText),
});

export const replies = pgTable("replies", {
  id: text("id").primaryKey(),
  caseId: text("case_id")
    .notNull()
    .references(() => cases.id, { onDelete: "cascade" }),
  documentId: text("document_id").references(() => documents.id),
  source: text("source").notNull().default("mail_scan"),
  summary: text("summary"),
  reviewStatus: text("review_status").notNull().default("pending"),
  aiNotes: text("ai_notes"),
  createdAt: text("created_at").notNull().default(nowText),
});

export const disputeAnalyses = pgTable("dispute_analyses", {
  id: text("id").primaryKey(),
  caseId: text("case_id")
    .notNull()
    .references(() => cases.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(),
  findingsJson: jsonb("findings_json").$type<Record<string, unknown>>().notNull(),
  citationIds: jsonb("citation_ids").$type<string[]>().notNull(),
  riskLevel: text("risk_level").notNull().default("normal"),
  needsHumanReview: integer("needs_human_review").notNull().default(0),
  createdAt: text("created_at").notNull().default(nowText),
});

export const messages = pgTable(
  "messages",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    caseId: text("case_id"),
    role: text("role").notNull(),
    content: text("content").notNull(),
    provider: text("provider"),
    createdAt: text("created_at").notNull().default(nowText),
  },
  (t) => [index("messages_user_idx").on(t.userId)],
);

export const timelineEvents = pgTable(
  "timeline_events",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    caseId: text("case_id"),
    kind: text("kind").notNull(),
    title: text("title").notNull(),
    detail: text("detail"),
    visibility: text("visibility").notNull().default("both"),
    createdAt: text("created_at").notNull().default(nowText),
  },
  (t) => [index("timeline_user_idx").on(t.userId)],
);

export const reminders = pgTable("reminders", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  caseId: text("case_id"),
  title: text("title").notNull(),
  dueAt: text("due_at").notNull(),
  status: text("status").notNull().default("scheduled"),
  createdAt: text("created_at").notNull().default(nowText),
});

export const exceptions = pgTable("exceptions", {
  id: text("id").primaryKey(),
  caseId: text("case_id").references(() => cases.id, { onDelete: "set null" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  severity: text("severity").notNull().default("medium"),
  title: text("title").notNull(),
  detail: text("detail"),
  status: text("status").notNull().default("open"),
  assignedAdminId: text("assigned_admin_id"),
  createdAt: text("created_at").notNull().default(nowText),
  resolvedAt: text("resolved_at"),
});

export const jobs = pgTable(
  "jobs",
  {
    id: text("id").primaryKey(),
    type: text("type").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
    status: text("status").notNull().default("pending"),
    attempts: integer("attempts").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(5),
    runAfter: text("run_after").notNull().default(nowText),
    lastError: text("last_error"),
    createdAt: text("created_at").notNull().default(nowText),
    updatedAt: text("updated_at").notNull().default(nowText),
  },
  (t) => [index("jobs_status_idx").on(t.status)],
);

export const emailOutbox = pgTable("email_outbox", {
  id: text("id").primaryKey(),
  toAddress: text("to_address").notNull(),
  subject: text("subject").notNull(),
  bodyText: text("body_text").notNull(),
  provider: text("provider").notNull().default("outbox"),
  providerRef: text("provider_ref"),
  status: text("status").notNull().default("queued"),
  createdAt: text("created_at").notNull().default(nowText),
  sentAt: text("sent_at"),
});

export const auditLog = pgTable("audit_log", {
  id: text("id").primaryKey(),
  actorUserId: text("actor_user_id"),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: text("entity_id"),
  meta: jsonb("meta").$type<Record<string, unknown>>(),
  createdAt: text("created_at").notNull().default(nowText),
});

export const featureFlags = pgTable("feature_flags", {
  key: text("key").primaryKey(),
  enabled: integer("enabled").notNull().default(0),
  description: text("description"),
  updatedAt: text("updated_at").notNull().default(nowText),
});

export const subscriptions = pgTable("subscriptions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("none"),
  provider: text("provider").default("stripe"),
  providerCustomerId: text("provider_customer_id"),
  providerSubscriptionId: text("provider_subscription_id"),
  planKey: text("plan_key").default("essential"),
  createdAt: text("created_at").notNull().default(nowText),
  updatedAt: text("updated_at").notNull().default(nowText),
});

export const supportTickets = pgTable("support_tickets", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull().default("open"),
  createdAt: text("created_at").notNull().default(nowText),
});

export const aiUsage = pgTable("ai_usage", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  purpose: text("purpose").notNull(),
  model: text("model").notNull(),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  estimatedCents: integer("estimated_cents").notNull().default(0),
  createdAt: text("created_at").notNull().default(nowText),
});

export const assistantMemory = pgTable(
  "assistant_memory",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    caseId: text("case_id"),
    kind: text("kind").notNull().default("note"),
    content: text("content").notNull(),
    sourceEventId: text("source_event_id"),
    createdAt: text("created_at").notNull().default(nowText),
  },
  (t) => [index("assistant_memory_user_idx").on(t.userId)],
);

export const legalProvisions = pgTable("legal_provisions", {
  id: text("id").primaryKey(),
  citation: text("citation").notNull(),
  shortTitle: text("short_title").notNull(),
  jurisdiction: text("jurisdiction").notNull(),
  sourceUrl: text("source_url").notNull(),
  summary: text("summary").notNull(),
  applicability: text("applicability"),
  exceptionsText: text("exceptions_text"),
  effectiveDate: text("effective_date"),
  retrievalDate: text("retrieval_date").notNull(),
  verificationStatus: text("verification_status").notNull().default("unverified"),
  corpusVersion: text("corpus_version").notNull(),
  topics: jsonb("topics").$type<string[]>().notNull(),
  createdAt: text("created_at").notNull().default(nowText),
});

export const legalUpdateProposals = pgTable("legal_update_proposals", {
  id: text("id").primaryKey(),
  provisionId: text("provision_id"),
  proposedJson: jsonb("proposed_json").$type<Record<string, unknown>>().notNull(),
  sourceUrl: text("source_url"),
  status: text("status").notNull().default("pending_review"),
  reviewerNote: text("reviewer_note"),
  createdAt: text("created_at").notNull().default(nowText),
  reviewedAt: text("reviewed_at"),
});

export const creditorEntities = pgTable("creditor_entities", {
  id: text("id").primaryKey(),
  legalName: text("legal_name").notNull(),
  dbaNames: jsonb("dba_names").$type<string[]>().notNull(),
  entityType: text("entity_type").notNull(),
  states: jsonb("states").$type<string[]>().notNull(),
  mailingStreet: text("mailing_street"),
  mailingCity: text("mailing_city"),
  mailingState: text("mailing_state"),
  mailingZip: text("mailing_zip"),
  phone: text("phone"),
  website: text("website"),
  sourceUrls: jsonb("source_urls").$type<string[]>().notNull(),
  verificationStatus: text("verification_status").notNull().default("synthetic_directory"),
  notes: text("notes"),
  createdAt: text("created_at").notNull().default(nowText),
  updatedAt: text("updated_at").notNull().default(nowText),
});

export const debtAccounts = pgTable(
  "debt_accounts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    caseId: text("case_id"),
    entityId: text("entity_id"),
    originalCreditor: text("original_creditor"),
    currentOwner: text("current_owner"),
    accountFullRef: text("account_full_ref"),
    accountLast4: text("account_last4"),
    amountCents: integer("amount_cents"),
    classification: text("classification"),
    onCreditReport: integer("on_credit_report").notNull().default(0),
    eligibilityNotes: text("eligibility_notes"),
    reconciliationKey: text("reconciliation_key"),
    status: text("status").notNull().default("open"),
    monitorUntil: text("monitor_until"),
    createdAt: text("created_at").notNull().default(nowText),
    updatedAt: text("updated_at").notNull().default(nowText),
  },
  (t) => [index("debt_accounts_user_idx").on(t.userId)],
);

export const scheduledReviews = pgTable("scheduled_reviews", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  caseId: text("case_id"),
  kind: text("kind").notNull(),
  dueAt: text("due_at").notNull(),
  status: text("status").notNull().default("scheduled"),
  payload: jsonb("payload").$type<Record<string, unknown>>(),
  createdAt: text("created_at").notNull().default(nowText),
});

export type User = typeof users.$inferSelect;
export type CaseRow = typeof cases.$inferSelect;
export type DocumentRow = typeof documents.$inferSelect;
export type LetterRow = typeof letters.$inferSelect;

// silence unused import if tree-shaken oddly
void boolean;
