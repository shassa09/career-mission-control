/**
 * /api/research-plan
 *
 * POST { opportunity, brief, insights, goal }
 * → ResearchPlan
 *
 * Calls the AI to determine exactly what intelligence is needed to
 * improve this specific Opportunity Brief. Returns a structured plan
 * with max 3 research targets and excluded-entity reasoning.
 */

import { NextResponse } from "next/server";
import { openai } from "@workspace/integrations-openai-ai-server";
import { PLANNER_SYSTEM_PROMPT, buildPlannerPrompt } from "@/services/research/researchPlanner";
import { toClientError } from "@/lib/errors";
import type { Opportunity } from "@/types/Opportunity";
import type { ExecutionPlan } from "@/types/ExecutionPlan";
import type { CareerInsights } from "@/types/CareerInsights";
import type { ResearchPlan } from "@/types/ResearchPlan";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      opportunity: Opportunity;
      brief: ExecutionPlan;
      insights: CareerInsights;
      goal: string;
    };

    const { opportunity, brief, insights, goal } = body;

    if (!opportunity || !brief || !insights || !goal) {
      return NextResponse.json(
        { error: "Missing required fields: opportunity, brief, insights, goal" },
        { status: 400 },
      );
    }

    const userPrompt = buildPlannerPrompt(opportunity, brief, insights, goal);

    const completion = await openai.chat.completions.create({
      model: "gpt-5.6-terra",
      max_tokens: 1024,
      temperature: 0.3,
      messages: [
        { role: "system", content: PLANNER_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/i, "")
      .trim();

    let aiPayload: Partial<ResearchPlan>;
    try {
      aiPayload = JSON.parse(cleaned);
    } catch {
      console.error("[/api/research-plan] JSON parse failed. Raw:", raw.slice(0, 200));
      return NextResponse.json(
        { error: "Received an unexpected response from AI. Please try again." },
        { status: 500 },
      );
    }

    const plan: ResearchPlan = {
      opportunityId: opportunity.id,
      rationale: aiPayload.rationale ?? "Research strategy determined by AI Chief of Staff.",
      requests: (aiPayload.requests ?? []).slice(0, 3),
      excludedEntities: aiPayload.excludedEntities ?? [],
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(plan);
  } catch (err) {
    console.error("[/api/research-plan]", err);
    return NextResponse.json({ error: toClientError(err) }, { status: 500 });
  }
}
