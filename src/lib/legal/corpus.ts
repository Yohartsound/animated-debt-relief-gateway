/**
 * AGA Legal Intelligence — versioned provision corpus.
 * Summaries are educational; verification_status reflects human review gate.
 * Do not fabricate provisions. Sources: U.S. Code, eCFR, CFPB, FTC.
 */

export type LegalProvision = {
  id: string;
  citation: string;
  shortTitle: string;
  jurisdiction: string;
  sourceUrl: string;
  summary: string;
  applicability: string;
  exceptions: string;
  effectiveDate: string | null;
  retrievalDate: string;
  verificationStatus: "unverified" | "human_reviewed" | "stale";
  corpusVersion: string;
  topics: string[];
};

export const CORPUS_VERSION = "aga-legal-2026-03-v3";
const RETRIEVED = "2026-03-01";

export const LEGAL_CORPUS: LegalProvision[] = [
  {
    id: "fdcpa-1692",
    citation: "15 U.S.C. § 1692",
    shortTitle: "FDCPA congressional findings / purpose",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1692",
    summary: "States congressional findings and purpose of the Fair Debt Collection Practices Act.",
    applicability: "Third-party debt collectors as defined in the Act.",
    exceptions: "Original creditors collecting their own debts generally outside FDCPA (with nuances).",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["fdcpa", "collector"],
  },
  {
    id: "fdcpa-1692a",
    citation: "15 U.S.C. § 1692a",
    shortTitle: "FDCPA definitions",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1692a",
    summary: "Defines consumer, debt, debt collector, and related terms used throughout the FDCPA.",
    applicability: "Interpretation of who is a debt collector and what is a debt.",
    exceptions: "Statutory exclusions from “debt collector.”",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["fdcpa", "definitions"],
  },
  {
    id: "fdcpa-809-validation",
    citation: "15 U.S.C. § 1692g",
    shortTitle: "FDCPA debt validation",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1692g",
    summary:
      "Within five days of initial communication, a debt collector generally must send a written validation notice; timely written dispute generally requires verification before continuing collection of the disputed debt.",
    applicability: "Debt collectors’ initial communications with consumers.",
    exceptions: "Timing and content nuances; Reg F elaborates validation information.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["validation", "collector", "dispute"],
  },
  {
    id: "fdcpa-807-false",
    citation: "15 U.S.C. § 1692e",
    shortTitle: "FDCPA false or misleading representations",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1692e",
    summary: "Prohibits false, deceptive, or misleading representations in connection with debt collection.",
    applicability: "Communications and conduct by debt collectors.",
    exceptions: "Fact-specific; not every discrepancy is a violation.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["collector", "misrepresentation"],
  },
  {
    id: "fdcpa-805-communication",
    citation: "15 U.S.C. § 1692c",
    shortTitle: "FDCPA communication rules",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1692c",
    summary: "Limits when and with whom a debt collector may communicate about a debt.",
    applicability: "Collector communications with consumers and third parties.",
    exceptions: "Prior consent and other statutory exceptions.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["collector", "communication"],
  },
  {
    id: "fdcpa-1692d",
    citation: "15 U.S.C. § 1692d",
    shortTitle: "FDCPA harassment or abuse",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1692d",
    summary: "Prohibits harassment, oppression, or abuse in connection with debt collection.",
    applicability: "Debt collector conduct toward any person.",
    exceptions: "See also Reg F § 1006.14.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["collector", "harassment"],
  },
  {
    id: "fdcpa-1692f",
    citation: "15 U.S.C. § 1692f",
    shortTitle: "FDCPA unfair practices",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1692f",
    summary: "Prohibits unfair or unconscionable means to collect or attempt to collect a debt.",
    applicability: "Debt collector collection methods.",
    exceptions: "Fact-specific analysis required.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["collector", "unfair"],
  },
  {
    id: "fdcpa-1692k",
    citation: "15 U.S.C. § 1692k",
    shortTitle: "FDCPA civil liability",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1692k",
    summary: "Provides civil liability for certain FDCPA violations, including statutory damages framework.",
    applicability: "Private rights of action under FDCPA.",
    exceptions: "Bona fide error and other defenses may apply.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["fdcpa", "remedies"],
  },
  {
    id: "fcra-1681",
    citation: "15 U.S.C. § 1681",
    shortTitle: "FCRA congressional findings / purpose",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1681",
    summary: "Congressional findings and purpose for the Fair Credit Reporting Act.",
    applicability: "Consumer reporting ecosystem.",
    exceptions: "See specific FCRA sections for duties.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["fcra", "cra"],
  },
  {
    id: "fcra-1681c-reporting",
    citation: "15 U.S.C. § 1681c",
    shortTitle: "FCRA obsolete information",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1681c",
    summary:
      "Limits how long CRAs may report certain adverse items (commonly ~7 years for many accounts). Distinct from state litigation SOL.",
    applicability: "Consumer reporting agencies’ reporting of adverse items.",
    exceptions: "Bankruptcies and other categories have distinct periods; confirm item type.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["cra", "reporting", "credit_report"],
  },
  {
    id: "fcra-1681e",
    citation: "15 U.S.C. § 1681e",
    shortTitle: "FCRA compliance procedures",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1681e",
    summary: "Requires CRAs to maintain reasonable procedures to assure maximum possible accuracy.",
    applicability: "CRA compliance programs.",
    exceptions: "Reasonableness is fact-specific.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["cra", "accuracy"],
  },
  {
    id: "fcra-611-dispute",
    citation: "15 U.S.C. § 1681i",
    shortTitle: "FCRA reinvestigation of disputed information",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1681i",
    summary:
      "If a consumer disputes completeness or accuracy, the CRA generally must conduct a reasonable reinvestigation and delete or modify unverifiable information.",
    applicability: "Disputes filed with CRAs.",
    exceptions: "Frivolous/irrelevant dispute procedures; timing rules apply.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["cra", "dispute", "credit_report"],
  },
  {
    id: "fcra-623-furnisher",
    citation: "15 U.S.C. § 1681s-2",
    shortTitle: "FCRA duties of furnishers",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1681s-2",
    summary: "Furnisher accuracy and investigation duties, including CRA-referred and certain direct disputes.",
    applicability: "Entities that furnish information to CRAs.",
    exceptions: "Private right of action limitations on some subsections — counsel should confirm.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["furnisher", "dispute", "accuracy"],
  },
  {
    id: "reg-f-1006-14",
    citation: "12 C.F.R. § 1006.14",
    shortTitle: "Reg F harassing conduct",
    jurisdiction: "US",
    sourceUrl: "https://www.ecfr.gov/current/title-12/chapter-X/part-1006/subpart-B/section-1006.14",
    summary: "Prohibits harassing, oppressive, or abusive debt collection conduct under Regulation F.",
    applicability: "Debt collectors subject to Reg F.",
    exceptions: "See official interpretations.",
    effectiveDate: "2021-11-30",
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["collector", "harassment", "reg_f"],
  },
  {
    id: "reg-f-1006-34",
    citation: "12 C.F.R. § 1006.34",
    shortTitle: "Reg F validation information",
    jurisdiction: "US",
    sourceUrl: "https://www.ecfr.gov/current/title-12/chapter-X/part-1006/subpart-B/section-1006.34",
    summary: "Specifies validation information debt collectors must provide, including itemization-related fields.",
    applicability: "Validation notices under Reg F.",
    exceptions: "Model form and alternative compliance paths exist.",
    effectiveDate: "2021-11-30",
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["validation", "collector", "reg_f"],
  },
  {
    id: "reg-v-overview",
    citation: "12 C.F.R. Part 1022",
    shortTitle: "Regulation V (FCRA implementing rules)",
    jurisdiction: "US",
    sourceUrl: "https://www.ecfr.gov/current/title-12/chapter-X/part-1022",
    summary: "CFPB Regulation V implements portions of the FCRA including furnisher and CRA duties.",
    applicability: "CRAs, furnishers, and related entities under Reg V.",
    exceptions: "Section-specific applicability.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["cra", "furnisher", "reg_v"],
  },
  {
    id: "croa-disclaimer",
    citation: "15 U.S.C. § 1679 et seq.",
    shortTitle: "Credit Repair Organizations Act (context)",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/chapter-41/subchapter-II-A",
    summary:
      "CROA regulates credit repair organizations. AGA Dispute Desk is software tooling—not a guarantee service. Counsel must confirm licensing posture.",
    applicability: "Entities acting as credit repair organizations.",
    exceptions: "Nonprofit and other statutory carve-outs — confirm.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["compliance", "credit_repair"],
  },
  {
    id: "fcba-overview",
    citation: "15 U.S.C. § 1666 et seq.",
    shortTitle: "Fair Credit Billing Act (context)",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1666",
    summary: "Provides billing error rights for certain open-end credit accounts.",
    applicability: "Open-end consumer credit billing errors.",
    exceptions: "Not a general debt-collection statute; limited account types.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["billing", "tila", "open_end"],
  },
  {
    id: "tila-overview",
    citation: "15 U.S.C. § 1601 et seq.",
    shortTitle: "Truth in Lending Act (context)",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/1601",
    summary: "Requires disclosures for consumer credit; informs related billing and finance-charge issues.",
    applicability: "Creditors extending consumer credit subject to TILA.",
    exceptions: "Complex exemptions — do not overclaim coverage.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["tila", "disclosures"],
  },
  {
    id: "tsr-overview",
    citation: "16 C.F.R. Part 310",
    shortTitle: "Telemarketing Sales Rule (context)",
    jurisdiction: "US",
    sourceUrl: "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-310",
    summary: "FTC TSR can apply to certain telemarketing practices, including some debt-related outreach.",
    applicability: "Covered telemarketing activities.",
    exceptions: "Confirm whether a communication is telemarketing under the TSR.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["compliance", "telemarketing"],
  },
  {
    id: "privacy-glba-context",
    citation: "15 U.S.C. § 6801 et seq.",
    shortTitle: "Privacy / GLBA context",
    jurisdiction: "US",
    sourceUrl: "https://www.law.cornell.edu/uscode/text/15/6801",
    summary: "Financial privacy frameworks inform safeguarding of consumer financial information.",
    applicability: "Financial institutions and related contexts; informs product privacy design.",
    exceptions: "AGA Dispute Desk is not claiming GLBA status for all operators.",
    effectiveDate: null,
    retrievalDate: RETRIEVED,
    verificationStatus: "unverified",
    corpusVersion: CORPUS_VERSION,
    topics: ["privacy", "compliance"],
  },
];

export function getProvision(id: string): LegalProvision | undefined {
  return LEGAL_CORPUS.find((p) => p.id === id);
}

export function searchCorpus(query: string): LegalProvision[] {
  const q = query.toLowerCase().trim();
  if (!q) return LEGAL_CORPUS.slice(0, 20);
  return LEGAL_CORPUS.filter(
    (p) =>
      p.id.includes(q) ||
      p.citation.toLowerCase().includes(q) ||
      p.shortTitle.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.topics.some((t) => t.includes(q)),
  );
}

export function knownProvisionIds(): Set<string> {
  return new Set(LEGAL_CORPUS.map((p) => p.id));
}

/** RAG-style context block for AI — only known corpus text. */
export function corpusContextForTopics(topics: string[], limit = 8): string {
  const set = new Set(topics);
  const hits = LEGAL_CORPUS.filter((p) => p.topics.some((t) => set.has(t))).slice(0, limit);
  return hits
    .map(
      (p) =>
        `[${p.id}] ${p.citation} — ${p.shortTitle}. ${p.summary} Source: ${p.sourceUrl} (retrieved ${p.retrievalDate}; status ${p.verificationStatus})`,
    )
    .join("\n");
}
