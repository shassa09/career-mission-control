/**
 * researchPlanner.ts
 *
 * Builds the system + user prompts that instruct the AI to determine exactly
 * what intelligence is needed to meaningfully improve an Opportunity Brief.
 *
 * Rules enforced by the prompt:
 *   - Maximum 3 entities per research session
 *   - Each entity must be directly related to the selected opportunity
 *   - Excluded entities must include reasoning (for explainability)
 *   - Output must be JSON — no markdown fences
 */

import type { Opportunity } from "@/types/Opportunity";
import type { ExecutionPlan } from "@/types/ExecutionPlan";
import type { CareerInsights } from "@/types/CareerInsights";

export const PLANNER_SYSTEM_PROMPT = `You are a strategic research analyst working inside an AI Chief of Staff system.

Your role is to determine what specific intelligence is needed to meaningfully improve a career opportunity recommendation — before any external sources are consulted.

RULES:
- Select a MAXIMUM of 3 entities to research. Fewer is better if research would not add value.
- Each entity must be directly and specifically relevant to the selected opportunity.
- Prefer high-signal, focused research over broad coverage. Quality over quantity.
- For each excluded entity, explain clearly why it was not selected (shows explainability).
- The query for each entity should be specific enough to return recent, actionable intelligence.

Entity types: Company | Person | Product | Technology | Industry | Market | Role

Respond with JSON ONLY — no markdown fences, no explanation outside the JSON.

Schema:
{
  "rationale": "One paragraph explaining the overall research strategy for this opportunity",
  "requests": [
    {
      "id": "req_1",
      "entity": "Entity name",
      "entityType": "Company | Person | Product | Technology | Industry | Market | Role",
      "query": "Specific search query optimized for retrieving recent intelligence from You.com",
      "rationale": "One sentence explaining why this entity was selected for research"
    }
  ],
  "excludedEntities": [
    { "entity": "Entity name", "reason": "Why this entity was not researched" }
  ]
}`;

export function buildPlannerPrompt(
  opportunity: Opportunity,
  brief: ExecutionPlan,
  insights: CareerInsights,
  goal: string,
): string {
  const weeklyContext = brief.weeklyPlan
    .slice(0, 2)
    .flatMap((w) => w.tasks.slice(0, 3))
    .map((t) => `• ${t.title}: ${t.description}`)
    .join("\n");

  return `CAREER GOAL: ${goal}

SELECTED OPPORTUNITY:
Title: ${opportunity.title}
Type: ${opportunity.type}
Score: ${opportunity.score}/100
Time Horizon: ${opportunity.timeHorizon}
Reasoning: ${opportunity.reasoning}
Why Now: ${opportunity.whyNow}

EXISTING OPPORTUNITY BRIEF:
Summary: ${brief.opportunitySummary}

Why It Matters: ${brief.whyItMatters}

Potential Risks:
${brief.potentialRisks.map((r) => `• ${r}`).join("\n")}

CURRENT ACTION PLAN (first 2 weeks):
${weeklyContext || "No action plan available"}

USER'S BACKGROUND CONTEXT:
Years of experience: ${insights.totalYearsExperience}
Top network companies: ${insights.topNetworkCompanies
    ?.slice(0, 5)
    .map((c) => c.company)
    .join(", ") || "Unknown"}

TASK:
Determine what live intelligence would most meaningfully improve this specific opportunity recommendation.
Remember: research ONLY what is directly relevant to this specific opportunity. Maximum 3 entities.`;
}
