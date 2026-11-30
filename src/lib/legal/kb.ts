/**
 * Backward-compatible legal KB surface backed by the V3 corpus.
 */
import {
  CORPUS_VERSION,
  LEGAL_CORPUS,
  getProvision,
  searchCorpus,
  type LegalProvision,
} from "./corpus";

export type LegalCitation = {
  id: string;
  shortTitle: string;
  citation: string;
  summary: string;
  officialUrl: string;
  topics: string[];
};

export const LEGAL_KB: LegalCitation[] = LEGAL_CORPUS.map((p) => ({
  id: p.id,
  shortTitle: p.shortTitle,
  citation: p.citation,
  summary: p.summary,
  officialUrl: p.sourceUrl,
  topics: p.topics,
}));

export const LEGAL_KB_META = {
  version: CORPUS_VERSION,
  lastHumanReview: null as string | null,
  nextScheduledReview: "2026-06-01",
  note: "Automated refresh proposals must pass human review before changing customer-facing citations.",
};

export function getCitation(id: string): LegalCitation | undefined {
  const p = getProvision(id);
  if (!p) return undefined;
  return {
    id: p.id,
    shortTitle: p.shortTitle,
    citation: p.citation,
    summary: p.summary,
    officialUrl: p.sourceUrl,
    topics: p.topics,
  };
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

export { searchCorpus, getProvision };
export type { LegalProvision };
