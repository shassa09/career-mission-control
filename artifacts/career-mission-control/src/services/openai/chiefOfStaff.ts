/**
 * chiefOfStaff.ts
 *
 * Responsibilities:
 *   1. buildPrompt()            — first-pass user message (career data + relationships → strategy)
 *   2. analyseWithAI()          — client-side fetch → /api/analyse → ChiefOfStaffReport
 *   3. buildRefinementPrompt()  — second-pass user message (strategy + live research + relationships → refined)
 *   4. refineWithAI()           — client-side fetch → /api/refine → ChiefOfStaffReport
 *
 * The actual OpenAI SDK calls are in the API routes.
 * This module must never import @workspace/integrations-openai-ai-server (server-only).
 */

import type { CareerMemory } from "@/types";
import type { CareerInsights } from "@/types/CareerInsights";
import type { ChiefOfStaffReport } from "@/types/ChiefOfStaffReport";
import type { RelationshipProfile } from "@/types/RelationshipProfile";

// ─── Relationship block builder ───────────────────────────────────────────────

function buildRelationshipBlock(relationships: RelationshipProfile[]): string {
  if (relationships.length === 0) return "";

  const top = relationships.slice(0, 5);
  const rows = top
    .map((r, i) => {
      const at = r.company ? ` at ${r.company}` : "";
      const sharedNote = r.sharedCompanies.length > 0
        ? `\n    Shared employer: ${r.sharedCompanies[0]}`
        : "";
      return (
        `${String(i + 1).padStart(2, "0")}. ${r.name} | ${r.title || "Unknown title"}${at}` +
        `\n    Type: ${r.relationshipType} | Strength: ${r.strengthScore}/100 | Opportunity: ${r.opportunityScore}/100` +
        sharedNote +
        `\n    Notes: ${r.notes}`
      );
    })
    .join("\n\n");

  return `TOP RELATIONSHIP OPPORTUNITIES (scored from LinkedIn network)
When determining the highest-leverage action, if reaching out to a specific person is optimal, name them explicitly (e.g. "Reach out to ${top[0]?.name ?? "Name"} at ${top[0]?.company ?? "Company"}").

${rows}`;
}

// ─── Pass 1: Initial analysis ─────────────────────────────────────────────────

export function buildPrompt(
  memory: CareerMemory,
  insights: CareerInsights,
  goal: string,
  relationships: RelationshipProfile[] = [],
): string {
  const topCompanies = insights.topNetworkCompanies
    .slice(0, 10)
    .map((c) => `  • ${c.company} (${c.count} connections)`)
    .join("\n");

  const topTitles = insights.topNetworkTitles
    .slice(0, 10)
    .map((t) => `  • ${t.title} (${t.count} people)`)
    .join("\n");

  const topIndustries = insights.mostCommonIndustries
    .slice(0, 6)
    .map((i) => `  • ${i.industry} (${i.count} connections)`)
    .join("\n");

  const skills = memory.skills.slice(0, 30).join(", ");

  const previousCos =
    insights.previousCompanies.length > 0
      ? insights.previousCompanies.slice(0, 8).join(", ")
      : "None on record";

  const findings = insights.interestingFindings.join("\n");
  const relationshipBlock = buildRelationshipBlock(relationships);

  return `CAREER GOAL
${goal}

PROFESSIONAL PROFILE
Name: ${memory.name}
Headline: ${memory.headline || "Not provided"}
Location: ${memory.location || "Not provided"}
Years of Experience: ~${insights.totalYearsExperience}
Career Arc: ${insights.careerProgressionSummary}
Current Company: ${insights.currentCompany ?? "Not listed"}
Previous Companies: ${previousCos}
Total Skills: ${insights.numberOfSkills}

SKILLS (first 30)
${skills || "None on record"}

NETWORK INTELLIGENCE
Total LinkedIn Connections: ${insights.numberOfConnections.toLocaleString()}
Largest Network Hub: ${insights.largestNetworkCompany ?? "Unknown"}

Top Companies in Network:
${topCompanies || "  No data"}

Top Job Titles in Network:
${topTitles || "  No data"}

Top Industries in Network:
${topIndustries || "  No data"}

DATA INSIGHTS
${findings || "No additional insights available."}

${relationshipBlock ? relationshipBlock + "\n\n" : ""}INSTRUCTIONS
Return a JSON object with this exact structure. Be specific — reference actual companies, titles, names, and numbers from the data above. Never give advice that could apply to anyone.

{
  "executiveSummary": "2–3 paragraphs. Strategic assessment specific to this person's goal. Reference specific data.",
  "highestLeverageAction": {
    "title": "Short imperative title (5–8 words). Name a specific person if relevant.",
    "description": "Exactly what to do and how. If outreach to a person, include their name and company.",
    "reason": "Why this specific action. Cite their data or a specific relationship.",
    "expectedImpact": "Concrete, measurable expected outcome.",
    "confidence": 0
  },
  "strengths": ["Strength with specific evidence"],
  "blindSpots": ["Gap or risk with specific evidence"],
  "careerNarrative": "2 paragraphs. Compelling story reframing their background for the target goal.",
  "recommendedProjects": ["Project title — rationale tied to goal and gaps"],
  "companiesToTarget": ["Company Name — specific reason based on their network or background"],
  "networkStrategy": ["Specific action referencing their actual network data or a named connection"]
}`;
}

export async function analyseWithAI(
  memory: CareerMemory,
  insights: CareerInsights,
  goal: string,
  relationships: RelationshipProfile[] = [],
): Promise<ChiefOfStaffReport> {
  // Strip large arrays that the AI prompt never reads.
  // connections (potentially thousands of entries) and messages are already
  // aggregated into the `insights` object before reaching this function.
  const { connections: _c, messages: _m, ...memorySlim } = memory;

  const res = await fetch("/api/analyse", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ memory: memorySlim, insights, goal, relationships }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error ?? `Request failed (${res.status})`);
  }

  return res.json() as Promise<ChiefOfStaffReport>;
}

// ─── Utility ──────────────────────────────────────────────────────────────────

export function extractCompanyName(item: string): string {
  const dashIdx = item.indexOf(" — ");
  if (dashIdx >= 0) return item.slice(0, dashIdx).trim();
  const commaIdx = item.indexOf(",");
  if (commaIdx >= 0) return item.slice(0, commaIdx).trim();
  return item.split(" ").slice(0, 3).join(" ").trim();
}
