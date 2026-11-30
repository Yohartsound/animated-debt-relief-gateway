import { NextResponse } from "next/server";
import { z } from "zod";
import { checkSol } from "@/lib/legal/sol-rules";
import { rateLimit } from "@/lib/security/rate-limit";

const schema = z.object({
  state: z.string().length(2),
  category: z.enum([
    "credit_card",
    "medical",
    "auto_deficiency",
    "personal_loan",
    "open_account",
    "written_contract",
    "judgment",
    "unknown",
  ]),
  referenceDate: z.string().optional(),
  hasJudgment: z.boolean().optional(),
});

/** Free public SOL checker — no account, no sensitive PII required. */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  const limited = rateLimit(`sol:${ip}`, 30, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  const body = schema.safeParse(await req.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid SOL check input" }, { status: 400 });
  }

  const result = checkSol(body.data);
  return NextResponse.json({ ok: true, result });
}
