import { aiProviderStatus, getEnv } from "@/lib/env";
import { LEGAL_KB } from "@/lib/legal/kb";

const DISCLAIMER =
  "I can help you understand your case status, timeline, and document gaps. I do not give legal advice, and AGA Dispute Desk does not guarantee debt removal or credit score changes.";

export async function assistantReply(opts: {
  userMessage: string;
  caseContext: string;
  timelineContext?: string;
  docsNeededHints?: string;
}): Promise<{ content: string; provider: "openai" | "mock" }> {
  const kbHint = LEGAL_KB.slice(0, 4)
    .map((c) => `${c.id}: ${c.citation}`)
    .join("; ");

  if (aiProviderStatus() === "mock") {
    const docs =
      opts.docsNeededHints ||
      "If you have not uploaded a collection notice or credit report excerpt yet, add it in Documents.";
    return {
      provider: "mock",
      content: `${DISCLAIMER}\n\nCase status:\n${opts.caseContext || "(no open cases yet)"}\n\nRecent timeline:\n${opts.timelineContext || "(no events)"}\n\nDocument nudge: ${docs}\n\nYou asked: “${opts.userMessage.trim()}”\n\nNext steps usually: (1) finish identity + consent if pending, (2) approve any drafted letters, (3) upload replies when they arrive, (4) use Analyze on a case for citation-backed strategy. Verified citation ids available in-product (e.g. ${kbHint}).`,
    };
  }

  const env = getEnv();
  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      instructions: `You are the AGA Dispute Desk customer assistant. Be calm and plain-language.
Never invent success rates, testimonials, or guarantees of debt removal.
Never invent statute citations; only reference citation ids from: ${kbHint}.
Explain progress, what documents are still useful, and what reply language may mean at a high level.
Not legal advice. Case context:\n${opts.caseContext}\nTimeline:\n${opts.timelineContext ?? ""}\nDocs:\n${opts.docsNeededHints ?? ""}`,
      input: opts.userMessage,
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`OpenAI assistant failed: ${res.status} ${detail.slice(0, 300)}`);
  }
  const json = (await res.json()) as { output_text?: string };
  return {
    provider: "openai",
    content: `${json.output_text ?? ""}\n\n—\n${DISCLAIMER}`,
  };
}
