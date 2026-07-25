/**
 * executionPlanner.ts
 *
 * Builds the AI prompt for the Opportunity Brief + 30-day execution plan.
 * Pure string construction — no fetch, no OpenAI SDK import.
 * The actual API call lives in /api/brief/route.ts (server-only).
 *
 * The prompt is designed to produce highly specific, person-aware output:
 * - References the user's actual past positions as story material
 * - Names specific people in outreach drafts
 * - Adapts week tasks to the opportunity type
 * - Calls out conditional sections based on type
 */

import type { Opportunity } from "@/types/Opportunity";
import type { CareerMemory } from "@/types";
import type { CareerInsights } from "@/types/CareerInsights";
import type { RelationshipProfile } from "@/types/RelationshipProfile";
import type { CompanyResearch } from "@/types/CompanyResearch";

// ─── System prompt ────────────────────────────────────────────────────────────

export const BRIEF_SYSTEM_PROMPT = `You are a world-class career strategist and executive coach generating a premium, paid-quality Opportunity Brief.

Your output will be read by a professional pursuing a career move. It must be:
- Hyper-specific: reference the person's actual employers, titles, skills, and network
- Actionable: every task must be concrete (no "research the company" — say WHAT to research and WHY)
- Honest: give an accurate probability of success, name the real risks
- Concise where brevity helps, detailed where detail matters

STRICT RULES:
1. Never be generic. If you see "Google" in their history, reference Google. If they know JavaScript, say JavaScript.
2. The outreach draft must sound like a real human wrote it — warm, specific, a little personal.
3. The 30-day plan must fit the opportunity type. A "Reach out to [person]" opportunity does not need a 4-week project sprint.
4. Return ONLY a valid JSON object. No markdown fences, no commentary, no extra text.`;

// ─── Schema description injected into every prompt ────────────────────────────

function schemaDescription(
  type: string,
  includeOutreach: boolean,
  includeInterviewPrep: boolean,
  includeProject: boolean,
): string {
  const conditionals: string[] = [];

  if (includeOutreach) {
    conditionals.push(`"outreach": {
    "targetName": "Full name",
    "targetTitle": "Their current title",
    "targetCompany": "Their current company",
    "linkedInMessage": "300 chars max. Warm, specific, reference shared context. No 'I came across your profile'.",
    "emailSubject": "Concise subject line",
    "emailBody": "3-5 sentences. Lead with something specific about them or their work, not your situation.",
    "conversationStarters": ["question 1", "question 2", "question 3"],
    "sharedContext": "What ties you together — former employer, shared connection, mutual experience"
  }`);
  }

  if (includeInterviewPrep) {
    conditionals.push(`"interviewPrep": {
    "targetCompany": "Company name",
    "likelyThemes": ["theme 1", "theme 2", "theme 3", "theme 4"],
    "keyProducts": ["product/service 1", "product/service 2"],
    "recentInitiatives": ["initiative 1 (source or hint)", "initiative 2", "initiative 3"],
    "suggestedStories": ["'Tell me about a time...' prompt tailored to their background", "..."],
    "behavioralExamples": ["STAR-style prompt matched to a real experience they've had", "..."]
  }`);
  }

  if (includeProject) {
    conditionals.push(`"projectRecommendation": {
    "title": "Specific project name",
    "problemStatement": "What problem does this solve and for whom",
    "mvpScope": ["feature/deliverable 1", "feature 2", "feature 3", "feature 4"],
    "techStack": ["language/framework 1", "tool 2", "..."],
    "portfolioValue": "Why this impresses interviewers at target companies",
    "estimatedCompletionWeeks": 4
  }`);
  }

  const condBlock = conditionals.length > 0
    ? `,\n  ${conditionals.join(",\n  ")}`
    : "";

  return `{
  "opportunitySummary": "2-3 sentences. What is this opportunity and why is this person uniquely positioned to pursue it.",
  "whyItMatters": "2-3 sentences. Reference their specific goal and background.",
  "probabilityOfSuccess": 0-100,
  "probabilityReasoning": "1-2 sentences. Be honest — name the main driver of success AND the main risk.",
  "potentialRisks": ["risk 1", "risk 2", "risk 3"],
  "suggestedTimeline": "e.g. '1-2 weeks' or '30 days'",
  "expectedOutcome": "Concrete description of what success looks like — not 'get a job', but what specifically happens.",
  "preparationChecklist": [
    { "id": "1", "label": "Specific action", "category": "Research|Networking|etc", "priority": "critical|high|medium" }
  ],
  "weeklyPlan": [
    {
      "week": 1,
      "label": "Week 1 — Foundation",
      "focus": "Primary theme",
      "tasks": [
        {
          "category": "Research|Learning|Networking|Project|Resume|Portfolio|Outreach|Applications|Relationship Building|Interview Prep|Follow-up|Other",
          "title": "Short task name",
          "description": "Specific, actionable — WHO, WHAT, WHY",
          "estimatedHours": 2,
          "priority": "critical|high|medium"
        }
      ]
    }
  ]${condBlock}
}`;
}

