/**
 * /api/brief-refine
 *
 * POST { opportunity, brief, insights, goal, relationships, researchResults }
 * → RefinedBrief
 *
 * Enhances an existing Opportunity Brief with live research intelligence.
 * Only the fields that genuinely benefit from new information are updated.
 * The original brief is always preserved client-side.
 */

import { NextResponse } from "next/server";
import { openai } from "@workspace/integrations-openai-ai-server";
import { REFINER_SYSTEM_PROMPT, buildRefinerPrompt } from "@/services/research/briefRefiner";
import { toClientError } from "@/lib/errors";
import type { Opportunity } from "@/types/Opportunity";
import type { ExecutionPlan } from "@/types/ExecutionPlan";
import type { CareerInsights } from "@/types/CareerInsights";
import type { RelationshipProfile } from "@/types/RelationshipProfile";
import type { ResearchResult } from "@/types/ResearchResult";
import type { RefinedBrief } from "@/types/RefinedBrief";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      opportunity: Opportunity;
      brief: ExecutionPlan;
      insights: CareerInsights;
      goal: string;
      relationships: RelationshipProfile[];
      researchResults: ResearchResult[];
    };

    const { opportunity, brief, insights, goal, relationships, researchResults } = body;

    if (!opportunity || !brief || !insights || !goal || !researchResults?.length) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 },
      );
    }

    const userPrompt = buildRefinerPrompt(
      opportunity,
      brief,
      insights,
      goal,
      relationships ?? [],
      researchResults,
    );

    const completion = await openai.chat.completions.create({
      model: "gpt-5.6-terra",
      max_tokens: 3000,
      temperature: 0.35,
      messages: [
        { role: "system", content: REFINER_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/i, "")
      .trim();

    let aiPayload: Partial<RefinedBrief>;
    try {
      aiPayload = JSON.parse(cleaned);
    } catch {
      console.error("[/api/brief-refine] JSON parse failed. Raw:", raw.slice(0, 200));
      return NextResponse.json(
        { error: "Received an unexpected response from AI. Please try again." },
        { status: 500 },
      );
    }

    const refined: RefinedBrief = {
      ...aiPayload,
      updatedFields: aiPayload.updatedFields ?? [],
      refinedAt: new Date().toISOString(),
    };

    return NextResponse.json(refined);
  } catch (err) {
    console.error("[/api/brief-refine]", err);
    return NextResponse.json({ error: toClientError(err) }, { status: 500 });
  }
}
