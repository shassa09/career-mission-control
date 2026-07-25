/**
 * researchNormalizer.ts
 *
 * Pure (no AI, no I/O) function that converts raw You.com hits for a single
 * entity into a normalized ResearchResult.
 *
 * Confidence is based on source quality and how well the hits match the entity
 * — not on AI certainty.
 */

import type { YouHit } from "@/services/you/youComClient";
import type { ResearchResult, ResearchConfidence } from "@/types/ResearchResult";
import type { ResearchCitation } from "@/types/ResearchCitation";
import type { ResearchRequest } from "@/types/ResearchRequest";

const MAX_CITATIONS = 5;
const MAX_FINDINGS = 5;
const MAX_SUMMARY_CHARS = 400;
const MAX_FINDING_CHARS = 200;

// ─── Confidence scoring ───────────────────────────────────────────────────────

function computeConfidence(hits: YouHit[], entity: string): ResearchConfidence {
  if (hits.length === 0) return "Low";
  const lc = entity.toLowerCase();
  const direct = hits.filter(
    (h) =>
      h.title.toLowerCase().includes(lc) ||
      h.description.toLowerCase().includes(lc),
  );
  const ratio = direct.length / hits.length;
  if (hits.length >= 5 && ratio >= 0.6) return "High";
  if (hits.length >= 3 && ratio >= 0.3) return "Medium";
  return "Low";
}

function computeRelevanceScore(hits: YouHit[], entity: string): number {
  if (hits.length === 0) return 0;
  const lc = entity.toLowerCase();
  const direct = hits.filter(
    (h) =>
      h.title.toLowerCase().includes(lc) ||
      h.description.toLowerCase().includes(lc),
  );
  const base = Math.min(direct.length * 18, 72);
  const bonus =
    hits.length >= 6 ? 28 : hits.length >= 4 ? 18 : hits.length >= 2 ? 8 : 0;
  return Math.min(base + bonus, 100);
}

// ─── Content extraction ───────────────────────────────────────────────────────

function extractSummary(hits: YouHit[]): string {
  const snippets = hits
    .slice(0, 3)
    .flatMap((h) => h.snippets.slice(0, 2))
    .filter(Boolean);
  if (snippets.length > 0) {
    return snippets.join(" ").slice(0, MAX_SUMMARY_CHARS);
  }
  return (hits[0]?.description ?? "").slice(0, MAX_SUMMARY_CHARS);
}

function extractKeyFindings(hits: YouHit[]): string[] {
  return hits
    .slice(0, 6)
    .map((h) => (h.snippets[0] || h.description).slice(0, MAX_FINDING_CHARS))
    .filter(Boolean)
    .slice(0, MAX_FINDINGS);
}

function buildCitations(hits: YouHit[]): ResearchCitation[] {
  return hits.slice(0, MAX_CITATIONS).map((h) => ({
    title: h.title,
    url: h.url,
    snippet: (h.snippets[0] || h.description).slice(0, 300),
    publishedDate: h.publishedDate,
  }));
}

// ─── Main normalizer ──────────────────────────────────────────────────────────

/**
 * Converts raw You.com hits for a ResearchRequest into a normalized ResearchResult.
 */
export function normalizeResearchResult(
  request: ResearchRequest,
  hits: YouHit[],
): ResearchResult {
  return {
    entity: request.entity,
    entityType: request.entityType,
    title: `Intelligence: ${request.entity}`,
    summary: extractSummary(hits),
    keyFindings: extractKeyFindings(hits),
    citations: buildCitations(hits),
    retrievedAt: new Date().toISOString(),
    confidence: computeConfidence(hits, request.entity),
    relevanceScore: computeRelevanceScore(hits, request.entity),
    rationale: request.rationale,
  };
}
