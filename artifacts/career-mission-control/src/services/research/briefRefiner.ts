/**
 * briefRefiner.ts
 *
 * Prompts for the brief-refine step:
 *   POST /api/brief-refine → RefinedBrief
 *
 * Receives an existing Opportunity Brief + live research results.
 * Returns only the fields that genuinely benefit from new intelligence.
 * All changes are additive — the original brief is always preserved.
 */

import type { Opportunity } from "@/types/Opportunity";
import type { ExecutionPlan } from "@/types/ExecutionPlan";
import type { CareerInsights } from "@/types/CareerInsights";
import type { RelationshipProfile } from "@/types/RelationshipProfile";
import type { ResearchResult } from "@/types/ResearchResult";

// ─── System prompt ────────────────────────────────────────────────────────────

export const REFINER_SYSTEM_PROMPT = `You are an AI Chief of Staff enhancing an existing Opportunity Brief with live market intelligence.

Your task is to ENHANCE — not replace — the original recommendation by incorporating specific, factual findings from the research results.

RULES:
- Only update fields that genuinely benefit from the new research
- When you reference research, be specific: name the company, the initiative, the product, the trend
- Make the Action Plan (weeklyPlan) more concrete: tasks should reference real findings where relevant
- Keep the same JSON structure — only include fields you are changing
- If the research adds no meaningful value to a field, omit that field entirely
- The user's original brief remains visible. Your updates are additive improvements.
- NEVER fabricate information not present in the research results

Fields you may update:
- opportunitySummary (string)
- whyItMatters (string)
- probabilityOfSuccess (number 0-100)
- probabilityReasoning (string)
- weeklyPlan (full WeekPlan[] array if updating)

You MUST include:
- updatedFields: string[] — list of field names you changed (empty array if none changed)

Respond with JSON ONLY — no markdown, no explanation outside the JSON.`;

// ─── Prompt builder ───────────────────────────────────────────────────────────

export function buildRefinerPrompt(
  opportunity: Opportunity,
  brief: ExecutionPlan,
  insights: CareerInsights,
  goal: string,
  relationships: RelationshipProfile[],
  researchResults: ResearchResult[],
): string {
  const researchBlock = researchResults
    .map((r) => {
      const findings = r.keyFindings.map((f) => `  • ${f}`).join("\n");
      const citations = r.citations
        .slice(0, 3)
        .map((c) => `  [${c.title}] ${c.url}`)
        .join("\n");
      return (
        `ENTITY: ${r.entity} (${r.entityType}) — Confidence: ${r.confidence}\n` +
        `Rationale for research: ${r.rationale}\n` +
        `Summary: ${r.summary}\n` +
        `Key Findings:\n${findings}\n` +
        `Sources:\n${citations}`
      );
    })
    .join("\n\n---\n\n");

  const currentWeekly = JSON.stringify(brief.weeklyPlan, null, 2);

  return `CAREER GOAL: ${goal}

OPPORTUNITY: ${opportunity.title} (${opportunity.type}) — Score: ${opportunity.score}/100

EXISTING BRIEF (enhance this):
Summary: ${brief.opportunitySummary}

Why It Matters: ${brief.whyItMatters}

Probability of Success: ${brief.probabilityOfSuccess}%
Reasoning: ${brief.probabilityReasoning}

Current 30-Day Action Plan:
${currentWeekly}

LIVE RESEARCH RESULTS:
${researchBlock}

USER CONTEXT:
Experience: ${insights.totalYearsExperience} years
Goal: ${goal}
Top Relationships: ${relationships.slice(0, 3).map((r) => `${r.name} at ${r.company}`).join(", ")}

TASK:
Enhance the Opportunity Brief using this live intelligence.
Reference specific findings where they strengthen the recommendation.
Only update fields where the research meaningfully improves the content.`;
}
