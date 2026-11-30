/**
 * State statute-of-limitations rules for consumer debt (simplified educational model).
 * Distinguishes litigation SOL vs credit-reporting expiration vs other limits.
 * Values are planning estimates from commonly cited public summaries — counsel must verify
 * before relying on them. Missing facts → uncertainty, never a definite “you are safe.”
 *
 * Verification note: ruleset version sol-2026-03-research; human legal review still launch-blocked.
 */

export type DebtCategory =
  | "credit_card"
  | "medical"
  | "auto_deficiency"
  | "personal_loan"
  | "open_account"
  | "written_contract"
  | "judgment"
  | "unknown";

export type SolRule = {
  state: string;
  stateName: string;
  yearsByCategory: Partial<Record<DebtCategory, number>> & { default: number };
  reportingNotes: string;
  caveats: string[];
  sourceUrl: string;
  verifiedAsOf: string;
};

/** Compact educational table — not a substitute for state-specific counsel review. */
export const SOL_RULES: SolRule[] = [
  {
    state: "CA",
    stateName: "California",
    yearsByCategory: { default: 4, written_contract: 4, open_account: 4, judgment: 10 },
    reportingNotes:
      "FCRA generally limits most adverse item reporting to ~7 years from the date of first delinquency leading to collection (15 U.S.C. § 1681c) — separate from state litigation SOL.",
    caveats: ["Partial payments or written acknowledgments may restart SOL in some circumstances."],
    sourceUrl: "https://leginfo.legislature.ca.gov/",
    verifiedAsOf: "2026-03-01",
  },
  {
    state: "NY",
    stateName: "New York",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, judgment: 20 },
    reportingNotes: "Credit reporting expiration is federal FCRA § 1681c, not NY SOL.",
    caveats: ["Consumer Credit Fairness Act reforms may affect certain consumer credit actions — verify current NY law."],
    sourceUrl: "https://www.nysenate.gov/legislation/laws/CVP",
    verifiedAsOf: "2026-03-01",
  },
  {
    state: "TX",
    stateName: "Texas",
    yearsByCategory: { default: 4, written_contract: 4, open_account: 4, judgment: 10 },
    reportingNotes: "FCRA reporting periods are independent of Texas litigation SOL.",
    caveats: ["Choice-of-law clauses may point to another state’s period."],
    sourceUrl: "https://statutes.capitol.texas.gov/",
    verifiedAsOf: "2026-03-01",
  },
  {
    state: "FL",
    stateName: "Florida",
    yearsByCategory: { default: 5, written_contract: 5, open_account: 4, judgment: 20 },
    reportingNotes: "FCRA § 1681c governs most credit-report aging.",
    caveats: ["Written vs open account classifications matter; verify instrument type."],
    sourceUrl: "http://www.leg.state.fl.us/statutes/",
    verifiedAsOf: "2026-03-01",
  },
  {
    state: "IL",
    stateName: "Illinois",
    yearsByCategory: { default: 10, written_contract: 10, open_account: 5, judgment: 7 },
    reportingNotes: "Reporting expiration ≠ litigation SOL.",
    caveats: ["Open account vs written contract distinction is fact-specific."],
    sourceUrl: "https://www.ilga.gov/legislation/ilcs/ilcs.asp",
    verifiedAsOf: "2026-03-01",
  },
  {
    state: "PA",
    stateName: "Pennsylvania",
    yearsByCategory: { default: 4, written_contract: 4, open_account: 4, judgment: 4 },
    reportingNotes: "FCRA reporting rules still apply federally.",
    caveats: ["Judgment revival and execution rules need case-specific review."],
    sourceUrl: "https://www.legis.state.pa.us/",
    verifiedAsOf: "2026-03-01",
  },
  {
    state: "OH",
    stateName: "Ohio",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, judgment: 5 },
    reportingNotes: "Credit reporting aging follows FCRA, not Ohio SOL alone.",
    caveats: ["Confirm whether the claim is on an account or judgment."],
    sourceUrl: "https://codes.ohio.gov/",
    verifiedAsOf: "2026-03-01",
  },
  {
    state: "GA",
    stateName: "Georgia",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 4, judgment: 7 },
    reportingNotes: "FCRA § 1681c for bureau reporting periods.",
    caveats: ["Open-end vs written contract classification affects periods."],
    sourceUrl: "https://www.legis.ga.gov/",
    verifiedAsOf: "2026-03-01",
  },
  {
    state: "NC",
    stateName: "North Carolina",
    yearsByCategory: { default: 3, written_contract: 3, open_account: 3, judgment: 10 },
    reportingNotes: "Reporting expiration remains a federal FCRA question.",
    caveats: ["NC has additional consumer collection rules — verify before relying."],
    sourceUrl: "https://www.ncleg.gov/",
    verifiedAsOf: "2026-03-01",
  },
  {
    state: "NJ",
    stateName: "New Jersey",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, judgment: 20 },
    reportingNotes: "FCRA reporting periods are separate.",
    caveats: ["Installment vs open account facts can change analysis."],
    sourceUrl: "https://www.njleg.state.nj.us/",
    verifiedAsOf: "2026-03-01",
  },
];

