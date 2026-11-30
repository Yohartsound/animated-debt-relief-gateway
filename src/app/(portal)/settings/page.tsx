import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { SupportForm } from "@/components/support-form";
import { BillingCheckoutButton } from "@/components/billing-checkout-button";
import { IdentityForm } from "@/components/identity-form";
import { AccountDeleteButton } from "@/components/account-delete-button";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { consents, featureFlags, users } from "@/lib/db/schema";
import { getEnv } from "@/lib/env";

export default async function SettingsPage() {
  await ensureBooted();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const db = await getDb();
  const u = (await db.select().from(users).where(eq(users.id, user.id)).limit(1))[0];
  const consent = await db.select().from(consents).where(eq(consents.userId, user.id)).limit(1);
  const billingFlag = await db
    .select()
    .from(featureFlags)
    .where(eq(featureFlags.key, "billing_enabled"))
    .limit(1);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Settings & privacy</h1>
        <p className="mt-2 text-muted">
          Manage profile details, consent records, billing flags, and support.
        </p>
      </div>

      <section className="panel space-y-2 p-5 text-sm">
        <h2 className="font-serif text-xl">Profile</h2>
        <p>
          <strong>Name:</strong> {u.fullName}
        </p>
        <p>
          <strong>Email:</strong> {u.email}
          {u.emailVerifiedAt ? " (verified)" : " (unverified — check outbox)"}
        </p>
        <p>
          <strong>Mailing:</strong>{" "}
          {[u.mailingStreet, u.mailingCity, u.mailingState, u.mailingZip]
            .filter(Boolean)
            .join(", ") || "Complete onboarding"}
        </p>
        <p>
          <strong>Identity:</strong> {u.identityStatus}
          {u.identityVerifiedAt ? ` · ${u.identityVerifiedAt}` : ""}
        </p>
        <p>
          <strong>Retention until:</strong> {u.retentionUntil ?? "default policy (1 year from upload)"}
        </p>
      </section>

      {u.identityStatus !== "verified" && <IdentityForm />}

      <section className="panel space-y-2 p-5 text-sm">
        <h2 className="font-serif text-xl">Privacy & consent</h2>
        {consent[0] ? (
          <p>
            Consent version {consent[0].version} signed {consent[0].signedAt} as{" "}
            {consent[0].typedName}.
          </p>
        ) : (
          <p>No consent on file.</p>
        )}
        <p className="text-muted">
          You can purge documents and soft-delete your account below. Audit tombstones may be
          retained for a short compliance window.
        </p>
        <AccountDeleteButton />
      </section>

      <section className="panel space-y-2 p-5 text-sm">
        <h2 className="font-serif text-xl">Billing</h2>
        <p>
          Feature flag <code>billing_enabled</code>:{" "}
          {billingFlag[0]?.enabled === 1 || getEnv().BILLING_ENABLED ? "on" : "off"} (production
          charging disabled by default).
        </p>
        <BillingCheckoutButton />
      </section>

      <SupportForm />
    </div>
  );
}
