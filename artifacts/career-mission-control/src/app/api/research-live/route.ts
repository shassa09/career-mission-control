/**
 * /api/research-live
 *
 * POST { requests: ResearchRequest[], opportunityId? }
 * → ResearchResult[]
 *
 * Executes You.com searches for each entity in the research plan,
 * normalizes results, and returns them in a single batch.
 *
 * Partial failures are silently dropped — the response always returns
 * whatever succeeded, so the client degrades gracefully.
 */

import { NextResponse } from "next/server";
import { runLiveResearch } from "@/services/research/liveResearchAgent";
import { toClientError } from "@/lib/errors";
import type { ResearchRequest } from "@/types/ResearchRequest";
import type { ResearchPlan } from "@/types/ResearchPlan";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      requests: ResearchRequest[];
      opportunityId?: string;
    };

    const { requests, opportunityId = "unknown" } = body;

    if (!Array.isArray(requests) || requests.length === 0) {
      return NextResponse.json(
        { error: "requests must be a non-empty array." },
        { status: 400 },
      );
    }

    const plan: ResearchPlan = {
      opportunityId,
      rationale: "",
      requests: requests.slice(0, 3),
      excludedEntities: [],
      generatedAt: new Date().toISOString(),
    };

    const results = await runLiveResearch(plan);
    return NextResponse.json(results);
  } catch (err) {
    console.error("[/api/research-live]", err);
    return NextResponse.json({ error: toClientError(err) }, { status: 500 });
  }
}
