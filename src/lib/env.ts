import { z } from "zod";
import { createHash, randomBytes } from "node:crypto";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.string().default("http://localhost:3000"),
  SESSION_SECRET: z
    .string()
    .min(32)
    .default("aga-dispute-desk-dev-session-secret-change-me"),
  DATABASE_URL: z.string().optional(),
  DATABASE_PATH: z.string().default("./data/aga.sqlite"),
  DOCUMENT_STORAGE_PATH: z.string().default("./data/documents"),
  /** Required in production. Dev/test may omit — an ephemeral non-shipped key is derived at runtime. */
  DOCUMENT_ENCRYPTION_KEY: z.string().optional(),
  SUPABASE_URL: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_STORAGE_BUCKET: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
  OPENAI_MODEL_FAST: z.string().default("gpt-4.1-mini"),
  OPENAI_MODEL_REASONING: z.string().default("gpt-4.1"),
  OPENAI_MAX_TOKENS_PER_REQUEST: z.coerce.number().default(4000),
  OPENAI_DAILY_TOKEN_BUDGET: z.coerce.number().default(200_000),
  OPENAI_DAILY_SPEND_CENTS: z.coerce.number().default(500),
  LOB_API_KEY: z.string().optional(),
  LOB_FROM_NAME: z.string().default("AGA Dispute Desk"),
  LOB_FROM_ADDRESS: z.string().default("185 Berry St"),
  LOB_FROM_CITY: z.string().default("San Francisco"),
  LOB_FROM_STATE: z.string().default("CA"),
  LOB_FROM_ZIP: z.string().default("94107"),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("AGA Dispute Desk <noreply@example.com>"),
  BILLING_ENABLED: z
    .string()
    .default("false")
    .transform((v) => v === "true" || v === "1"),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_PRICE_ID: z.string().optional(),
  DEMO_MODE: z
    .string()
    .default("true")
    .transform((v) => v !== "false" && v !== "0"),
  CRON_SECRET: z.string().optional(),
  DEMO_ADMIN_PASSWORD: z.string().optional(),
  DEMO_CUSTOMER_PASSWORD: z.string().optional(),
  ALLOW_DEMO_SEED: z
    .string()
    .optional()
    .transform((v) => v === "true" || v === "1"),
});

export type AppEnv = z.infer<typeof envSchema>;

let cached: AppEnv | null = null;
let ephemeralDocKey: string | null = null;

function resolveDocumentEncryptionKey(parsed: AppEnv): string {
  const provided = parsed.DOCUMENT_ENCRYPTION_KEY?.trim();
  if (provided && provided.length >= 64 && !/^0+$/.test(provided.slice(0, 16))) {
    return provided.slice(0, 64);
  }
  // Real production hosts (non-Netlify) must set an explicit key — never a fixed public constant.
  const netlifyPreview = Boolean(process.env.NETLIFY);
  if (parsed.NODE_ENV === "production" && !netlifyPreview) {
    throw new Error(
      "DOCUMENT_ENCRYPTION_KEY must be set to a 64-char hex secret in production (openssl rand -hex 32).",
    );
  }
  // Ephemeral per-process key for local/test/Netlify preview — not durable across restarts.
  if (!ephemeralDocKey) {
    ephemeralDocKey = createHash("sha256")
      .update(parsed.SESSION_SECRET)
      .update(netlifyPreview ? "netlify-preview" : randomBytes(16))
      .digest("hex");
  }
  return ephemeralDocKey;
}

export function getEnv(): AppEnv & { DOCUMENT_ENCRYPTION_KEY: string } {
  if (!cached) {
    cached = envSchema.parse(process.env);
  }
  const key = resolveDocumentEncryptionKey(cached);
  return { ...cached, DOCUMENT_ENCRYPTION_KEY: key };
}

/** Reset cached env (tests). */
export function resetEnvCache() {
  cached = null;
  ephemeralDocKey = null;
}

export function aiProviderStatus(): "provider-connected" | "demo" {
  return getEnv().OPENAI_API_KEY ? "provider-connected" : "demo";
}

export function postalProviderStatus(): "provider-connected-sandbox" | "local-sandbox" {
  return getEnv().LOB_API_KEY ? "provider-connected-sandbox" : "local-sandbox";
}

export function emailProviderStatus(): "provider-connected" | "outbox" {
  return getEnv().RESEND_API_KEY ? "provider-connected" : "outbox";
}

export function databaseStatus(): "postgres" | "pglite-local" {
  return getEnv().DATABASE_URL ? "postgres" : "pglite-local";
}
