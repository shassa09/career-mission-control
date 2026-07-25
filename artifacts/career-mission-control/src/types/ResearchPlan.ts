/**
 * ResearchPlan.ts
 *
 * Output from the AI research planner (/api/research-plan).
 * Describes exactly what will be researched and why,
 * including excluded entities for explainable-agent transparency.
 */

import type { ResearchRequest } from "./ResearchRequest";

export interface ExcludedEntity {
  entity: string;
  reason: string;
}

export interface ResearchPlan {
  /** Opportunity this plan is for */
  opportunityId: string;
  /** Overall strategy explanation (shown to user before results) */
  rationale: string;
  /** Research targets — maximum 3 per session */
  requests: ResearchRequest[];
  /**
   * Entities that were considered but excluded.
   * Shown in developer mode to demonstrate explainable agent behavior.
   */
  excludedEntities: ExcludedEntity[];
  /** ISO timestamp */
  generatedAt: string;
}
