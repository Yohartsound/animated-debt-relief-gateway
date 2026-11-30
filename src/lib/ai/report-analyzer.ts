import { aiProviderStatus, getEnv } from "@/lib/env";

export type ReportFinding = {
  id: string;
  bureau?: string;
  accountName?: string;
  accountLast4?: string;
  issue:
    | "possible_inaccuracy"
    | "missing_field"
    | "cross_bureau_difference"
    | "collection_entry"
    | "needs_human_review"
    | "informational";
  detail: string;
  /** Explicitly: difference ≠ automatic legal violation */
  doesNotAssumeViolation: true;
  evidenceSnippets: string[];
};

export type ReportAnalysis = {
  provider: "openai" | "rules";
  documentKind: "credit_report" | "collection_notice" | "unknown";
  findings: ReportFinding[];
  normalizedAccounts: {
    key: string;
    name: string;
    bureaus: string[];
    balances: string[];
    statuses: string[];
  }[];
  disclaimer: string;
};

function rulesFromText(text: string, kindHint?: string): ReportAnalysis {
  const lower = text.toLowerCase();
  const documentKind: ReportAnalysis["documentKind"] =
    kindHint === "collection_notice" || lower.includes("collect")
      ? "collection_notice"
      : kindHint === "credit_report" || lower.includes("experian") || lower.includes("equifax") || lower.includes("transunion")
        ? "credit_report"
        : "unknown";

  const findings: ReportFinding[] = [];
  const normalizedAccounts: ReportAnalysis["normalizedAccounts"] = [];

  if (documentKind === "collection_notice") {
    findings.push({
      id: "cn-1",
      issue: "informational",
      detail: "Collection notice language detected. Check for validation/itemization fields before disputing.",
      doesNotAssumeViolation: true,
      evidenceSnippets: ["collection"],
    });
    if (!lower.includes("itemization") && !lower.includes("amount")) {
      findings.push({
        id: "cn-2",
        issue: "missing_field",
        detail: "Amount/itemization cues were not clearly found in text extraction.",
        doesNotAssumeViolation: true,
        evidenceSnippets: [],
      });
    }
  }

  if (documentKind === "credit_report") {
    const bureaus = ["experian", "equifax", "transunion"].filter((b) => lower.includes(b));
    findings.push({
      id: "cr-1",
      issue: "informational",
      detail: `Detected bureau markers: ${bureaus.join(", ") || "none clear"}. Cross-bureau differences are noted for review and are not automatically violations.`,
      doesNotAssumeViolation: true,
      evidenceSnippets: bureaus,
    });
    if (lower.includes("collection")) {
      findings.push({
        id: "cr-2",
        issue: "collection_entry",
        detail: "Collection-related language appears on the report excerpt.",
        doesNotAssumeViolation: true,
        evidenceSnippets: ["collection"],
      });
      normalizedAccounts.push({
        key: "collection-unknown",
        name: "Collection trade line (unverified parse)",
        bureaus: bureaus.length ? bureaus : ["unknown"],
        balances: [],
        statuses: ["collection"],
      });
    }
  }

  if (findings.length === 0) {
    findings.push({
      id: "unk-1",
      issue: "needs_human_review",
      detail: "Could not confidently classify the document from text alone.",
      doesNotAssumeViolation: true,
      evidenceSnippets: [],
    });
  }

  return {
    provider: "rules",
    documentKind,
    findings,
    normalizedAccounts,
    disclaimer:
      "Analyzer output is educational. Cross-bureau differences or missing fields are not assumed to be legal violations. No outcome guarantees.",
  };
}

export async function analyzeConsumerDocument(opts: {
  fileName: string;
  text: string;
  kindHint?: "credit_report" | "collection_notice";
}): Promise<ReportAnalysis> {
  const baseline = rulesFromText(opts.text, opts.kindHint);
  if (aiProviderStatus() === "demo") return baseline;

  const env = getEnv();
  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      instructions: `Analyze a consumer credit report or collection notice. Return JSON with findings[].
Each finding MUST set doesNotAssumeViolation=true. Never treat cross-bureau differences as automatic violations.
Never guarantee removals. Filename: ${opts.fileName}`,
      input: opts.text.slice(0, 12000),
      text: { format: { type: "json_object" } },
    }),
  });
  if (!res.ok) return baseline;
  try {
    const json = (await res.json()) as { output_text?: string };
    const parsed = JSON.parse(json.output_text || "{}") as Partial<ReportAnalysis>;
    return {
      provider: "openai",
      documentKind: parsed.documentKind ?? baseline.documentKind,
      findings: (parsed.findings as ReportFinding[])?.map((f) => ({
        ...f,
        doesNotAssumeViolation: true as const,
      })) ?? baseline.findings,
      normalizedAccounts: parsed.normalizedAccounts ?? baseline.normalizedAccounts,
      disclaimer: baseline.disclaimer,
    };
  } catch {
    return baseline;
  }
}
