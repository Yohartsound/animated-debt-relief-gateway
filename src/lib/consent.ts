export const CONSENT_VERSION = "2026-03-01";

export const CONSENT_DISCLOSURES = [
  {
    id: "not_attorney",
    title: "Not a law firm",
    body: "AGA Dispute Desk provides software tools to help you organize disputes. We are not a law firm and do not provide legal advice.",
  },
  {
    id: "no_guarantee",
    title: "No outcome guarantees",
    body: "Results vary. We do not guarantee debt removal, account deletion, or credit score improvement.",
  },
  {
    id: "accuracy",
    title: "Your information must be accurate",
    body: "You agree to upload truthful documents and review letters before approving delivery.",
  },
  {
    id: "communications",
    title: "Transactional communications",
    body: "We may email you about case status, reminders, security, and required notices.",
  },
  {
    id: "records",
    title: "Record retention",
    body: "We retain dispute records and signed consent for compliance and your account history. You can request export or deletion from Settings.",
  },
] as const;
