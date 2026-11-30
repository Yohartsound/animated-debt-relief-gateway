/**
 * Multi-tenant future hooks.
 * Single-tenant today (tenantId null = default). Schema/API accept tenant scoping without
 * requiring a second product surface yet.
 */

export type TenantContext = {
  tenantId: string | null;
  slug: string;
};

export const DEFAULT_TENANT: TenantContext = {
  tenantId: null,
  slug: "default",
};

export function resolveTenantId(raw?: string | null): string | null {
  if (!raw || raw === "default") return null;
  return raw;
}

/** Referral / conversion analytics — never send account numbers, SSNs, or case narratives to ads. */
export type SafeConversionEvent = {
  event:
    | "sol_check_completed"
    | "signup_started"
    | "signup_completed"
    | "identity_verified"
    | "case_created"
    | "letter_approved";
  /** Opaque campaign/referral code only */
  referralCode?: string;
  /** Coarse geo (state) optional — never street address */
  state?: string;
};

export function sanitizeConversionEvent(e: SafeConversionEvent): SafeConversionEvent {
  return {
    event: e.event,
    referralCode: e.referralCode?.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || undefined,
    state: e.state?.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2) || undefined,
  };
}
