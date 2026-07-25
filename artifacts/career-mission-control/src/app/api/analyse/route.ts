/**
 * /api/analyse — Chief of Staff analysis endpoint (Pass 1).
 *
 * Accepts: POST { memory, insights, goal, relationships? }
 * Returns: ChiefOfStaffReport JSON
 */

import { openai } from "@workspace/integrations-openai-ai-server";
import { NextRequest, NextResponse } from "next/server";
import { buildPrompt } from "@/services/openai/chiefOfStaff";
import { toClientError } from "@/lib/errors";
import type { CareerMemory } from "@/types";
import type { CareerInsights } from "@/types/CareerInsights";
import type { RelationshipProfile } from "@/types/RelationshipProfile";

const SYSTEM_PROMPT = `You are an elite executive Chief of Staff specializing in career strategy.

You do not provide generic career advice.

You deeply analyze a person's career history, professional network, relationships, and goals.

Your responsibility is to determine the single highest-leverage action that maximizes the probability of achieving the user's stated career goal.

When the data includes specific high-value relationships, you MUST consider whether reaching out to a named individual is the optimal first move. If so, name them explicitly.

Always reason step-by-step internally. Never expose chain of thought.

Return structured JSON only. Every recommendation must reference specific data points, people, or events — never advice that could apply to anyone.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      memory: CareerMemory;
      insights: CareerInsights;
      goal: string;
      relationships?: RelationshipProfile[];
    };

    const { memory, insights, goal, relationships = [] } = body;

    if (!goal?.trim()) {
      return NextResponse.json({ error: "Goal is required." }, { status: 400 });
    }

    const userPrompt = buildPrompt(memory, insights, goal, relationships);

    const completion = await openai.chat.completions.create({
      model: "gpt-5.6-terra",
      max_completion_tokens: 8192,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) {
      return NextResponse.json({ error: "No response from model." }, { status: 500 });
    }

    const report = JSON.parse(raw);
    return NextResponse.json(report);
  } catch (err) {
    console.error("[/api/analyse]", err);
    return NextResponse.json({ error: toClientError(err) }, { status: 500 });
  }
}
