/**
 * relationshipEngine.ts
 *
 * Builds RelationshipProfile[] from CareerMemory and CareerInsights.
 * Entirely deterministic — no AI, no external APIs.
 *
 * Public API:
 *   buildRelationshipProfiles(memory, insights) → RelationshipProfile[]
 *     Returns all profiles sorted by opportunityScore DESC.
 *     Caller can slice for display (e.g. top 10) or AI prompt (top 5).
 *
 *   generateRelationshipInsights(profiles, memory) → string[]
 *     Returns ready-to-display insight sentences.
 */

import type { CareerMemory } from "@/types";
import type { CareerInsights } from "@/types/CareerInsights";
import type { RelationshipProfile, RelationshipType } from "@/types/RelationshipProfile";
import {
  inferRelationshipType,
  computeStrengthScore,
  computeOpportunityScore,
  findSharedCompanies,
} from "./relationshipScoring";

// ─── ID generation ─────────────────────────────────────────────────────────────

function makeId(name: string, index: number): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) + `-${index}`
  );
}

// ─── Notes generation ──────────────────────────────────────────────────────────

function generateNotes(
  profile: Omit<RelationshipProfile, "notes">,
): string {
  const { company, title, relationshipType, sharedCompanies, opportunityScore } = profile;
  const at = company ? ` at ${company}` : "";
  const role = title ? ` (${title})` : "";

  if (sharedCompanies.length > 0) {
    return `Former colleague at ${sharedCompanies[0]}${at ? ` — now${at}${role}` : ""}. Warm connection with insider perspective on both cultures.`;
  }

  switch (relationshipType) {
    case "Recruiter":
      return `Recruiter${at}. Direct line to open roles and referral pipelines — one of your highest-leverage contacts.`;
    case "Hiring Manager":
      return `${title || "Engineering leader"}${at}. Could directly influence hiring decisions for roles that match your background.`;
    case "Founder":
      return `Founder${at}. Rare direct access to a decision-maker; warm intros from founders open doors that cold applications cannot.`;
    case "Investor":
      return `Investor${at}. Gateway to portfolio companies and the broader founder/operator network.`;
    case "Product Leader":
      return `Product leader${at}. A firsthand perspective on product roles and an employee referral from a PM carries significant weight.`;
    case "Engineer":
      return `Engineer${at}. Employee referrals from engineers are often the fastest path through technical hiring pipelines.`;
    case "Mentor":
      return `Advisor${at}. Their guidance and network access could compress your timeline significantly.`;
    case "Classmate":
      return `Shared academic background${at ? ` — now${at}` : ""}. Alumni networks are among the warmest leads you have.`;
    default:
      if (opportunityScore >= 70) {
        return `High-value connection${at}${role}. Their seniority and company make them worth re-engaging now.`;
      }
      return `Connection${at}${role}. Worth a targeted outreach given your current career direction.`;
  }
}

// ─── Suggested action ─────────────────────────────────────────────────────────

export function suggestedAction(
  type: RelationshipType,
  strengthScore: number,
  company: string,
): string {
  const cold = strengthScore < 35;
  const co = company || "their company";

  if (cold) {
    return `Send a personalized reconnect note referencing a specific piece of their recent work before making any ask.`;
  }

  switch (type) {
    case "Recruiter":
      return `Message them expressing interest in roles at ${co} and include a one-paragraph summary of your current focus.`;
    case "Hiring Manager":
      return `Request a 20-minute informational call to learn about their team's roadmap and current hiring plans.`;
    case "Founder":
      return `Congratulate them on something recent and ask for a quick 15-minute chat about the space.`;
    case "Investor":
      return `Share a well-reasoned take on a trend in your field — lead with value before making any request.`;
    case "Product Leader":
      return `Ask for a brief call to discuss the product landscape at ${co}; PM referrals are disproportionately effective.`;
    case "Former Coworker":
      return `Re-engage with a personal note recalling a shared project, then share where you're headed next.`;
    case "Engineer":
      return `Comment on their recent work or share a relevant project — a warm referral from an engineer moves fast.`;
    case "Mentor":
      return `Schedule a 30-minute session to share your goal and get their direct feedback.`;
    default:
      return `Schedule a 20-minute catch-up — update them on your direction and explore whether they can make an introduction.`;
  }
}

