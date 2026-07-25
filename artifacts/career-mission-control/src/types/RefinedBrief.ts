/**
 * RefinedBrief.ts
 *
 * Output from /api/brief-refine.
 * Contains only the ExecutionPlan fields that the AI updated after live research.
 * Always additive — never replaces the original brief.
 */

import type { WeekPlan } from "./ExecutionPlan";

export interface RefinedBrief {
  /** Updated if research meaningfully changes the angle */
  opportunitySummary?: string;
  /** Updated if new evidence strengthens the case */
  whyItMatters?: string;
  /** Updated probability if research changes the calculus */
  probabilityOfSuccess?: number;
  /** Updated reasoning with specific evidence references */
  probabilityReasoning?: string;
  /** Full updated action plan with evidence-backed task descriptions */
  weeklyPlan?: WeekPlan[];
  /** Names of the fields that were actually changed (empty = no meaningful updates) */
  updatedFields: string[];
  /** ISO timestamp */
  refinedAt: string;
}
