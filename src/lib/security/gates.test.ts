import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { consents, users } from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { id } from "@/lib/ids";
import { requireUploadEligibility } from "./gates";

describe("upload eligibility gates", () => {
  beforeAll(async () => {
    await ensureBooted();
  });

  it("blocks unverified users without consent/identity", async () => {
    const db = await getDb();
    const userId = id("usr");
    await db.insert(users).values({
      id: userId,
      email: `${userId}@example.com`,
      fullName: "Gate Test",
      passwordHash: await hashPassword("password-long-enough"),
      role: "customer",
      identityStatus: "unverified",
    });
    const user = (await db.select().from(users).where(eq(users.id, userId)))[0];
    await expect(requireUploadEligibility(user)).rejects.toThrow(/email/i);
  });

  it("allows verified consented users", async () => {
    const db = await getDb();
    const userId = id("usr");
    await db.insert(users).values({
      id: userId,
      email: `${userId}@example.com`,
      fullName: "Ready User",
      passwordHash: await hashPassword("password-long-enough"),
      role: "customer",
      emailVerifiedAt: new Date().toISOString(),
      identityStatus: "verified",
      identityVerifiedAt: new Date().toISOString(),
    });
    await db.insert(consents).values({
      id: id("cns"),
      userId,
      version: "test",
      typedName: "Ready User",
      acceptedDisclosures: ["not_attorney"],
    });
    const user = (await db.select().from(users).where(eq(users.id, userId)))[0];
    await expect(requireUploadEligibility(user)).resolves.toBeUndefined();
  });
});