export type SolCheckInput = {
  state: string;
  category: DebtCategory;
  /** ISO date of last payment / delinquency / charge-off — whichever user believes applies */
  referenceDate?: string;
  hasJudgment?: boolean;
  missingFacts?: string[];
};

export type SolCheckResult = {
  state: string;
  stateName: string;
  category: DebtCategory;
  litigationSolYears: number | null;
  litigationStatus: "likely_within" | "likely_outside" | "uncertain";
  reportingExpirationNote: string;
  enforceabilityNote: string;
  collectionRestrictionNote: string;
  judgmentNote: string;
  uncertainty: string[];
  missingInformation: string[];
  citations: { label: string; url: string }[];
  disclaimer: string;
  rulesetVersion: string;
};

function yearsBetween(from: Date, to: Date): number {
  return (to.getTime() - from.getTime()) / (365.25 * 24 * 3600 * 1000);
}

export function checkSol(input: SolCheckInput): SolCheckResult {
  const state = input.state.toUpperCase();
  const rule = SOL_RULES.find((r) => r.state === state);
  const disclaimer =
    "Educational estimate only — not legal advice. Litigation SOL, credit-reporting expiration, enforceability, collection restrictions, and judgments are different concepts. Outcomes are never guaranteed.";

  const missingInformation = [...(input.missingFacts ?? [])];
  if (!input.referenceDate) missingInformation.push("No reference date (last payment / delinquency / charge-off).");
  if (input.category === "unknown") missingInformation.push("Debt category unknown.");

  if (!rule) {
    return {
      state,
      stateName: state,
      category: input.category,
      litigationSolYears: null,
      litigationStatus: "uncertain",
      reportingExpirationNote:
        "Most adverse items fall under FCRA 15 U.S.C. § 1681c (~7 years from first delinquency leading to collection for many account types). Confirm item type.",
      enforceabilityNote: "Cannot assess enforceability without state rule + complete facts.",
      collectionRestrictionNote:
        "Collectors may still contact about time-barred debt in some jurisdictions, with limits on suing or threatening to sue — see FDCPA/Reg F.",
      judgmentNote: input.hasJudgment
        ? "Judgments often have separate limitation/revival rules."
        : "No judgment indicated.",
      uncertainty: ["State not in the bundled educational ruleset — expand KB or seek counsel."],
      missingInformation,
      citations: [
        { label: "FCRA § 1681c", url: "https://www.law.cornell.edu/uscode/text/15/1681c" },
        { label: "FDCPA overview", url: "https://www.law.cornell.edu/uscode/text/15/chapter-41/subchapter-V" },
      ],
      disclaimer,
      rulesetVersion: "sol-2026-03-research",
    };
  }

  const years =
    input.hasJudgment
      ? rule.yearsByCategory.judgment ?? rule.yearsByCategory.default
      : rule.yearsByCategory[input.category] ?? rule.yearsByCategory.default;

  let litigationStatus: SolCheckResult["litigationStatus"] = "uncertain";
  const uncertainty = [...rule.caveats];

  if (input.referenceDate) {
    const ref = new Date(input.referenceDate);
    if (Number.isNaN(ref.getTime())) {
      missingInformation.push("Reference date could not be parsed.");
      litigationStatus = "uncertain";
    } else {
      const elapsed = yearsBetween(ref, new Date());
      if (elapsed + 0.05 < years) litigationStatus = "likely_within";
      else if (elapsed - 0.05 > years) litigationStatus = "likely_outside";
      else {
        litigationStatus = "uncertain";
        uncertainty.push("Near the boundary — small date errors change the result.");
      }
    }
  } else {
    litigationStatus = "uncertain";
  }

  return {
    state: rule.state,
    stateName: rule.stateName,
    category: input.category,
    litigationSolYears: years,
    litigationStatus,
    reportingExpirationNote: rule.reportingNotes,
    enforceabilityNote:
      litigationStatus === "likely_outside"
        ? "Litigation may be time-barred, but that does not automatically mean the debt is uncollectible in every sense or that reporting must stop."
        : litigationStatus === "likely_within"
          ? "Claim may still be within the modeled litigation period — not a prediction a suit will be filed."
          : "Enforceability uncertain until dates, category, and acknowledgments are clearer.",
    collectionRestrictionNote:
      "Even for time-barred debt, collectors may have contact rights subject to FDCPA/Reg F limits (e.g., false threats of suit). State mini-FDCPA rules may add restrictions.",
    judgmentNote: input.hasJudgment
      ? `Modeled judgment-related period for ${rule.stateName}: ~${rule.yearsByCategory.judgment ?? "varies"} years — verify revival/execution statutes.`
      : "No judgment flagged. If a judgment exists, use judgment category analysis.",
    uncertainty,
    missingInformation,
    citations: [
      { label: `${rule.stateName} statutes portal`, url: rule.sourceUrl },
      { label: "FCRA § 1681c", url: "https://www.law.cornell.edu/uscode/text/15/1681c" },
      { label: "15 U.S.C. § 1692e", url: "https://www.law.cornell.edu/uscode/text/15/1692e" },
    ],
    disclaimer,
    rulesetVersion: "sol-2026-03-research",
  };
}

export function listSolStates(): { state: string; stateName: string }[] {
  return SOL_RULES.map((r) => ({ state: r.state, stateName: r.stateName }));
}