// ─── Main engine ──────────────────────────────────────────────────────────────

export function buildRelationshipProfiles(
  memory: CareerMemory,
  insights: CareerInsights,
): RelationshipProfile[] {
  const userCompanies = memory.companies;

  const profiles: RelationshipProfile[] = memory.connections
    .filter((c) => c.name.trim().length > 0)
    .map((connection, index): RelationshipProfile => {
      const sharedCos = findSharedCompanies(connection.company, userCompanies);
      const relationshipType = inferRelationshipType(
        connection.title,
        connection.company,
        userCompanies,
      );
      const strengthScore = computeStrengthScore(
        connection.connectedOn,
        connection.company,
        sharedCos,
      );
      const opportunityScore = computeOpportunityScore(
        connection.company,
        connection.title,
        relationshipType,
        strengthScore,
        insights,
      );

      const partialProfile = {
        id: makeId(connection.name, index),
        name: connection.name,
        headline: connection.title || connection.company || "",
        company: connection.company || "",
        title: connection.title || "",
        location: "",
        connectionDate: connection.connectedOn ?? "",
        lastInteractionDate: connection.connectedOn ?? "",
        sharedCompanies: sharedCos,
        sharedSkills: [],
        messageCount: 0,
        mutualConnections: 0,
        strengthScore,
        opportunityScore,
        relationshipType,
      };

      return {
        ...partialProfile,
        notes: generateNotes(partialProfile),
      };
    });

  // Sort by opportunity score descending
  profiles.sort((a, b) => b.opportunityScore - a.opportunityScore);

  return profiles;
}

// ─── Insights generation ───────────────────────────────────────────────────────

export function generateRelationshipInsights(
  profiles: RelationshipProfile[],
  memory: CareerMemory,
): string[] {
  if (profiles.length === 0) return [];

  const insights: string[] = [];

  // Largest company cluster
  const companyCounts = new Map<string, number>();
  for (const p of profiles) {
    if (p.company) {
      companyCounts.set(p.company, (companyCounts.get(p.company) ?? 0) + 1);
    }
  }
  const topCompanyEntry = [...companyCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topCompanyEntry) {
    insights.push(
      `You know ${topCompanyEntry[1]} ${topCompanyEntry[1] === 1 ? "person" : "people"} at ${topCompanyEntry[0]} — your most concentrated network cluster.`,
    );
  }

  // Former coworkers
  const formerCoworkers = profiles.filter((p) => p.sharedCompanies.length > 0).length;
  if (formerCoworkers > 0) {
    insights.push(
      `You have ${formerCoworkers} former ${formerCoworkers === 1 ? "colleague" : "colleagues"} in your network with inside knowledge of companies you understand.`,
    );
  }

  // Recruiters
  const recruiters = profiles.filter((p) => p.relationshipType === "Recruiter").length;
  if (recruiters > 0) {
    insights.push(
      `${recruiters} of your connections ${recruiters === 1 ? "is a recruiter" : "are recruiters"} — a direct pipeline to job openings and referrals.`,
    );
  }

  // Founders / executives
  const founders = profiles.filter((p) => p.relationshipType === "Founder").length;
  if (founders > 0) {
    insights.push(
      `You have ${founders} founder-level ${founders === 1 ? "connection" : "connections"} — rare warm access to decision-makers and their networks.`,
    );
  }

  // Senior people (opportunityScore ≥ 70)
  const highValue = profiles.filter((p) => p.opportunityScore >= 70).length;
  if (highValue > 0) {
    const pct = Math.round((highValue / profiles.length) * 100);
    insights.push(
      `${highValue} of your connections (${pct}%) are high-opportunity contacts with senior titles or direct hiring influence.`,
    );
  }

  // Cold relationships (low strength)
  const cold = profiles.filter((p) => p.strengthScore < 35 && p.opportunityScore >= 60).length;
  if (cold > 0) {
    insights.push(
      `${cold} high-opportunity ${cold === 1 ? "connection has" : "connections have"} a low engagement score — valuable relationships that have never been re-activated.`,
    );
  }

  // Top opportunity name
  const top = profiles[0];
  if (top) {
    const at = top.company ? ` at ${top.company}` : "";
    insights.push(
      `Your highest-opportunity connection is ${top.name}${at} — opportunity score ${top.opportunityScore}/100.`,
    );
  }

  return insights;
}
