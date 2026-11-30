import { z } from "zod";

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
  DOCUMENT_ENCRYPTION_KEY: z
    .string()
    .default("0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"),
  SUPABASE_URL: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_STORAGE_BUCKET: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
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
});

export type AppEnv = z.infer<typeof envSchema>;

let cached: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (cached) return cached;
  cached = envSchema.parse(process.env);
  return cached;
}

export function aiProviderStatus(): "provider-connected" | "mock" {
  return getEnv().OPENAI_API_KEY ? "provider-connected" : "mock";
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
