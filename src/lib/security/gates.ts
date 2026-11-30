import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { consents, featureFlags, users, type User } from "@/lib/db/schema";

export async function requireUploadEligibility(user: User): Promise<void> {
  if (user.deletedAt) throw new Error("Account is scheduled for deletion");
  if (!user.emailVerifiedAt) {
    throw new Error("Verify your email before uploading sensitive documents");
  }

  const db = await getDb();
  const flag = await db
    .select()
    .from(featureFlags)
    .where(eq(featureFlags.key, "require_identity_before_upload"))
    .limit(1);
  const requireIdentity = flag[0] ? flag[0].enabled === 1 : true;

  const consent = await db
    .select()
    .from(consents)
    .where(eq(consents.userId, user.id))
    .limit(1);
  if (!consent[0]) throw new Error("Complete e-consent onboarding before uploading");

  if (requireIdentity && user.identityStatus !== "verified") {
    throw new Error("Complete identity verification before uploading sensitive documents");
  }
}

export async function assertActiveUser(userId: string): Promise<User> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(users)
    .where(and(eq(users.id, userId), isNull(users.deletedAt)))
    .limit(1);
  if (!rows[0]) throw new Error("Account not found or deleted");
  return rows[0];
}

/** Allowed document classifications for dispute desk. */
export const DOCUMENT_CLASSIFICATIONS = [
  "credit_report",
  "collection_notice",
  "account_statement",
  "correspondence",
  "evidence",
  "validation_letter",
  "identity_document",
  "payment_record",
  "unclassified",
  "other",
] as const;
