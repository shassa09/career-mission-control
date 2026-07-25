/**
 * Opportunity.ts
 *
 * Core domain type for the Opportunity Engine.
 * Every possible career move — outreach, application, project, skill, etc. —
 * becomes a first-class Opportunity with a composite score and full explanation.
 */

export type OpportunityType =
  | "Relationship"
  | "Company"
  | "Project"
  | "Skill"
  | "Job"
  | "Networking"
  | "Personal Brand"
  | "Learning"
  | "Interview"
  | "Other";

export type OpportunityStatus = "open" | "in-progress" | "completed" | "dismissed";

export type TimeHorizon = "This Week" | "This Month" | "This Quarter" | "Long-term";

/**
 * Six scoring dimensions (each 0–100).
 *
 * effort — represents EASE, not difficulty. Higher = less effort required = better.
 *          This lets the composite formula reward low-effort actions naturally.
 */
export interface ScoreBreakdown {
  impact: number;
  likelihood: number;
  effort: number;
  urgency: number;
  strategicAlignment: number;
  networkAdvantage: number;
}

/**
 * Composite score formula (weighted sum, capped at 100):
 *   score = impact*0.25 + likelihood*0.20 + effort*0.15 + urgency*0.15
 *           + strategicAlignment*0.20 + networkAdvantage*0.05
 */
export interface Opportunity {
  id: string;
  title: string;
  type: OpportunityType;
  /** 0–100 composite score derived from ScoreBreakdown */
  score: number;
  scoreBreakdown: ScoreBreakdown;
  /** 0–100 confidence in the recommendation itself */
  confidence: number;
  /** Human-readable expected outcome (e.g. "Warm referral at Stripe") */
  estimatedImpact: string;
  estimatedEffort: "Low" | "Medium" | "High";
  timeHorizon: TimeHorizon;
  status: OpportunityStatus;
  /** Why this opportunity exists and why it matters */
  reasoning: string;
  /** Why right now is the ideal time */
  whyNow: string;
  /** Why this is better than comparable alternatives */
  whyBetter: string;
  /** 2–4 specific next steps */
  recommendedActions: string[];
  /** Data points from the analysis that support this recommendation */
  supportingEvidence: string[];
}
