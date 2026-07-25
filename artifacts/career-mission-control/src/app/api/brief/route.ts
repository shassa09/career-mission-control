/**
 * /api/brief
 *
 * POST { opportunity, memory, insights, goal, relationships, research? }
 * → ExecutionPlan
 *
 * Generates a premium Opportunity Brief + 30-day execution plan using AI.
 * Conditional sections (outreach / interviewPrep / projectRecommendation)
 * are included when relevant to the opportunity type.
 */

import { NextResponse } from "next/server";
import { openai } from "@workspace/integrations-openai-ai-server";
import { buildBriefPrompt, BRIEF_SYSTEM_PROMPT } from "@/services/execution/executionPlanner";
import { toClientError } from "@/lib/errors";
import type { Opportunity } from "@/types/Opportunity";
import type { CareerMemory } from "@/types";
import type { CareerInsights } from "@/types/CareerInsights";
import type { RelationshipProfile } from "@/types/RelationshipProfile";
import type { CompanyResearch } from "@/types/CompanyResearch";
import type { ExecutionPlan } from "@/types/ExecutionPlan";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      opportunity: Opportunity;
      memory: CareerMemory;
      insights: CareerInsights;
      goal: string;
      relationships: RelationshipProfile[];
      research?: CompanyResearch[];
    };

    const { opportunity, memory, insights, goal, relationships, research } = body;

    if (!opportunity || !memory || !insights || !goal) {
      return NextResponse.json(
        { error: "Missing required fields: opportunity, memory, insights, goal" },
        { status: 400 },
      );
    }

    const userPrompt = buildBriefPrompt(
      opportunity,
      memory,
      insights,
      goal,
      relationships ?? [],
      research ?? [],
    );

    const completion = await openai.chat.completions.create({
      model: "gpt-5.6-terra",
      max_tokens: 4096,
      temperature: 0.4,
      messages: [
        { role: "system", content: BRIEF_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) {
      return NextResponse.json({ error: "No response from model." }, { status: 500 });
    }

    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/i, "")
      .trim();

    let plan: ExecutionPlan;
    try {
      plan = JSON.parse(cleaned);
    } catch {
      console.error("[/api/brief] JSON parse failed. Raw:", raw.slice(0, 200));
      return NextResponse.json(
        { error: "Received an unexpected response from AI. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json(plan);
  } catch (err) {
    console.error("[/api/brief]", err);
    return NextResponse.json({ error: toClientError(err) }, { status: 500 });
  }
}
