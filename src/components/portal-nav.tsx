"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const customerLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/documents", label: "Documents" },
  { href: "/cases", label: "Cases" },
  { href: "/letters", label: "Letters" },
  { href: "/assistant", label: "Assistant" },
  { href: "/timeline", label: "Timeline" },
  { href: "/settings", label: "Settings" },
];

const adminLinks = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/exceptions", label: "Exceptions" },
  { href: "/admin/cases", label: "Cases" },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/intelligence", label: "Intelligence" },
  { href: "/admin/legal-kb", label: "Legal KB" },
  { href: "/admin/usage", label: "AI usage" },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/security", label: "Security" },
  { href: "/admin/audit", label: "Audit" },
];

export function PortalNav({ mode }: { mode: "customer" | "admin" }) {
  const pathname = usePathname();
  const links = mode === "admin" ? adminLinks : customerLinks;
  return (
    <nav className="mb-8 flex flex-wrap gap-2" aria-label="Portal">
      {links.map((link) => {
        const active =
          pathname === link.href ||
          (link.href !== "/admin" &&
            link.href !== "/dashboard" &&
            pathname.startsWith(`${link.href}/`));
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
              active
                ? "bg-green text-[#fff] hover:text-[#fff]"
                : "bg-white/70 text-muted hover:bg-green-mist hover:text-green"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
