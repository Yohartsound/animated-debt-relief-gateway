import type { Metadata } from "next";
import { Figtree, Fraunces } from "next/font/google";
import "./globals.css";
const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AGA Dispute Desk — Before You Pay That Old Collection, Know Your Rights",
    template: "%s · AGA Dispute Desk",
  },
  description:
    "Free tools for statute-of-limitations education and evidence-supported dispute organization. Not a law firm. No outcome guarantees.",
  openGraph: {
    title: "Before You Pay That Old Collection, Know Your Rights.",
    description:
      "AGA Dispute Desk — free SOL checker and evidenced dispute workspace for U.S. consumers.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={`${figtree.variable} ${fraunces.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
