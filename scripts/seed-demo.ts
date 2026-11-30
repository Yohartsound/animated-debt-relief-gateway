/**
 * Fictional demo seed — no paid credentials required.
 * npm run seed
 */
import { eq } from "drizzle-orm";
import { migrate } from "../src/lib/db/migrate";
import { getDb } from "../src/lib/db/client";
import { hashPassword } from "../src/lib/auth/password";
import {
  cases,
  consents,
  documents,
  exceptions,
  featureFlags,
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
import { format } from "date-fns";

async function main() {
  migrate();
  ensureSeedFlags();
  const db = getDb();

  const adminEmail = "admin@aga-demo.local";
  const customerEmail = "jordan.lee@example.com";

  for (const email of [adminEmail, customerEmail]) {
    const existing = db.select().from(users).where(eq(users.email, email)).all();
    for (const u of existing) {
      db.delete(users).where(eq(users.id, u.id)).run();
    }
  }

  const adminId = id("usr");
  const customerId = id("usr");

  db.insert(users)
    .values({
      id: adminId,
      email: adminEmail,
      fullName: "Alex Rivera",
      passwordHash: await hashPassword("ChangeMe-Admin-2026"),
      role: "admin",
      emailVerifiedAt: new Date().toISOString(),
    })
    .run();

  db.insert(users)
    .values({
      id: customerId,
      email: customerEmail,
      fullName: "Jordan Lee",
      passwordHash: await hashPassword("ChangeMe-Customer-2026"),
      role: "customer",
      emailVerifiedAt: new Date().toISOString(),
      mailingStreet: "742 Evergreen Terrace",
      mailingCity: "Springfield",
      mailingState: "IL",
      mailingZip: "62704",
      phone: "555-010-2040",
    })
    .run();

  db.insert(consents)
    .values({
      id: id("cns"),
      userId: customerId,
      version: CONSENT_VERSION,
      typedName: "Jordan Lee",
      acceptedDisclosures: CONSENT_DISCLOSURES.map((d) => d.id),
    })
    .run();

  const caseId = id("case");
  db.insert(cases)
    .values({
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
    })
    .run();

  const notice = Buffer.from(
    "FICTIONAL COLLECTION NOTICE\nAcme Recovery LLC\nAccount ACM-4821\nBalance $1,245.00\nThis is demo content only.\n",
    "utf8",
  );
  const stored = await storeDocument(customerId, "acme-collection-notice.txt", notice);
  const docId = id("doc");
  db.insert(documents)
    .values({
      id: docId,
      userId: customerId,
      caseId,
      originalName: "acme-collection-notice.txt",
      mimeType: "text/plain",
      sizeBytes: stored.sizeBytes,
      storageKey: stored.storageKey,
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
    })
    .run();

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

  db.insert(letters)
    .values({
      id: id("ltr"),
      caseId,
      userId: customerId,
      templateKey: "debt_validation",
      subject: template.subject,
      bodyHtml: html,
      status: "pending_approval",
      toName: "Acme Recovery LLC",
      toStreet: "100 Collection Way",
      toCity: "Chicago",
      toState: "IL",
      toZip: "60601",
    })
    .run();

  db.insert(reminders)
    .values({
      id: id("rem"),
      userId: customerId,
      caseId,
      title: "Check for collector reply",
      dueAt: new Date(Date.now() + 14 * 86400_000).toISOString(),
    })
    .run();

  db.insert(timelineEvents)
    .values([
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
    ])
    .run();

  db.insert(exceptions)
    .values({
      id: id("exc"),
      caseId,
      userId: customerId,
      severity: "low",
      title: "Demo: welcome exception",
      detail: "Sample exception so the admin queue is not empty on first login.",
    })
    .run();

  db.insert(featureFlags)
    .values({
      key: "billing_enabled",
      enabled: false,
      description: "Production charging disabled",
    })
    .onConflictDoUpdate({
      target: featureFlags.key,
      set: { enabled: false },
    })
    .run();

  console.log("Demo seed complete");
  console.log("Admin:   ", adminEmail, " / ChangeMe-Admin-2026");
  console.log("Customer:", customerEmail, " / ChangeMe-Customer-2026");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
