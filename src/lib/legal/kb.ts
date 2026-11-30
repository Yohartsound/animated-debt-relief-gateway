/**
 * Authoritative consumer-protection knowledge base entries.
 * Citations must map to real statutes/regulations. Do not invent provisions.
 * Sources: official U.S. Code / CFPB regulation text (verify before launch counsel review).
 */

export type LegalCitation = {
  id: string;
  shortTitle: string;
  citation: string;
  summary: string;
  officialUrl: string;
  topics: string[];
};

export const LEGAL_KB: LegalCitation[] = [
  {
    id: "fdcpa-809-validation",
    shortTitle: "FDCPA debt validation",
    citation: "15 U.S.C. § 1692g",
    summary:
      "Within five days of initial communication, a debt collector generally must send a written validation notice, and if the consumer disputes in writing within 30 days, the collector must cease collection of the disputed debt until obtaining verification and mailing it to the consumer.",
    officialUrl: "https://www.law.cornell.edu/uscode/text/15/1692g",
    topics: ["validation", "collector", "dispute"],
  },
  {
    id: "fdcpa-807-false",
    shortTitle: "FDCPA false or misleading representations",
    citation: "15 U.S.C. § 1692e",
    summary:
      "Debt collectors may not use any false, deceptive, or misleading representation in connection with the collection of any debt.",
    officialUrl: "https://www.law.cornell.edu/uscode/text/15/1692e",
    topics: ["collector", "misrepresentation"],
  },
  {
    id: "fdcpa-805-communication",
    shortTitle: "FDCPA communication in connection with debt collection",
    citation: "15 U.S.C. § 1692c",
    summary:
      "Limits when and with whom a debt collector may communicate about a debt, including cease-communication requests.",
    officialUrl: "https://www.law.cornell.edu/uscode/text/15/1692c",
    topics: ["collector", "communication"],
  },
  {
    id: "fcra-611-dispute",
    shortTitle: "FCRA dispute of information",
    citation: "15 U.S.C. § 1681i",
    summary:
      "If a consumer disputes the completeness or accuracy of an item, the CRA generally must conduct a reasonable reinvestigation and delete or modify information that cannot be verified.",
    officialUrl: "https://www.law.cornell.edu/uscode/text/15/1681i",
    topics: ["cra", "dispute", "credit_report"],
  },
  {
    id: "fcra-623-furnisher",
    shortTitle: "FCRA duties of furnishers",
    citation: "15 U.S.C. § 1681s-2",
    summary:
      "Furnishers must provide accurate information and investigate disputes referred by CRAs; direct disputes with furnishers have additional procedures under implementing rules.",
    officialUrl: "https://www.law.cornell.edu/uscode/text/15/1681s-2",
    topics: ["furnisher", "dispute", "accuracy"],
  },
  {
    id: "reg-f-1006-34",
    shortTitle: "Regulation F validation information",
    citation: "12 C.F.R. § 1006.34",
    summary:
      "CFPB Regulation F specifies validation information a debt collector must provide in the validation notice, including itemization-date related fields.",
    officialUrl: "https://www.ecfr.gov/current/title-12/chapter-X/part-1006/subpart-B/section-1006.34",
    topics: ["validation", "collector", "reg_f"],
  },
  {
    id: "reg-f-1006-14",
    shortTitle: "Regulation F harassing conduct",
    citation: "12 C.F.R. § 1006.14",
    summary:
      "Prohibits a debt collector from engaging in conduct to harass, oppress, or abuse any person in connection with debt collection.",
    officialUrl: "https://www.ecfr.gov/current/title-12/chapter-X/part-1006/subpart-B/section-1006.14",
    topics: ["collector", "harassment", "reg_f"],
  },
  {
    id: "croa-disclaimer",
    shortTitle: "Credit Repair Organizations Act (context)",
    citation: "15 U.S.C. § 1679 et seq.",
    summary:
      "CROA regulates credit repair organizations. AGA Dispute Desk is software tooling—not a credit repair organization guarantee service. Counsel should confirm licensing posture before marketing as credit repair.",
    officialUrl: "https://www.law.cornell.edu/uscode/text/15/chapter-41/subchapter-II-A",
    topics: ["compliance", "credit_repair"],
  },
  {
    id: "fcra-1681c-reporting",
    shortTitle: "FCRA obsolete information / reporting periods",
    citation: "15 U.S.C. § 1681c",
    summary:
      "Limits how long CRAs may report certain adverse items (commonly ~7 years from the start of the delinquency for many accounts). This is distinct from state statutes of limitations for filing suit.",
    officialUrl: "https://www.law.cornell.edu/uscode/text/15/1681c",
    topics: ["cra", "reporting", "credit_report"],
  },
  {
    id: "reg-v-overview",
    shortTitle: "Regulation V (FCRA implementing rules)",
    citation: "12 C.F.R. Part 1022",
    summary:
      "CFPB Regulation V implements portions of the FCRA, including duties related to consumer reports and furnishers. Use official eCFR text for specific sections.",
    officialUrl: "https://www.ecfr.gov/current/title-12/chapter-X/part-1022",
    topics: ["cra", "furnisher", "reg_v"],
  },
  {
    id: "tsr-overview",
    shortTitle: "Telemarketing Sales Rule (context)",
    citation: "16 C.F.R. Part 310",
    summary:
      "FTC Telemarketing Sales Rule can apply to certain telemarketing practices. Relevant when debt-related outreach involves telemarketing covered by the TSR—confirm applicability.",
    officialUrl: "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-310",
    topics: ["compliance", "telemarketing"],
  },
  {
    id: "privacy-glba-context",
    shortTitle: "Privacy / GLBA context for financial data",
    citation: "15 U.S.C. § 6801 et seq. (context)",
    summary:
      "Financial privacy frameworks (including GLBA for financial institutions) inform how consumer financial information should be safeguarded. AGA Dispute Desk should minimize PII in analytics/ads and encrypt documents at rest.",
    officialUrl: "https://www.law.cornell.edu/uscode/text/15/6801",
    topics: ["privacy", "compliance"],
  },
];

/** KB metadata for admin review cadence */
export const LEGAL_KB_META = {
  version: "kb-2026-03-01",
  lastHumanReview: null as string | null,
  nextScheduledReview: "2026-06-01",
  note: "Automated refresh proposals must pass human review before changing customer-facing citations.",
};


export function getCitation(id: string): LegalCitation | undefined {
  return LEGAL_KB.find((c) => c.id === id);
}

export function citationsForTopics(topics: string[]): LegalCitation[] {
  const set = new Set(topics);
  return LEGAL_KB.filter((c) => c.topics.some((t) => set.has(t)));
}

export function formatCitationBlock(ids: string[]): string {
  return ids
    .map((id) => getCitation(id))
    .filter(Boolean)
    .map(
      (c) =>
        `• ${c!.shortTitle} — ${c!.citation}. ${c!.summary} Source: ${c!.officialUrl}`,
    )
    .join("\n");
}
