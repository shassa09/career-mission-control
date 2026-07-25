/**
 * liveResearchAgent.ts
 *
 * Orchestrates the live research loop:
 *   1. Receives a ResearchPlan from the AI planner
 *   2. Executes You.com searches in parallel (up to CONCURRENCY_LIMIT)
 *   3. Normalizes all results
 *   4. Returns ResearchResult[] — partial failures do not block other results
 *
 * This is the ONLY place in the application that calls searchYouCom().
 */

import { searchYouCom } from "@/services/you/youComClient";
import { normalizeResearchResult } from "@/services/research/researchNormalizer";
import type { ResearchPlan } from "@/types/ResearchPlan";
import type { ResearchRequest } from "@/types/ResearchRequest";
import type { ResearchResult } from "@/types/ResearchResult";

/** Maximum parallel You.com requests per research session. */
const CONCURRENCY_LIMIT = 3;
/** Enforced budget: max entities per session. */
const MAX_ENTITIES = 3;

/**
 * Executes live research for a ResearchPlan.
 *
 * Partial failures are silently dropped — a failed entity does not prevent
 * successful entities from being returned.
 *
 * @returns ResearchResult[] — may be empty if all entities failed.
 */
export async function runLiveResearch(plan: ResearchPlan): Promise<ResearchResult[]> {
  // Enforce the entity budget
  const requests: ResearchRequest[] = plan.requests.slice(0, MAX_ENTITIES);
  if (requests.length === 0) return [];

  // Execute in parallel, within concurrency limit
  // With max 3 entities, all run in parallel by default
  const batches: ResearchRequest[][] = [];
  for (let i = 0; i < requests.length; i += CONCURRENCY_LIMIT) {
    batches.push(requests.slice(i, i + CONCURRENCY_LIMIT));
  }

  const results: ResearchResult[] = [];

  for (const batch of batches) {
    const settled = await Promise.allSettled(
      batch.map(async (req) => {
        const response = await searchYouCom(req.query, 10);
        return normalizeResearchResult(req, response.hits);
      }),
    );

    for (const outcome of settled) {
      if (outcome.status === "fulfilled") {
        results.push(outcome.value);
      } else {
        console.warn("[liveResearchAgent] Research failed for one entity:", outcome.reason);
      }
    }
  }

  return results;
}
