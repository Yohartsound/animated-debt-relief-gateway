import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalNav } from "@/components/portal-nav";
import { BrandLink } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await ensureBooted();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/dashboard");

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <BrandLink href="/admin" />
        <div className="flex gap-3 text-sm">
          <Link href="/dashboard" className="text-muted">
            Customer view
          </Link>
          <span className="text-muted">{user.fullName}</span>
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl px-5 pb-16 md:px-8">
        <PortalNav mode="admin" />
        {children}
      </div>
    </div>
  );
}