// ─── Context builders ──────────────────────────────────────────────────────────

function recentPositions(memory: CareerMemory, n = 3): string {
  return memory.positions
    .slice(0, n)
    .map((p) => {
      const end = p.isCurrent ? "present" : p.endDate || "?";
      return `  • ${p.title} at ${p.company} (${p.startDate}–${end})`;
    })
    .join("\n");
}

function topSkills(memory: CareerMemory, n = 12): string {
  return memory.skills.slice(0, n).join(", ");
}

function researchHits(research: CompanyResearch[], company: string): string {
  const hit = research.find(
    (r) => r.company.toLowerCase() === company.toLowerCase() && r.status === "done",
  );
  if (!hit || hit.hits.length === 0) return "";
  const snippets = hit.hits
    .slice(0, 3)
    .map((h) => `  • ${h.title}: ${h.snippets?.[0] ?? h.description ?? ""}`)
    .join("\n");
  return `\nLIVE RESEARCH — ${company}\n${snippets}`;
}

// ─── Main prompt builder ──────────────────────────────────────────────────────

export function buildBriefPrompt(
  opportunity: Opportunity,
  memory: CareerMemory,
  insights: CareerInsights,
  goal: string,
  relationships: RelationshipProfile[],
  research: CompanyResearch[],
): string {
  const isRelationship = opportunity.type === "Relationship";
  const isCompany = opportunity.type === "Company" || opportunity.type === "Job";
  const isInterview = opportunity.type === "Interview";
  const isProject = opportunity.type === "Project";

  // Find matching relationship profile for outreach drafts
  const relProfile = isRelationship
    ? relationships.find((r) => opportunity.title.includes(r.name))
    : undefined;

  // Extract company name for interview prep
  const targetCompany = isCompany || isInterview
    ? opportunity.title.replace(/^Target\s+/i, "").replace(/\s+for your next role$/i, "").trim()
    : "";

  const liveResearch = targetCompany ? researchHits(research, targetCompany) : "";

  const relBlock = relProfile
    ? `
TARGET PERSON
Name: ${relProfile.name}
Title: ${relProfile.title || "Unknown"}
Company: ${relProfile.company || "Unknown"}
Relationship Type: ${relProfile.relationshipType}
Strength Score: ${relProfile.strengthScore}/100
Opportunity Score: ${relProfile.opportunityScore}/100
Shared Employers: ${relProfile.sharedCompanies.join(", ") || "none"}
Context: ${relProfile.notes}`
    : "";

  return `USER PROFILE
Name: ${memory.name}
Goal: ${goal}
Current Role: ${memory.positions[0]?.title || "Unknown"} at ${insights.currentCompany || memory.positions[0]?.company || "Unknown"}
Industry: ${memory.industry || "Unknown"}
Location: ${memory.location || "Unknown"}
Total Experience: ${insights.totalYearsExperience} years
Career Arc:
${recentPositions(memory)}
Skills: ${topSkills(memory)}
Network: ${insights.numberOfConnections.toLocaleString()} LinkedIn connections
Career Arc Summary: ${insights.careerProgressionSummary}

THE OPPORTUNITY
Type: ${opportunity.type}
Title: ${opportunity.title}
Score: ${opportunity.score}/100
Time Horizon: ${opportunity.timeHorizon}
Why It Matters: ${opportunity.reasoning}
Why Now: ${opportunity.whyNow}
Why Better Than Alternatives: ${opportunity.whyBetter}
Supporting Evidence: ${opportunity.supportingEvidence.join("; ")}
Recommended Actions: ${opportunity.recommendedActions.join("; ")}
${relBlock}${liveResearch}

Generate a premium Opportunity Brief as JSON matching EXACTLY this schema:
${schemaDescription(opportunity.type, isRelationship && !!relProfile, isCompany || isInterview, isProject)}

The 30-day plan should be adapted to this specific opportunity type (${opportunity.type}).
${isRelationship ? "Week 1 should focus on crafting and sending the outreach. Later weeks on follow-up and deepening the relationship." : ""}
${isCompany ? "Week 1: research + network activation. Week 2: resume tailoring + referral requests. Week 3: applications + interviews. Week 4: follow-up + negotiation prep." : ""}
${isProject ? "Week 1: scoping + design. Week 2-3: building the MVP. Week 4: polish, deploy, and share." : ""}
${isInterview ? "All 4 weeks should focus on progressive interview preparation — from company research to mock interviews." : ""}`;
}
