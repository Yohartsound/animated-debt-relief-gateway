import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text, index } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role", { enum: ["customer", "admin"] })
    .notNull()
    .default("customer"),
  emailVerifiedAt: text("email_verified_at"),
  phone: text("phone"),
  mailingStreet: text("mailing_street"),
  mailingCity: text("mailing_city"),
  mailingState: text("mailing_state"),
  mailingZip: text("mailing_zip"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: text("expires_at").notNull(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const emailTokens = sqliteTable("email_tokens", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  purpose: text("purpose", { enum: ["verify", "reset"] }).notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: text("expires_at").notNull(),
  usedAt: text("used_at"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const consents = sqliteTable("consents", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  version: text("version").notNull(),
  typedName: text("typed_name").notNull(),
  signatureDataUrl: text("signature_data_url"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  acceptedDisclosures: text("accepted_disclosures", { mode: "json" })
    .$type<string[]>()
    .notNull(),
  signedAt: text("signed_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const documents = sqliteTable(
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
    sha256: text("sha256").notNull(),
    classification: text("classification").default("unclassified"),
    status: text("status", {
      enum: ["uploaded", "processing", "processed", "failed", "quarantined"],
    })
      .notNull()
      .default("uploaded"),
    extractionJson: text("extraction_json", { mode: "json" }).$type<Record<string, unknown>>(),
    extractionProvider: text("extraction_provider"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [index("documents_user_idx").on(t.userId)],
);

export const cases = sqliteTable(
  "cases",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    disputeType: text("dispute_type", {
      enum: ["collector", "cra", "furnisher", "other"],
    }).notNull(),
    counterpartyName: text("counterparty_name").notNull(),
    accountReference: text("account_reference"),
    amountCents: integer("amount_cents"),
    status: text("status", {
      enum: [
        "intake",
        "evidence_review",
        "letter_draft",
        "awaiting_approval",
        "sending",
        "awaiting_reply",
        "reply_received",
        "exception",
        "resolved",
        "closed",
      ],
    })
      .notNull()
      .default("intake"),
    priority: text("priority", { enum: ["low", "normal", "high"] })
      .notNull()
      .default("normal"),
    summary: text("summary"),
    nextActionAt: text("next_action_at"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [index("cases_user_idx").on(t.userId), index("cases_status_idx").on(t.status)],
);

export const caseEvidence = sqliteTable("case_evidence", {
  id: text("id").primaryKey(),
  caseId: text("case_id")
    .notNull()
    .references(() => cases.id, { onDelete: "cascade" }),
  documentId: text("document_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  note: text("note"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const letters = sqliteTable("letters", {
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
  status: text("status", {
    enum: ["draft", "pending_approval", "approved", "queued", "sent", "failed", "canceled"],
  })
    .notNull()
    .default("draft"),
  approvedAt: text("approved_at"),
  sentAt: text("sent_at"),
  provider: text("provider"),
  providerRef: text("provider_ref"),
  proofUrl: text("proof_url"),
  toName: text("to_name").notNull(),
  toStreet: text("to_street").notNull(),
  toCity: text("to_city").notNull(),
  toState: text("to_state").notNull(),
  toZip: text("to_zip").notNull(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const replies = sqliteTable("replies", {
  id: text("id").primaryKey(),
  caseId: text("case_id")
    .notNull()
    .references(() => cases.id, { onDelete: "cascade" }),
  documentId: text("document_id").references(() => documents.id),
  source: text("source").notNull().default("mail_scan"),
  summary: text("summary"),
  reviewStatus: text("review_status", {
    enum: ["pending", "ai_reviewed", "needs_human", "accepted", "rejected"],
  })
    .notNull()
    .default("pending"),
  aiNotes: text("ai_notes"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const messages = sqliteTable(
  "messages",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    caseId: text("case_id"),
    role: text("role", { enum: ["user", "assistant", "system"] }).notNull(),
    content: text("content").notNull(),
    provider: text("provider"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [index("messages_user_idx").on(t.userId)],
);

export const timelineEvents = sqliteTable(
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
    visibility: text("visibility", { enum: ["customer", "admin", "both"] })
      .notNull()
      .default("both"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [index("timeline_user_idx").on(t.userId)],
);

export const reminders = sqliteTable("reminders", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  caseId: text("case_id"),
  title: text("title").notNull(),
  dueAt: text("due_at").notNull(),
  status: text("status", { enum: ["scheduled", "sent", "canceled"] })
    .notNull()
    .default("scheduled"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const exceptions = sqliteTable("exceptions", {
  id: text("id").primaryKey(),
  caseId: text("case_id").references(() => cases.id, { onDelete: "set null" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  severity: text("severity", { enum: ["low", "medium", "high"] })
    .notNull()
    .default("medium"),
  title: text("title").notNull(),
  detail: text("detail"),
  status: text("status", { enum: ["open", "in_progress", "resolved"] })
    .notNull()
    .default("open"),
  assignedAdminId: text("assigned_admin_id"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  resolvedAt: text("resolved_at"),
});

export const jobs = sqliteTable(
  "jobs",
  {
    id: text("id").primaryKey(),
    type: text("type").notNull(),
    payload: text("payload", { mode: "json" })
      .$type<Record<string, unknown>>()
      .notNull(),
    status: text("status", {
      enum: ["pending", "running", "completed", "failed", "dead"],
    })
      .notNull()
      .default("pending"),
    attempts: integer("attempts").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(5),
    runAfter: text("run_after")
      .notNull()
      .default(sql`(datetime('now'))`),
    lastError: text("last_error"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [index("jobs_status_idx").on(t.status)],
);

export const emailOutbox = sqliteTable("email_outbox", {
  id: text("id").primaryKey(),
  toAddress: text("to_address").notNull(),
  subject: text("subject").notNull(),
  bodyText: text("body_text").notNull(),
  provider: text("provider").notNull().default("outbox"),
  providerRef: text("provider_ref"),
  status: text("status", { enum: ["queued", "sent", "failed"] })
    .notNull()
    .default("queued"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  sentAt: text("sent_at"),
});

export const auditLog = sqliteTable("audit_log", {
  id: text("id").primaryKey(),
  actorUserId: text("actor_user_id"),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: text("entity_id"),
  meta: text("meta", { mode: "json" }).$type<Record<string, unknown>>(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const featureFlags = sqliteTable("feature_flags", {
  key: text("key").primaryKey(),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
  description: text("description"),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const subscriptions = sqliteTable("subscriptions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  status: text("status", {
    enum: ["none", "trialing", "active", "past_due", "canceled"],
  })
    .notNull()
    .default("none"),
  provider: text("provider").default("stripe"),
  providerCustomerId: text("provider_customer_id"),
  providerSubscriptionId: text("provider_subscription_id"),
  planKey: text("plan_key").default("essential"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const supportTickets = sqliteTable("support_tickets", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status", { enum: ["open", "answered", "closed"] })
    .notNull()
    .default("open"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export type User = typeof users.$inferSelect;
export type CaseRow = typeof cases.$inferSelect;
export type DocumentRow = typeof documents.$inferSelect;
export type LetterRow = typeof letters.$inferSelect;
