import type { Metadata } from "next";
import { Figtree, Fraunces } from "next/font/google";
import "./globals.css";
import { ensureBooted } from "@/lib/boot";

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
  title: "AGA Dispute Desk",
  description:
    "Organize documented disputes with collectors and credit bureaus. Clear updates, careful automation, no outcome guarantees.",
};

ensureBooted();

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={`${figtree.variable} ${fraunces.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
