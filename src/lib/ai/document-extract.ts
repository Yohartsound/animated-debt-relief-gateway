import { aiProviderStatus, getEnv } from "@/lib/env";

export type ExtractionResult = {
  provider: "openai" | "demo" | "mock";
  classification: string;
  fields: Record<string, unknown>;
  confidence: number;
  notes: string;
};

const CLASSIFICATIONS = [
  "collection_notice",
  "credit_report",
  "validation_letter",
  "identity_document",
  "payment_record",
  "other",
] as const;

/** Deterministic mock for demo / CI — not provider-connected. */
export function mockExtract(fileName: string, textHint?: string): ExtractionResult {
  const lower = `${fileName} ${textHint ?? ""}`.toLowerCase();
  let classification: (typeof CLASSIFICATIONS)[number] = "other";
  if (lower.includes("credit") || lower.includes("bureau")) classification = "credit_report";
  else if (lower.includes("collect") || lower.includes("demand")) classification = "collection_notice";
  else if (lower.includes("valid")) classification = "validation_letter";
  else if (lower.includes("id") || lower.includes("license")) classification = "identity_document";
  else if (lower.includes("payment") || lower.includes("receipt")) classification = "payment_record";

  return {
    provider: "demo",
    classification,
    fields: {
      creditorName: classification === "collection_notice" ? "Sample Collections LLC" : null,
      accountLast4: "4821",
      balanceCents: classification === "collection_notice" ? 124500 : null,
      reportDate: "2025-11-01",
      disputedItems: classification === "credit_report" ? ["Medical collection — Acme Recovery"] : [],
    },
    confidence: 0.72,
    notes:
      "Mock extractor used (OPENAI_API_KEY unset). Results are fictional helpers for workflow testing only.",
  };
}

export async function extractDocument(opts: {
  fileName: string;
  mimeType: string;
  bytes: Buffer;
  textHint?: string;
}): Promise<ExtractionResult> {
  if (aiProviderStatus() === "demo") {
    return mockExtract(opts.fileName, opts.textHint);
  }

  const env = getEnv();
  const b64 = opts.bytes.toString("base64");
  const dataUrl = `data:${opts.mimeType};base64,${b64}`;

  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Extract structured debt-dispute document fields as JSON with keys: classification (one of ${CLASSIFICATIONS.join(",")}), fields (object), confidence (0-1), notes (string). Do not invent balances not present. Plain language notes only.`,
            },
            opts.mimeType === "application/pdf" || opts.mimeType.startsWith("image/")
              ? {
                  type: opts.mimeType === "application/pdf" ? "input_file" : "input_image",
                  ...(opts.mimeType === "application/pdf"
                    ? { filename: opts.fileName, file_data: dataUrl }
                    : { image_url: dataUrl }),
                }
              : {
                  type: "input_text",
                  text: `Filename: ${opts.fileName}\nContent hint:\n${opts.textHint ?? opts.bytes.toString("utf8").slice(0, 8000)}`,
                },
          ],
        },
      ],
      text: { format: { type: "json_object" } },
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`OpenAI extract failed: ${res.status} ${detail.slice(0, 300)}`);
  }

  const json = (await res.json()) as { output_text?: string };
  const parsed = JSON.parse(json.output_text || "{}") as Partial<ExtractionResult>;
  return {
    provider: "openai",
    classification: String(parsed.classification ?? "other"),
    fields: (parsed.fields as Record<string, unknown>) ?? {},
    confidence: Number(parsed.confidence ?? 0.5),
    notes: String(parsed.notes ?? ""),
  };
}
