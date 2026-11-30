/**
 * National creditor / debt-buyer / collection agency directory (synthetic + extensible).
 * Never fabricate entity data as verified. Unknown entities → research workflow.
 */

export type CreditorEntity = {
  id: string;
  legalName: string;
  dbaNames: string[];
  entityType: "original_creditor" | "debt_buyer" | "collection_agency" | "unknown";
  states: string[];
  mailingStreet?: string;
  mailingCity?: string;
  mailingState?: string;
  mailingZip?: string;
  phone?: string;
  website?: string;
  sourceUrls: string[];
  verificationStatus: "synthetic_directory" | "human_verified" | "unverified_research";
  notes?: string;
};

/** Synthetic directory entries for demos/tests — labeled synthetic_directory. */
export const SYNTHETIC_CREDITOR_DIRECTORY: CreditorEntity[] = [
  {
    id: "ent-acme-recovery",
    legalName: "Acme Recovery LLC",
    dbaNames: ["Acme Recovery"],
    entityType: "collection_agency",
    states: ["IL", "IN", "WI"],
    mailingStreet: "100 Collection Way",
    mailingCity: "Chicago",
    mailingState: "IL",
    mailingZip: "60601",
    sourceUrls: ["https://example.invalid/acme-recovery-synthetic"],
    verificationStatus: "synthetic_directory",
    notes: "Fictional entity for demos only.",
  },
  {
    id: "ent-northstar-buyer",
    legalName: "Northstar Portfolio Partners Inc.",
    dbaNames: ["Northstar Portfolio"],
    entityType: "debt_buyer",
    states: ["DE", "NY", "NJ"],
    mailingCity: "Wilmington",
    mailingState: "DE",
    mailingZip: "19801",
    sourceUrls: ["https://example.invalid/northstar-synthetic"],
    verificationStatus: "synthetic_directory",
    notes: "Fictional debt buyer for demos only.",
  },
  {
    id: "ent-evergreen-bank",
    legalName: "Evergreen National Bank (synthetic)",
    dbaNames: ["Evergreen Bank"],
    entityType: "original_creditor",
    states: ["US"],
    sourceUrls: ["https://example.invalid/evergreen-synthetic"],
    verificationStatus: "synthetic_directory",
    notes: "Fictional original creditor label for reconciliation tests.",
  },
];

export function searchCreditorDirectory(query: string): CreditorEntity[] {
  const q = query.toLowerCase().trim();
  if (!q) return SYNTHETIC_CREDITOR_DIRECTORY;
  return SYNTHETIC_CREDITOR_DIRECTORY.filter(
    (e) =>
      e.legalName.toLowerCase().includes(q) ||
      e.dbaNames.some((d) => d.toLowerCase().includes(q)) ||
      e.id.includes(q),
  );
}

export function getCreditor(id: string): CreditorEntity | undefined {
  return SYNTHETIC_CREDITOR_DIRECTORY.find((e) => e.id === id);
}

export type ReconciliationInput = {
  accountFullRef?: string | null;
  accountLast4?: string | null;
  originalCreditor?: string | null;
  currentOwner?: string | null;
  amountCents?: number | null;
  entityId?: string | null;
};

/**
 * Account reconciliation — never merge solely on last-4.
 * Returns a stable key only when stronger identifiers exist.
 */
export function buildReconciliationKey(input: ReconciliationInput): {
  key: string | null;
  canMerge: boolean;
  reason: string;
} {
  const full = input.accountFullRef?.trim();
  if (full && full.length >= 6) {
    const owner = (input.currentOwner || input.originalCreditor || input.entityId || "unknown")
      .toLowerCase()
      .replace(/\s+/g, "_");
    return {
      key: `${owner}::${full.toUpperCase()}`,
      canMerge: true,
      reason: "Full account reference present with owner/entity context.",
    };
  }
  if (input.accountLast4 && input.accountLast4.length === 4) {
    return {
      key: null,
      canMerge: false,
      reason: "Last-4 alone is insufficient for merge — collect full reference or additional evidence.",
    };
  }
  return {
    key: null,
    canMerge: false,
    reason: "Insufficient identifiers for reconciliation.",
  };
}

export type DebtIntake = ReconciliationInput & {
  onCreditReport: boolean;
  classification?: string;
};

export function classifyDebtEligibility(intake: DebtIntake): {
  classification: string;
  eligibilityNotes: string;
  needsResearch: boolean;
} {
  const classification =
    intake.classification ||
    (intake.onCreditReport ? "on_report_collection" : "off_report_collection");
  const entityKnown = Boolean(intake.entityId && getCreditor(intake.entityId));
  return {
    classification,
    eligibilityNotes: entityKnown
      ? "Entity matched synthetic/verified directory entry — confirm correspondence routing address before mail."
      : "Unknown entity — open research workflow; do not invent addresses or licensing claims.",
    needsResearch: !entityKnown,
  };
}

export type ResearchTicket = {
  entityName: string;
  status: "open";
  checklist: string[];
};

export function openEntityResearchWorkflow(entityName: string): ResearchTicket {
  return {
    entityName: entityName.trim() || "Unknown entity",
    status: "open",
    checklist: [
      "Locate official website or regulator registration (state collection license portals).",
      "Capture mailing address from primary source — never invent.",
      "Record source URLs and retrieval date.",
      "Submit as legal/ops update proposal for human verification before customer-facing use.",
    ],
  };
}
