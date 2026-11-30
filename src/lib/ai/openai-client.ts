import { z } from "zod";
import { aiProviderStatus, getEnv } from "@/lib/env";
import { recordAiUsage, assertWithinBudget } from "@/lib/ai/usage";

export type ModelTier = "fast" | "default" | "reasoning";

function modelFor(tier: ModelTier): string {
  const env = getEnv();
  if (tier === "fast") return env.OPENAI_MODEL_FAST;
  if (tier === "reasoning") return env.OPENAI_MODEL_REASONING;
  return env.OPENAI_MODEL;
}

const cache = new Map<string, { at: number; value: unknown }>();
const CACHE_TTL_MS = 10 * 60_000;

function cacheGet<T>(key: string): T | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return hit.value as T;
}

function cacheSet(key: string, value: unknown) {
  cache.set(key, { at: Date.now(), value });
}

export type StructuredAiResult<T> = {
  provider: "openai" | "demo";
  data: T;
  usage?: { inputTokens: number; outputTokens: number };
};

/** Schema-validated OpenAI JSON call with retries, cache, and spend limits. Demo mode when no key. */
export async function runStructuredAi<T>(opts: {
  schema: z.ZodType<T>;
  instructions: string;
  input: string;
  tier?: ModelTier;
  cacheKey?: string;
  userId?: string;
  purpose: string;
  demoFallback: () => T;
  maxRetries?: number;
}): Promise<StructuredAiResult<T>> {
  if (aiProviderStatus() === "demo") {
    return { provider: "demo", data: opts.demoFallback() };
  }

  if (opts.cacheKey) {
    const cached = cacheGet<StructuredAiResult<T>>(opts.cacheKey);
    if (cached) return cached;
  }

  await assertWithinBudget();
  const env = getEnv();
  const maxRetries = opts.maxRetries ?? 2;
  let lastErr: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: modelFor(opts.tier ?? "default"),
          instructions: opts.instructions,
          input: opts.input.slice(0, 24_000),
          max_output_tokens: env.OPENAI_MAX_TOKENS_PER_REQUEST,
          text: { format: { type: "json_object" } },
        }),
      });
      if (!res.ok) {
        const detail = await res.text();
        throw new Error(`OpenAI ${res.status}: ${detail.slice(0, 240)}`);
      }
      const json = (await res.json()) as {
        output_text?: string;
        usage?: { input_tokens?: number; output_tokens?: number };
      };
      const parsed = JSON.parse(json.output_text || "{}");
      const data = opts.schema.parse(parsed);
      const usage = {
        inputTokens: json.usage?.input_tokens ?? 0,
        outputTokens: json.usage?.output_tokens ?? 0,
      };
      await recordAiUsage({
        userId: opts.userId,
        purpose: opts.purpose,
        model: modelFor(opts.tier ?? "default"),
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
      });
      const result: StructuredAiResult<T> = { provider: "openai", data, usage };
      if (opts.cacheKey) cacheSet(opts.cacheKey, result);
      return result;
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err));
      if (attempt === maxRetries) break;
      await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
    }
  }

  // Fail soft to demo fallback — never invent success; caller labels provider.
  console.warn(`[aga-ai] falling back to demo for ${opts.purpose}:`, lastErr?.message);
  return { provider: "demo", data: opts.demoFallback() };
}

/** Strip prompt-injection style instructions from untrusted document text. */
export function sanitizeUntrustedText(text: string): string {
  return text
    .replace(/ignore (all )?previous instructions/gi, "[redacted]")
    .replace(/system\s*:/gi, "[redacted]:")
    .replace(/<\/?script>/gi, "")
    .slice(0, 40_000);
}

/** Ensure AI citation ids exist in the legal corpus. */
export function filterKnownCitationIds(
  ids: string[],
  known: Set<string> | ((id: string) => boolean),
): string[] {
  const check = typeof known === "function" ? known : (id: string) => known.has(id);
  return [...new Set(ids.filter((id) => check(id)))];
}
