import { getDb } from "@/lib/db/client";
import { emailOutbox } from "@/lib/db/schema";
import { emailProviderStatus, getEnv } from "@/lib/env";
import { id } from "@/lib/ids";

export async function sendEmail(opts: {
  to: string;
  subject: string;
  bodyText: string;
}): Promise<{ provider: string; outboxId: string }> {
  const env = getEnv();
  const db = await getDb();
  const outboxId = id("eml");

  if (emailProviderStatus() === "provider-connected" && env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [opts.to],
        subject: opts.subject,
        text: opts.bodyText,
      }),
    });
    if (!res.ok) {
      const detail = await res.text();
      await db.insert(emailOutbox).values({
        id: outboxId,
        toAddress: opts.to,
        subject: opts.subject,
        bodyText: opts.bodyText,
        provider: "resend",
        status: "failed",
        providerRef: detail.slice(0, 500),
      });
      throw new Error(`Resend failed: ${res.status}`);
    }
    const json = (await res.json()) as { id?: string };
    await db.insert(emailOutbox).values({
      id: outboxId,
      toAddress: opts.to,
      subject: opts.subject,
      bodyText: opts.bodyText,
      provider: "resend",
      status: "sent",
      providerRef: json.id,
      sentAt: new Date().toISOString(),
    });
    return { provider: "resend", outboxId };
  }

  await db.insert(emailOutbox).values({
    id: outboxId,
    toAddress: opts.to,
    subject: opts.subject,
    bodyText: opts.bodyText,
    provider: "outbox",
    status: "queued",
  });
  console.info(`[email:outbox] to=${opts.to} subject=${opts.subject}`);
  return { provider: "outbox", outboxId };
}
