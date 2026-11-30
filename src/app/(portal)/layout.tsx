import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { LogoutButton } from "@/components/logout-button";
import { PortalNav } from "@/components/portal-nav";
import { BrandLink } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { consents } from "@/lib/db/schema";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  await ensureBooted();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const db = await getDb();
  const consent = await db.select().from(consents).where(eq(consents.userId, user.id)).limit(1);

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 md:px-8">
        <BrandLink href="/dashboard" />
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden text-muted sm:inline">{user.fullName}</span>
          {user.role === "admin" && (
            <Link href="/admin" className="text-green">
              Admin
            </Link>
          )}
          <LogoutButton />
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl px-5 pb-16 md:px-8">
        <PortalNav mode="customer" />
        {!consent[0] ? (
          <div className="panel mb-6 p-4 text-sm">
            Finish{" "}
            <Link className="text-green underline" href="/onboarding">
              onboarding & consent
            </Link>{" "}
            to unlock the full workspace.
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
}
