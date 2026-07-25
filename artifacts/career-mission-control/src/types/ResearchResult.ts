/**
 * ResearchResult.ts
 *
 * Normalized intelligence for a single researched entity.
 * Produced by services/research/researchNormalizer.ts.
 */

import type { ResearchCitation } from "./ResearchCitation";

export type EntityType =
  | "Company"
  | "Person"
  | "Product"
  | "Technology"
  | "Industry"
  | "Market"
  | "Role";

/** Reflects source quality and consistency — not AI certainty. */
export type ResearchConfidence = "High" | "Medium" | "Low";

export interface ResearchResult {
  /** The entity that was researched (e.g. "Stripe") */
  entity: string;
  entityType: EntityType;
  /** Short human-readable title for the result card */
  title: string;
  /** 1–3 sentence summary extracted from top hits */
  summary: string;
  /** 3–5 specific findings, each ≤ 200 chars */
  keyFindings: string[];
  /** Top citations — capped at MAX_CITATIONS (5) */
  citations: ResearchCitation[];
  /** ISO timestamp of retrieval */
  retrievedAt: string;
  /** Based on source quality and entity-match ratio */
  confidence: ResearchConfidence;
  /** 0–100 relevance score */
  relevanceScore: number;
  /** Why this entity was researched for this opportunity */
  rationale: string;
}
