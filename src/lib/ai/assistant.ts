import { aiProviderStatus, getEnv } from "@/lib/env";

const DISCLAIMER =
  "I can help you understand your case status and next steps. I do not give legal advice, and AGA Dispute Desk does not guarantee debt removal or credit score changes.";

export async function assistantReply(opts: {
  userMessage: string;
  caseContext: string;
}): Promise<{ content: string; provider: "openai" | "mock" }> {
  if (aiProviderStatus() === "mock") {
    return {
      provider: "mock",
      content: `${DISCLAIMER}\n\nBased on your current case notes:\n${opts.caseContext || "(no open cases yet)"}\n\nYou asked: “${opts.userMessage.trim()}”\n\nSuggested next step: review any letters waiting for your approval, then upload any new collector replies to Documents so we can add them to the timeline. If something looks urgent or confusing, use Support and an admin will see it in the exception queue.`,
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
      instructions: `You are the AGA Dispute Desk customer assistant. Be calm, plain-language, and accurate. Never invent success rates, testimonials, or guarantees of debt removal. Always remind users that outcomes vary and this is not legal advice. Case context:\n${opts.caseContext}`,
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
