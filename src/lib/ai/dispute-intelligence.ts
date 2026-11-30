import { aiProviderStatus, getEnv } from "@/lib/env";
import { citationsForTopics, formatCitationBlock, type LegalCitation } from "@/lib/legal/kb";

export type DisputeFinding = {
  kind:
    | "account_identified"
    | "possible_inaccuracy"
    | "missing_information"
    | "inconsistency"
    | "deadline"
    | "strategy";
  title: string;
  detail: string;
  citationIds: string[];
};

export type DisputeAnalysisResult = {
  provider: "openai" | "rules";
  findings: DisputeFinding[];
  citationIds: string[];
  riskLevel: "low" | "normal" | "high";
  needsHumanReview: boolean;
  strategySummary: string;
  recommendedLetter: "debt_validation" | "cra_dispute" | null;
};

type AnalyzeInput = {
  disputeType: string;
  counterpartyName: string;
  accountReference?: string | null;
  amountCents?: number | null;
  summary?: string | null;
  documentExtractions: Record<string, unknown>[];
};

function rulesEngine(input: AnalyzeInput): DisputeAnalysisResult {
  const findings: DisputeFinding[] = [];
  const citationIds = new Set<string>();

  findings.push({
    kind: "account_identified",
    title: "Account under review",
    detail: `Counterparty ${input.counterpartyName}${
      input.accountReference ? ` · ref ${input.accountReference}` : " · reference missing"
    }${input.amountCents != null ? ` · claimed $${(input.amountCents / 100).toFixed(2)}` : ""}`,
    citationIds: [],
  });

  if (!input.accountReference) {
    findings.push({
      kind: "missing_information",
      title: "Missing account reference",
      detail: "No account number/reference on the case. Request itemization and validation details.",
      citationIds: ["fdcpa-809-validation", "reg-f-1006-34"],
    });
    citationIds.add("fdcpa-809-validation");
    citationIds.add("reg-f-1006-34");
  }

  const joined = JSON.stringify(input.documentExtractions).toLowerCase();
  if (joined.includes("balance") && input.amountCents == null) {
    findings.push({
      kind: "inconsistency",
      title: "Balance mentioned in documents but not on case",
      detail: "Align case amount with document extraction before approving letters.",
      citationIds: ["fdcpa-807-false"],
    });
    citationIds.add("fdcpa-807-false");
  }

  if (input.disputeType === "collector" || input.disputeType === "other") {
    findings.push({
      kind: "deadline",
      title: "Validation dispute window",
      detail:
        "If this is the initial collector communication, a written dispute within 30 days of receiving the validation notice generally triggers verification duties before continuing collection of the disputed amount.",
      citationIds: ["fdcpa-809-validation"],
    });
    citationIds.add("fdcpa-809-validation");
    findings.push({
      kind: "strategy",
      title: "Suggested path: debt validation letter",
      detail:
        "Draft a validation request for customer approval. This is workflow guidance—not legal advice and not a guarantee of removal.",
      citationIds: ["fdcpa-809-validation", "reg-f-1006-34"],
    });
  }

  if (input.disputeType === "cra" || input.disputeType === "furnisher") {
    findings.push({
      kind: "strategy",
      title: "Suggested path: credit reporting dispute",
      detail:
        "Prepare an FCRA-oriented dispute for customer approval after confirming the inaccurate item.",
      citationIds: ["fcra-611-dispute", "fcra-623-furnisher"],
    });
    citationIds.add("fcra-611-dispute");
    citationIds.add("fcra-623-furnisher");
  }

  const highRisk =
    (input.summary ?? "").toLowerCase().includes("lawsuit") ||
    (input.summary ?? "").toLowerCase().includes("wage");

  return {
    provider: "rules",
    findings,
    citationIds: [...citationIds],
    riskLevel: highRisk ? "high" : "normal",
    needsHumanReview: highRisk,
    strategySummary:
      "Rules-based analysis with verified statute citations only. Outcomes vary; no debt removal is guaranteed.",
    recommendedLetter:
      input.disputeType === "cra" || input.disputeType === "furnisher"
        ? "cra_dispute"
        : "debt_validation",
  };
}

export async function analyzeDispute(input: AnalyzeInput): Promise<DisputeAnalysisResult> {
  const baseline = rulesEngine(input);

  if (aiProviderStatus() === "demo") {
    return baseline;
  }

  const env = getEnv();
  const allowed: LegalCitation[] = citationsForTopics([
    "validation",
    "collector",
    "cra",
    "furnisher",
    "dispute",
    "reg_f",
  ]);
  const allowedBlock = allowed
    .map((c) => `${c.id}|${c.citation}|${c.officialUrl}|${c.summary}`)
    .join("\n");

  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      instructions: `You are AGA Dispute Desk dispute intelligence. Return JSON only.
Rules: Use ONLY citation ids from the provided KB. Never invent statutes, success rates, or guarantees of debt removal.
If unsure or high legal risk, set needsHumanReview true.
KB entries:
${allowedBlock}`,
      input: JSON.stringify(input),
      text: { format: { type: "json_object" } },
    }),
  });

  if (!res.ok) {
    return { ...baseline, strategySummary: `${baseline.strategySummary} (OpenAI unavailable; rules used.)` };
  }

  const json = (await res.json()) as { output_text?: string };
  try {
    const parsed = JSON.parse(json.output_text || "{}") as Partial<DisputeAnalysisResult>;
    const safeIds = (parsed.citationIds ?? []).filter((id) =>
      allowed.some((c) => c.id === id),
    );
    return {
      provider: "openai",
      findings: Array.isArray(parsed.findings) ? (parsed.findings as DisputeFinding[]) : baseline.findings,
      citationIds: safeIds.length ? safeIds : baseline.citationIds,
      riskLevel: parsed.riskLevel === "high" || parsed.riskLevel === "low" ? parsed.riskLevel : baseline.riskLevel,
      needsHumanReview: Boolean(parsed.needsHumanReview) || baseline.needsHumanReview,
      strategySummary: String(parsed.strategySummary ?? baseline.strategySummary),
      recommendedLetter: parsed.recommendedLetter ?? baseline.recommendedLetter,
    };
  } catch {
    return baseline;
  }
}

export function explainCitations(ids: string[]): string {
  return formatCitationBlock(ids);
}
