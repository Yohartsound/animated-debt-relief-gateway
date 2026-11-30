import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { assistantMemory, users } from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { id } from "@/lib/ids";
import { assistantReply, listAssistantMemory } from "./assistant";

describe("assistant case/user memory isolation", () => {
  beforeAll(async () => {
    await ensureBooted();
  });

  it("stores memory per user and does not leak across users", async () => {
    const db = await getDb();
    const a = id("usr");
    const b = id("usr");
    for (const [uid, email] of [
      [a, `${a}@example.com`],
      [b, `${b}@example.com`],
    ] as const) {
      await db.insert(users).values({
        id: uid,
        email,
        fullName: "Iso Test",
        passwordHash: await hashPassword("password-long-enough"),
        role: "customer",
        emailVerifiedAt: new Date().toISOString(),
      });
    }

    await assistantReply({
      userId: a,
      userMessage: "Secret topic alpha for user A only",
      caseContext: "Case A",
    });
    await assistantReply({
      userId: b,
      userMessage: "Different topic beta for user B",
      caseContext: "Case B",
    });

    const memA = await listAssistantMemory(a);
    const memB = await listAssistantMemory(b);
    expect(memA.some((m) => m.content.includes("alpha"))).toBe(true);
    expect(memB.some((m) => m.content.includes("beta"))).toBe(true);
    expect(memA.some((m) => m.content.includes("beta"))).toBe(false);
    expect(memB.some((m) => m.content.includes("alpha"))).toBe(false);

    // cleanup
    await db.delete(assistantMemory).where(eq(assistantMemory.userId, a));
    await db.delete(assistantMemory).where(eq(assistantMemory.userId, b));
    await db.delete(users).where(eq(users.id, a));
    await db.delete(users).where(eq(users.id, b));
  });
});
