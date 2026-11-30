/**
 * Fictional demo seed — requires ALLOW_DEMO_SEED=true and DEMO_*_PASSWORD env vars.
 * Passwords are never hardcoded in the repository.
 */
import { eq } from "drizzle-orm";
import { format } from "date-fns";
import { migrate } from "../src/lib/db/migrate";
import { getDb } from "../src/lib/db/client";
import { hashPassword } from "../src/lib/auth/password";
import {
  cases,
  consents,
  documents,
  exceptions,
  featureFlags,
  identityVerifications,
  letters,
  reminders,
  timelineEvents,
  users,
} from "../src/lib/db/schema";
import { ensureSeedFlags } from "../src/lib/seed-flags";
import { id } from "../src/lib/ids";
import { storeDocument } from "../src/lib/storage/documents";
import { CONSENT_DISCLOSURES, CONSENT_VERSION } from "../src/lib/consent";
import { getTemplate } from "../src/lib/letters/templates";

async function main() {
  if (process.env.ALLOW_DEMO_SEED !== "true") {
    console.error("Refusing demo seed (set ALLOW_DEMO_SEED=true).");
    process.exit(1);
  }
  if (process.env.NODE_ENV === "production") {
    console.error("Refusing demo seed in production.");
    process.exit(1);
  }
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD;
  const customerPassword = process.env.DEMO_CUSTOMER_PASSWORD;
  if (!adminPassword || adminPassword.length < 12 || !customerPassword || customerPassword.length < 12) {
    console.error("Set DEMO_ADMIN_PASSWORD and DEMO_CUSTOMER_PASSWORD (min 12 chars). Do not commit these values.");
    process.exit(1);
  }

  await migrate();
  await ensureSeedFlags();
  const db = await getDb();

  const adminEmail = "admin@aga-demo.local";
  const customerEmail = "jordan.lee@example.com";

  for (const email of [adminEmail, customerEmail]) {
    const existing = await db.select().from(users).where(eq(users.email, email));
    for (const u of existing) {
      await db.delete(users).where(eq(users.id, u.id));
    }
  }

  const adminId = id("usr");
  const customerId = id("usr");

  await db.insert(users).values({
    id: adminId,
    email: adminEmail,
    fullName: "Alex Rivera",
    passwordHash: await hashPassword(adminPassword),
    role: "admin",
    emailVerifiedAt: new Date().toISOString(),
    identityStatus: "verified",
    identityVerifiedAt: new Date().toISOString(),
  });

  await db.insert(users).values({
    id: customerId,
    email: customerEmail,
    fullName: "Jordan Lee",
    passwordHash: await hashPassword(customerPassword),
    role: "customer",
    emailVerifiedAt: new Date().toISOString(),
    mailingStreet: "742 Evergreen Terrace",
    mailingCity: "Springfield",
    mailingState: "IL",
    mailingZip: "62704",
    phone: "555-010-2040",
    identityStatus: "verified",
    identityVerifiedAt: new Date().toISOString(),
    retentionUntil: new Date(Date.now() + 365 * 86400_000).toISOString(),
  });

  await db.insert(consents).values({
    id: id("cns"),
    userId: customerId,
    version: CONSENT_VERSION,
    typedName: "Jordan Lee",
    acceptedDisclosures: CONSENT_DISCLOSURES.map((d) => d.id),
  });

  await db.insert(identityVerifications).values({
    id: id("idv"),
    userId: customerId,
    method: "manual_attestation",
    status: "approved",
    attestationJson: {
      legalName: "Jordan Lee",
      dateOfBirthAttested: true,
      governmentIdLast4Attested: true,
      note: "Synthetic demo attestation — not a real ID check.",
    },
    decidedAt: new Date().toISOString(),
  });

  const caseId = id("case");
  await db.insert(cases).values({
    id: caseId,
    userId: customerId,
    title: "Medical collection — fictional Acme Recovery",
    disputeType: "collector",
    counterpartyName: "Acme Recovery LLC",
    accountReference: "ACM-4821",
    amountCents: 124500,
    status: "awaiting_approval",
    summary:
      "Fictional demo case. Customer disputes balance accuracy after insurance adjustment.",
    nextActionAt: new Date(Date.now() + 5 * 86400_000).toISOString(),
    monitorUntil: new Date(Date.now() + 45 * 86400_000).toISOString(),
  });

  const notice = Buffer.from(
    "FICTIONAL COLLECTION NOTICE\nAcme Recovery LLC\nAccount ACM-4821\nBalance $1,245.00\nThis is demo content only.\n",
    "utf8",
  );
  const stored = await storeDocument(customerId, "acme-collection-notice.txt", notice);
  const docId = id("doc");
  await db.insert(documents).values({
    id: docId,
    userId: customerId,
    caseId,
    originalName: "acme-collection-notice.txt",
    mimeType: "text/plain",
    sizeBytes: stored.sizeBytes,
    storageKey: stored.storageKey,
    storageProvider: stored.provider,
    sha256: stored.sha256,
    classification: "collection_notice",
    status: "processed",
    extractionProvider: "mock",
    extractionJson: {
      provider: "mock",
      classification: "collection_notice",
      fields: { creditorName: "Acme Recovery LLC", accountLast4: "4821", balanceCents: 124500 },
      confidence: 0.8,
      notes: "Seeded demo extraction",
    },
    retentionUntil: new Date(Date.now() + 365 * 86400_000).toISOString(),
  });

  const template = getTemplate("debt_validation");
  const html = template.render({
    customerName: "Jordan Lee",
    customerStreet: "742 Evergreen Terrace",
    customerCity: "Springfield",
    customerState: "IL",
    customerZip: "62704",
    counterpartyName: "Acme Recovery LLC",
    accountReference: "ACM-4821",
    amountCents: 124500,
    caseTitle: "Medical collection — fictional Acme Recovery",
    today: format(new Date(), "MMMM d, yyyy"),
  });

  await db.insert(letters).values({
    id: id("ltr"),
    caseId,
    userId: customerId,
    templateKey: "debt_validation",
    subject: template.subject,
    bodyHtml: html,
    status: "pending_approval",
    citationsJson: ["fdcpa-809-validation", "reg-f-1006-34"],
    toName: "Acme Recovery LLC",
    toStreet: "100 Collection Way",
    toCity: "Chicago",
    toState: "IL",
    toZip: "60601",
  });

  await db.insert(reminders).values({
    id: id("rem"),
    userId: customerId,
    caseId,
    title: "Check for collector reply (30-day validation window)",
    dueAt: new Date(Date.now() + 30 * 86400_000).toISOString(),
  });

  await db.insert(timelineEvents).values([
    {
      id: id("evt"),
      userId: customerId,
      caseId,
      kind: "case_created",
      title: "Demo case opened",
      detail: "Seeded fictional medical collection dispute.",
    },
    {
      id: id("evt"),
      userId: customerId,
      caseId,
      kind: "document_processed",
      title: "Collection notice processed",
      detail: "Mock classification: collection_notice",
    },
    {
      id: id("evt"),
      userId: customerId,
      caseId,
      kind: "letter_drafted",
      title: "Validation letter awaiting approval",
      detail: "Customer should review before sandbox send.",
    },
  ]);

  await db.insert(exceptions).values({
    id: id("exc"),
    caseId,
    userId: customerId,
    severity: "low",
    title: "Demo: welcome exception",
    detail: "Sample exception so the admin queue is not empty on first login.",
  });

  await db
    .insert(featureFlags)
    .values({
      key: "billing_enabled",
      enabled: 0,
      description: "Production charging disabled",
    })
    .onConflictDoUpdate({
      target: featureFlags.key,
      set: { enabled: 0 },
    });

  console.log("Demo seed complete (synthetic data only)");
  console.log("Admin email:   ", adminEmail, "(password from DEMO_ADMIN_PASSWORD)");
  console.log("Customer email:", customerEmail, "(password from DEMO_CUSTOMER_PASSWORD)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
