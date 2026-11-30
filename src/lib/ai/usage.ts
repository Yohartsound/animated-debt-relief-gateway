import { eq, gte, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { aiUsage } from "@/lib/db/schema";
import { getEnv } from "@/lib/env";
import { id } from "@/lib/ids";

/** Rough cents estimate for budgeting (not a billing invoice). */
function estimateCents(inputTokens: number, outputTokens: number): number {
  // ~$0.40 / 1M in + $1.60 / 1M out placeholder for mini-class models
  return Math.ceil((inputTokens * 0.04 + outputTokens * 0.16) / 100);
}

export async function recordAiUsage(opts: {
  userId?: string;
  purpose: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
}) {
  const db = await getDb();
  const cents = estimateCents(opts.inputTokens, opts.outputTokens);
  await db.insert(aiUsage).values({
    id: id("aiu"),
    userId: opts.userId ?? null,
    purpose: opts.purpose,
    model: opts.model,
    inputTokens: opts.inputTokens,
    outputTokens: opts.outputTokens,
    estimatedCents: cents,
  });
}

export async function assertWithinBudget() {
  const env = getEnv();
  const db = await getDb();
  const since = new Date(Date.now() - 24 * 3600_000).toISOString();
  const rows = await db
    .select({
      tokens: sql<number>`coalesce(sum(${aiUsage.inputTokens} + ${aiUsage.outputTokens}), 0)::int`,
      cents: sql<number>`coalesce(sum(${aiUsage.estimatedCents}), 0)::int`,
    })
    .from(aiUsage)
    .where(gte(aiUsage.createdAt, since));
  const tokens = rows[0]?.tokens ?? 0;
  const cents = rows[0]?.cents ?? 0;
  if (tokens >= env.OPENAI_DAILY_TOKEN_BUDGET) {
    throw new Error("Daily AI token budget exceeded");
  }
  if (cents >= env.OPENAI_DAILY_SPEND_CENTS) {
    throw new Error("Daily AI spend budget exceeded");
  }
}

export async function usageSummary(days = 7) {
  const db = await getDb();
  const since = new Date(Date.now() - days * 86400_000).toISOString();
  const rows = await db
    .select({
      purpose: aiUsage.purpose,
      calls: sql<number>`count(*)::int`,
      tokens: sql<number>`coalesce(sum(${aiUsage.inputTokens} + ${aiUsage.outputTokens}), 0)::int`,
      cents: sql<number>`coalesce(sum(${aiUsage.estimatedCents}), 0)::int`,
    })
    .from(aiUsage)
    .where(gte(aiUsage.createdAt, since))
    .groupBy(aiUsage.purpose);
  return rows;
}

export async function usageByUser(userId: string) {
  const db = await getDb();
  return db.select().from(aiUsage).where(eq(aiUsage.userId, userId)).limit(50);
}
