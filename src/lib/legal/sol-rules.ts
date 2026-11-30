/**
 * Educational state SOL planning table — ALL 50 states + DC.
 * Values are commonly cited public summaries; counsel must verify.
 * Do not claim incomplete coverage as complete (coverageStatus = educational_unverified).
 * Litigation SOL ≠ credit-reporting expiration (FCRA § 1681c).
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
  coverageStatus: "educational_unverified";
};

const FCRA_NOTE =
  "FCRA 15 U.S.C. § 1681c generally limits most adverse item reporting (~7 years from first delinquency for many accounts) — separate from state litigation SOL.";

export const SOL_RULES: SolRule[] = [
  {
    state: "AL",
    stateName: "Alabama",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 3, credit_card: 3, medical: 3, personal_loan: 6, auto_deficiency: 6, judgment: 20 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://alison.legislature.state.al.us/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "AK",
    stateName: "Alaska",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.akleg.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "AZ",
    stateName: "Arizona",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 3, credit_card: 3, medical: 3, personal_loan: 6, auto_deficiency: 6, judgment: 5 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.azleg.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "AR",
    stateName: "Arkansas",
    yearsByCategory: { default: 5, written_contract: 5, open_account: 3, credit_card: 3, medical: 3, personal_loan: 5, auto_deficiency: 5, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.arkleg.state.ar.us/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "CA",
    stateName: "California",
    yearsByCategory: { default: 4, written_contract: 4, open_account: 4, credit_card: 4, medical: 4, personal_loan: 4, auto_deficiency: 4, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://leginfo.legislature.ca.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "CO",
    stateName: "Colorado",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 6 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://leg.colorado.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "CT",
    stateName: "Connecticut",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 20 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.cga.ct.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "DC",
    stateName: "District of Columbia",
    yearsByCategory: { default: 3, written_contract: 3, open_account: 3, credit_card: 3, medical: 3, personal_loan: 3, auto_deficiency: 3, judgment: 12 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://code.dccouncil.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "DE",
    stateName: "Delaware",
    yearsByCategory: { default: 3, written_contract: 3, open_account: 3, credit_card: 3, medical: 3, personal_loan: 3, auto_deficiency: 3, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://legis.delaware.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "FL",
    stateName: "Florida",
    yearsByCategory: { default: 5, written_contract: 5, open_account: 4, credit_card: 4, medical: 4, personal_loan: 5, auto_deficiency: 5, judgment: 20 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "http://www.leg.state.fl.us/statutes/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "GA",
    stateName: "Georgia",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 4, credit_card: 4, medical: 4, personal_loan: 6, auto_deficiency: 6, judgment: 7 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.legis.ga.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "HI",
    stateName: "Hawaii",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.capitol.hawaii.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "ID",
    stateName: "Idaho",
    yearsByCategory: { default: 5, written_contract: 5, open_account: 4, credit_card: 4, medical: 4, personal_loan: 5, auto_deficiency: 5, judgment: 5 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://legislature.idaho.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "IL",
    stateName: "Illinois",
    yearsByCategory: { default: 10, written_contract: 10, open_account: 5, credit_card: 5, medical: 5, personal_loan: 10, auto_deficiency: 10, judgment: 7 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.ilga.gov/legislation/ilcs/ilcs.asp",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "IN",
    stateName: "Indiana",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://iga.in.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "IA",
    stateName: "Iowa",
    yearsByCategory: { default: 10, written_contract: 10, open_account: 5, credit_card: 5, medical: 5, personal_loan: 10, auto_deficiency: 10, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.legis.iowa.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "KS",
    stateName: "Kansas",
    yearsByCategory: { default: 5, written_contract: 5, open_account: 3, credit_card: 3, medical: 3, personal_loan: 5, auto_deficiency: 5, judgment: 5 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "http://www.kslegislature.org/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "KY",
    stateName: "Kentucky",
    yearsByCategory: { default: 10, written_contract: 15, open_account: 5, credit_card: 5, medical: 5, personal_loan: 15, auto_deficiency: 15, judgment: 15 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://legislature.ky.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "LA",
    stateName: "Louisiana",
    yearsByCategory: { default: 10, written_contract: 10, open_account: 3, credit_card: 3, medical: 3, personal_loan: 10, auto_deficiency: 10, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://legis.la.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "ME",
    stateName: "Maine",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 20 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://legislature.maine.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "MD",
    stateName: "Maryland",
    yearsByCategory: { default: 3, written_contract: 3, open_account: 3, credit_card: 3, medical: 3, personal_loan: 3, auto_deficiency: 3, judgment: 12 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://mgaleg.maryland.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "MA",
    stateName: "Massachusetts",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 20 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://malegislature.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "MI",
    stateName: "Michigan",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.legislature.mi.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "MN",
    stateName: "Minnesota",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.revisor.mn.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "MS",
    stateName: "Mississippi",
    yearsByCategory: { default: 3, written_contract: 3, open_account: 3, credit_card: 3, medical: 3, personal_loan: 3, auto_deficiency: 3, judgment: 7 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.legislature.ms.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "MO",
    stateName: "Missouri",
    yearsByCategory: { default: 10, written_contract: 10, open_account: 5, credit_card: 5, medical: 5, personal_loan: 10, auto_deficiency: 10, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.mo.gov/government/legislative-branch/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "MT",
    stateName: "Montana",
    yearsByCategory: { default: 8, written_contract: 8, open_account: 5, credit_card: 5, medical: 5, personal_loan: 8, auto_deficiency: 8, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://leg.mt.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "NE",
    stateName: "Nebraska",
    yearsByCategory: { default: 5, written_contract: 5, open_account: 4, credit_card: 4, medical: 4, personal_loan: 5, auto_deficiency: 5, judgment: 5 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://nebraskalegislature.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "NV",
    stateName: "Nevada",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 4, credit_card: 4, medical: 4, personal_loan: 6, auto_deficiency: 6, judgment: 6 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.leg.state.nv.us/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "NH",
    stateName: "New Hampshire",
    yearsByCategory: { default: 3, written_contract: 3, open_account: 3, credit_card: 3, medical: 3, personal_loan: 3, auto_deficiency: 3, judgment: 20 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.gencourt.state.nh.us/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "NJ",
    stateName: "New Jersey",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 20 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.njleg.state.nj.us/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "NM",
    stateName: "New Mexico",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 4, credit_card: 4, medical: 4, personal_loan: 6, auto_deficiency: 6, judgment: 14 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.nmlegis.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "NY",
    stateName: "New York",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 20 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes.", "Consumer Credit Fairness Act reforms may affect certain consumer credit actions \u2014 verify current NY law."],
    sourceUrl: "https://www.nysenate.gov/legislation/laws/CVP",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "NC",
    stateName: "North Carolina",
    yearsByCategory: { default: 3, written_contract: 3, open_account: 3, credit_card: 3, medical: 3, personal_loan: 3, auto_deficiency: 3, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes.", "NC has additional consumer collection rules \u2014 verify before relying."],
    sourceUrl: "https://www.ncleg.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "ND",
    stateName: "North Dakota",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.ndlegis.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "OH",
    stateName: "Ohio",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 5 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://codes.ohio.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "OK",
    stateName: "Oklahoma",
    yearsByCategory: { default: 5, written_contract: 5, open_account: 3, credit_card: 3, medical: 3, personal_loan: 5, auto_deficiency: 5, judgment: 5 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "http://www.oklegislature.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "OR",
    stateName: "Oregon",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.oregonlegislature.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "PA",
    stateName: "Pennsylvania",
    yearsByCategory: { default: 4, written_contract: 4, open_account: 4, credit_card: 4, medical: 4, personal_loan: 4, auto_deficiency: 4, judgment: 4 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.legis.state.pa.us/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "RI",
    stateName: "Rhode Island",
    yearsByCategory: { default: 10, written_contract: 10, open_account: 10, credit_card: 10, medical: 10, personal_loan: 10, auto_deficiency: 10, judgment: 20 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.rilegislature.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "SC",
    stateName: "South Carolina",
    yearsByCategory: { default: 3, written_contract: 3, open_account: 3, credit_card: 3, medical: 3, personal_loan: 3, auto_deficiency: 3, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.scstatehouse.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "SD",
    stateName: "South Dakota",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://sdlegislature.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "TN",
    stateName: "Tennessee",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.capitol.tn.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "TX",
    stateName: "Texas",
    yearsByCategory: { default: 4, written_contract: 4, open_account: 4, credit_card: 4, medical: 4, personal_loan: 4, auto_deficiency: 4, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://statutes.capitol.texas.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "UT",
    stateName: "Utah",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 4, credit_card: 4, medical: 4, personal_loan: 6, auto_deficiency: 6, judgment: 8 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://le.utah.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "VT",
    stateName: "Vermont",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 8 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://legislature.vermont.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "VA",
    stateName: "Virginia",
    yearsByCategory: { default: 5, written_contract: 5, open_account: 3, credit_card: 3, medical: 3, personal_loan: 5, auto_deficiency: 5, judgment: 20 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://law.lis.virginia.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "WA",
    stateName: "Washington",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 3, credit_card: 3, medical: 3, personal_loan: 6, auto_deficiency: 6, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://app.leg.wa.gov/rcw/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "WV",
    stateName: "West Virginia",
    yearsByCategory: { default: 10, written_contract: 10, open_account: 5, credit_card: 5, medical: 5, personal_loan: 10, auto_deficiency: 10, judgment: 10 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.wvlegislature.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "WI",
    stateName: "Wisconsin",
    yearsByCategory: { default: 6, written_contract: 6, open_account: 6, credit_card: 6, medical: 6, personal_loan: 6, auto_deficiency: 6, judgment: 20 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://docs.legis.wisconsin.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
  {
    state: "WY",
    stateName: "Wyoming",
    yearsByCategory: { default: 10, written_contract: 10, open_account: 8, credit_card: 8, medical: 8, personal_loan: 10, auto_deficiency: 10, judgment: 5 },
    reportingNotes: FCRA_NOTE,
    caveats: ["Educational estimate \u2014 incomplete facts \u2192 escalate; counsel must verify current statutes."],
    sourceUrl: "https://www.wyoleg.gov/",
    verifiedAsOf: "2026-03-01",
    coverageStatus: "educational_unverified",
  },
];

export type SolCheckInput = {
  state: string;
  category: DebtCategory;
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
  coverageStatus: "educational_unverified";
  coveredStateCount: number;
};

function yearsBetween(from: Date, to: Date): number {
  return (to.getTime() - from.getTime()) / (365.25 * 24 * 3600 * 1000);
}

export function checkSol(input: SolCheckInput): SolCheckResult {
  const state = input.state.toUpperCase();
  const rule = SOL_RULES.find((r) => r.state === state);
  const disclaimer =
    "Educational estimate only — not legal advice. Litigation SOL, credit-reporting expiration, enforceability, collection restrictions, and judgments are different concepts. Outcomes are never guaranteed. Ruleset is educational_unverified until counsel review.";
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
      reportingExpirationNote: FCRA_NOTE,
      enforceabilityNote: "Cannot assess enforceability without complete facts.",
      collectionRestrictionNote:
        "Collectors may still contact about time-barred debt in some jurisdictions, with limits on suing or threatening to sue — see FDCPA/Reg F.",
      judgmentNote: input.hasJudgment
        ? "Judgments often have separate limitation/revival rules."
        : "No judgment indicated.",
      uncertainty: ["State not in ruleset — escalate for human legal research."],
      missingInformation,
      citations: [
        { label: "FCRA § 1681c", url: "https://www.law.cornell.edu/uscode/text/15/1681c" },
        { label: "FDCPA overview", url: "https://www.law.cornell.edu/uscode/text/15/chapter-41/subchapter-V" },
      ],
      disclaimer,
      rulesetVersion: "sol-2026-03-v3-50states",
      coverageStatus: "educational_unverified",
      coveredStateCount: SOL_RULES.length,
    };
  }

  const years = input.hasJudgment
    ? rule.yearsByCategory.judgment ?? rule.yearsByCategory.default
    : rule.yearsByCategory[input.category] ?? rule.yearsByCategory.default;

  let litigationStatus: SolCheckResult["litigationStatus"] = "uncertain";
  const uncertainty = [...rule.caveats];

  if (input.referenceDate) {
    const ref = new Date(input.referenceDate);
    if (Number.isNaN(ref.getTime())) {
      missingInformation.push("Reference date could not be parsed.");
    } else {
      const elapsed = yearsBetween(ref, new Date());
      if (elapsed + 0.05 < years) litigationStatus = "likely_within";
      else if (elapsed - 0.05 > years) litigationStatus = "likely_outside";
      else {
        litigationStatus = "uncertain";
        uncertainty.push("Near the boundary — small date errors change the result.");
      }
    }
  }

  if (missingInformation.length) {
    uncertainty.push("Missing information — ask user for facts or escalate; do not treat as definitive.");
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
    rulesetVersion: "sol-2026-03-v3-50states",
    coverageStatus: "educational_unverified",
    coveredStateCount: SOL_RULES.length,
  };
}

export function listSolStates(): { state: string; stateName: string; coverageStatus: string }[] {
  return SOL_RULES.map((r) => ({
    state: r.state,
    stateName: r.stateName,
    coverageStatus: r.coverageStatus,
  }));
}
