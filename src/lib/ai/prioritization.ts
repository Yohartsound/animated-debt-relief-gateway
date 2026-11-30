import { getCitation } from "@/lib/legal/kb";

export type PriorityCategory =
  | "validation_gap"
  | "reporting_accuracy"
  | "time_bar_signal"
  | "identity_theft_signal"
  | "harassment_signal"
  | "missing_evidence"
  | "high_risk_legal"
  | "routine_follow_up";

export type PriorityItem = {
  category: PriorityCategory;
  title: string;
  evidence: string[];
  legalAuthorityIds: string[];
  deadlineHint: string | null;
  /** Evidence quality / completeness — NOT predicted success % */
  confidence: "low" | "medium" | "high";
  risks: string[];
  recommendedAction: string;
};

export type PrioritizationInput = {
  disputeType: string;
  hasAccountRef: boolean;
  hasCollectionNotice: boolean;
  hasCreditReport: boolean;
  amountCents?: number | null;
  summary?: string | null;
  solStatus?: string | null;
};

export function prioritizeDispute(input: PrioritizationInput): PriorityItem[] {
  const items: PriorityItem[] = [];

  if (!input.hasCollectionNotice && input.disputeType === "collector") {
    items.push({
      category: "missing_evidence",
      title: "Collection notice not on file",
      evidence: ["Case type is collector", "No collection_notice document linked"],
      legalAuthorityIds: ["fdcpa-809-validation", "reg-f-1006-34"],
      deadlineHint: "Validation-related rights often measured from receipt of validation notice.",
      confidence: "high",
      risks: ["Drafting letters without the notice may omit key dates or itemization fields."],
      recommendedAction: "Upload the collection notice before approving outbound letters.",
    });
  }

  if (!input.hasAccountRef) {
    items.push({
      category: "validation_gap",
      title: "Account reference missing",
      evidence: ["accountReference empty on case"],
      legalAuthorityIds: ["fdcpa-809-validation", "reg-f-1006-34"],
      deadlineHint: null,
      confidence: "medium",
      risks: ["Collector may claim wrong account if reference is guessed."],
      recommendedAction: "Request itemization/validation rather than inventing an account number.",
    });
  }

  if (input.hasCreditReport) {
    items.push({
      category: "reporting_accuracy",
      title: "Review credit-report trade lines for unverifiable items",
      evidence: ["Credit report document present"],
      legalAuthorityIds: ["fcra-611-dispute", "fcra-623-furnisher"],
      deadlineHint: "CRA reinvestigation timelines generally run after dispute receipt (FCRA § 1681i).",
      confidence: "medium",
      risks: [
        "Difference across bureaus is not automatically a violation.",
        "Do not assume inconsistency equals illegal reporting.",
      ],
      recommendedAction: "Normalize trade lines and dispute only specific, evidenced inaccuracies.",
    });
  }

  if (input.solStatus === "likely_outside") {
    items.push({
      category: "time_bar_signal",
      title: "Modeled litigation SOL may be outside period",
      evidence: [`SOL checker status: ${input.solStatus}`],
      legalAuthorityIds: ["fdcpa-807-false"],
      deadlineHint: null,
      confidence: "low",
      risks: [
        "SOL models are educational; acknowledgments/payments can change analysis.",
        "Time-barred ≠ must-delete from credit report.",
      ],
      recommendedAction: "Flag for human review before any letter asserting time-bar defenses.",
    });
  }

  const summary = (input.summary ?? "").toLowerCase();
  if (summary.includes("lawsuit") || summary.includes("wage") || summary.includes("arrest")) {
    items.push({
      category: "high_risk_legal",
      title: "High-risk language in case notes",
      evidence: ["Case summary contains litigation/enforcement keywords"],
      legalAuthorityIds: ["fdcpa-807-false", "reg-f-1006-14"],
      deadlineHint: null,
      confidence: "medium",
      risks: ["Automated drafting may be inappropriate; human review required."],
      recommendedAction: "Route to admin exception queue before customer-facing strategy claims.",
    });
  }

  if (items.length === 0) {
    items.push({
      category: "routine_follow_up",
      title: "Routine evidence review",
      evidence: ["No high-priority gaps detected by rules engine"],
      legalAuthorityIds: [],
      deadlineHint: null,
      confidence: "low",
      risks: ["Rules engines miss nuance — keep human oversight."],
      recommendedAction: "Run dispute intelligence and keep timeline reminders current.",
    });
  }

  // Drop any unknown citation ids (safety)
  return items.map((item) => ({
    ...item,
    legalAuthorityIds: item.legalAuthorityIds.filter((id) => Boolean(getCitation(id))),
  }));
}
