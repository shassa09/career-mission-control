/**
 * opportunityEngine.ts
 *
 * Merges CareerInsights + RelationshipProfiles + ChiefOfStaffReport into
 * a ranked list of 15–30 Opportunity objects.
 *
 * Entirely deterministic — no AI, no external APIs.
 * Runs client-side immediately after the AI refinement pass completes.
 *
 * Composite score formula:
 *   score = impact*0.25 + likelihood*0.20 + effort*0.15 + urgency*0.15
 *           + strategicAlignment*0.20 + networkAdvantage*0.05
 *
 * "effort" dimension represents EASE (higher = less work required = better).
 */

import type { CareerInsights } from "@/types/CareerInsights";
import type { ChiefOfStaffReport } from "@/types/ChiefOfStaffReport";
import type { RelationshipProfile, RelationshipType } from "@/types/RelationshipProfile";
import type { Opportunity, OpportunityType, ScoreBreakdown, TimeHorizon } from "@/types/Opportunity";
import { suggestedAction } from "@/services/relationships/relationshipEngine";

// ─── Utilities ────────────────────────────────────────────────────────────────

function clamp(n: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, Math.round(n)));
}

function weightedScore(b: ScoreBreakdown): number {
  return clamp(
    b.impact * 0.25 +
      b.likelihood * 0.20 +
      b.effort * 0.15 +
      b.urgency * 0.15 +
      b.strategicAlignment * 0.20 +
      b.networkAdvantage * 0.05,
  );
}

function effortLabel(effortScore: number): "Low" | "Medium" | "High" {
  if (effortScore >= 70) return "Low";
  if (effortScore >= 45) return "Medium";
  return "High";
}

/** Extract the leading phrase before " — " or the first 4 words */
function leadingPhrase(str: string, maxWords = 6): string {
  const dashIdx = str.indexOf(" — ");
  if (dashIdx > 0) return str.slice(0, dashIdx).trim();
  return str.split(" ").slice(0, maxWords).join(" ").trim();
}

function extractCompanyName(item: string): string {
  const dash = item.indexOf(" — ");
  if (dash >= 0) return item.slice(0, dash).trim();
  const comma = item.indexOf(",");
  if (comma >= 0) return item.slice(0, comma).trim();
  return item.split(" ").slice(0, 3).join(" ").trim();
}

// ─── Generator 1: Relationship opportunities (top 5 contacts) ────────────────

function generateRelationshipOpportunities(
  relationships: RelationshipProfile[],
  insights: CareerInsights,
): Opportunity[] {
  return relationships.slice(0, 5).map((profile, i): Opportunity => {
    const at = profile.company ? ` at ${profile.company}` : "";
    const title = `Reach out to ${profile.name}${at}`;

    const breakdown: ScoreBreakdown = {
      impact: clamp(70 + (profile.opportunityScore - 50) * 0.38),
      likelihood: clamp(50 + profile.strengthScore * 0.40),
      effort: 88,
      urgency: profile.sharedCompanies.length > 0 ? 78 : 68,
      strategicAlignment: 82,
      networkAdvantage: 92,
    };

    const evidence: string[] = [
      `Opportunity score: ${profile.opportunityScore}/100`,
      `Relationship type: ${profile.relationshipType}`,
    ];
    if (profile.sharedCompanies.length > 0) {
      evidence.push(`Former colleague at ${profile.sharedCompanies[0]}`);
    }
    if (profile.company) {
      const co = insights.topNetworkCompanies.find(
        (c) => c.company.toLowerCase() === profile.company.toLowerCase(),
      );
      if (co) evidence.push(`You have ${co.count} total connections at ${profile.company}`);
    }

    return {
      id: `rel-${i}`,
      title,
      type: "Relationship",
      score: weightedScore(breakdown),
      scoreBreakdown: breakdown,
      confidence: clamp(70 + profile.strengthScore * 0.20),
      estimatedImpact: `Warm intro or referral${profile.company ? ` at ${profile.company}` : ""}`,
      estimatedEffort: "Low",
      timeHorizon: "This Week",
      status: "open",
      reasoning: profile.notes,
      whyNow: `Reaching out before you're actively job-searching positions you as proactive. This ${profile.relationshipType.toLowerCase()} has a ${profile.opportunityScore}/100 opportunity score — one of the strongest in your network.`,
      whyBetter: `Warm outreach to a ${profile.relationshipType.toLowerCase()} is 5–10× more effective than cold applications. It bypasses the applicant queue entirely.`,
      recommendedActions: [
        suggestedAction(profile.relationshipType as RelationshipType, profile.strengthScore, profile.company),
        profile.sharedCompanies.length > 0
          ? `Reference your shared time at ${profile.sharedCompanies[0]} as a natural conversation opener`
          : `Research one specific aspect of their current work before reaching out`,
        `Keep the first message to 3–4 sentences — lead with value, not your ask`,
      ],
      supportingEvidence: evidence,
    };
  });
}

// ─── Generator 2: Company opportunities ──────────────────────────────────────

function generateCompanyOpportunities(
  report: ChiefOfStaffReport,
  insights: CareerInsights,
): Opportunity[] {
  return (report.companiesToTarget ?? []).slice(0, 5).map((item, i): Opportunity => {
    const company = extractCompanyName(item);
    const reason = item.includes(" — ") ? item.slice(item.indexOf(" — ") + 3).trim() : "";

    const coData = insights.topNetworkCompanies.find(
      (c) => c.company.toLowerCase() === company.toLowerCase(),
    );
    const connectionCount = coData?.count ?? 0;

    const breakdown: ScoreBreakdown = {
      impact: 88,
      likelihood: clamp(40 + connectionCount * 6),
      effort: 30,
      urgency: 60,
      strategicAlignment: 85,
      networkAdvantage: clamp(25 + connectionCount * 7),
    };

    const evidence: string[] = [
      reason || `Identified as a priority target by AI analysis`,
    ];
    if (connectionCount > 0) {
      evidence.push(`You have ${connectionCount} LinkedIn connections at ${company}`);
    }
    if (insights.currentCompany) {
      evidence.push(`Career arc from ${insights.currentCompany} is relevant to this target`);
    }

    return {
      id: `co-${i}`,
      title: `Target ${company} for your next role`,
      type: "Company",
      score: weightedScore(breakdown),
      scoreBreakdown: breakdown,
      confidence: clamp(55 + connectionCount * 5),
      estimatedImpact: `Offer from ${company}`,
      estimatedEffort: "High",
      timeHorizon: "This Month",
      status: "open",
      reasoning: reason || `${company} is a strong strategic fit given your background and goal.`,
      whyNow: connectionCount > 0
        ? `You have ${connectionCount} existing connections at ${company} — insider access most applicants don't have. Activate these relationships before applying.`
        : `Your profile and goal trajectory align well with ${company}'s current growth stage.`,
      whyBetter: `Targeting companies where you have network density increases interview conversion rates by 2–3×. Applications with internal referrals are reviewed first.`,
      recommendedActions: [
        connectionCount > 0
          ? `Message your ${connectionCount} connection${connectionCount > 1 ? "s" : ""} at ${company} before submitting any application`
          : `Find and connect with 2–3 ${company} employees via LinkedIn before applying`,
        `Research ${company}'s current priorities, recent announcements, and open roles`,
        `Tailor your resume to reference language used in ${company} job descriptions`,
        `Track ${company} roles on their careers page and set up job alerts`,
      ],
      supportingEvidence: evidence,
    };
  });
}

// ─── Generator 3: Project opportunities ──────────────────────────────────────

function generateProjectOpportunities(report: ChiefOfStaffReport): Opportunity[] {
  return (report.recommendedProjects ?? []).slice(0, 4).map((item, i): Opportunity => {
    const projectName = leadingPhrase(item, 5);
    const rationale = item.includes(" — ") ? item.slice(item.indexOf(" — ") + 3).trim() : item;

    const breakdown: ScoreBreakdown = {
      impact: 85,
      likelihood: 72,
      effort: 28,
      urgency: 48,
      strategicAlignment: 90,
      networkAdvantage: 25,
    };

    return {
      id: `proj-${i}`,
      title: `Build: ${projectName}`,
      type: "Project",
      score: weightedScore(breakdown),
      scoreBreakdown: breakdown,
      confidence: 72,
      estimatedImpact: `Portfolio piece demonstrating readiness for target role`,
      estimatedEffort: "High",
      timeHorizon: "This Quarter",
      status: "open",
      reasoning: rationale,
      whyNow: `A tangible project closes the gap between "says they can do it" and "has done it." Interviewers can review it before — and during — the process.`,
      whyBetter: `A portfolio piece demonstrates capability more convincingly than any certification. It gives you a concrete story to tell in every interview.`,
      recommendedActions: [
        `Define scope: what problem does this project solve and for whom?`,
        `Set a 4-week deadline — shipping a real v1 beats a polished v0`,
        `Document the build publicly (GitHub, write-up, or short case study)`,
        `Share it with your target network once published`,
      ],
      supportingEvidence: [
        rationale,
        `Recommended by Chief of Staff analysis based on your skill profile`,
      ],
    };
  });
}

// ─── Generator 4: Skill opportunities (from blind spots) ─────────────────────

function generateSkillOpportunities(report: ChiefOfStaffReport): Opportunity[] {
  return (report.blindSpots ?? []).slice(0, 3).map((item, i): Opportunity => {
    const skillHint = leadingPhrase(item, 4);

    const breakdown: ScoreBreakdown = {
      impact: 72,
      likelihood: 82,
      effort: 38,
      urgency: 55,
      strategicAlignment: 80,
      networkAdvantage: 15,
    };

    return {
      id: `skill-${i}`,
      title: `Close skill gap: ${skillHint}`,
      type: "Skill",
      score: weightedScore(breakdown),
      scoreBreakdown: breakdown,
      confidence: 80,
      estimatedImpact: `Remove a likely veto point in interviews`,
      estimatedEffort: "Medium",
      timeHorizon: "This Quarter",
      status: "open",
      reasoning: item,
      whyNow: `Addressing gaps proactively before interviews means you control the narrative instead of being caught off-guard by them.`,
      whyBetter: `Closing this specific gap directly removes a veto point. Generic "upskilling" doesn't — targeted gap closure does.`,
      recommendedActions: [
        `Identify the 2–3 best resources for this skill (course, book, project)`,
        `Set a 30-day learning sprint with a concrete deliverable at the end`,
        `Practice applying the skill in a real or side project context`,
        `Add the skill to your LinkedIn profile once you can demonstrate it`,
      ],
      supportingEvidence: [
        item,
        `Identified as a blind spot by Chief of Staff analysis`,
      ],
    };
  });
}

// ─── Generator 5: Networking opportunities ────────────────────────────────────

function generateNetworkingOpportunities(report: ChiefOfStaffReport): Opportunity[] {
  return (report.networkStrategy ?? []).slice(0, 3).map((item, i): Opportunity => {
    const breakdown: ScoreBreakdown = {
      impact: 68,
      likelihood: 75,
      effort: 62,
      urgency: 60,
      strategicAlignment: 72,
      networkAdvantage: 65,
    };

    return {
      id: `net-${i}`,
      title: leadingPhrase(item, 8),
      type: "Networking",
      score: weightedScore(breakdown),
      scoreBreakdown: breakdown,
      confidence: 73,
      estimatedImpact: `Expand warm network in target sector`,
      estimatedEffort: "Low",
      timeHorizon: "This Month",
      status: "open",
      reasoning: item,
      whyNow: `Network relationships compound — the best time to build them is before you need them.`,
      whyBetter: `Strategic network expansion into specific clusters is more effective than broad outreach. Each targeted connection unlocks a new sub-network.`,
      recommendedActions: [
        item,
        `Set a weekly target: 3 new meaningful connections per week`,
        `Follow up within 48 hours of meeting anyone new`,
      ],
      supportingEvidence: [
        item,
        `Identified from network strategy analysis of your ${report.networkStrategy?.length ?? 0} network opportunities`,
      ],
    };
  });
}

// ─── Generator 6: Personal Brand opportunities ────────────────────────────────

function generatePersonalBrandOpportunities(
  insights: CareerInsights,
  goal: string,
): Opportunity[] {
  const breakdown: ScoreBreakdown = {
    impact: 68,
    likelihood: 82,
    effort: 55,
    urgency: 45,
    strategicAlignment: 75,
    networkAdvantage: 22,
  };

  const items: Opportunity[] = [
    {
      id: `brand-0`,
      title: `Reposition your LinkedIn profile for your target role`,
      type: "Personal Brand",
      score: weightedScore(breakdown),
      scoreBreakdown: breakdown,
      confidence: 80,
      estimatedImpact: `Increase inbound recruiter interest and profile-to-message conversion`,
      estimatedEffort: "Low",
      timeHorizon: "This Week",
      status: "open",
      reasoning: `Your LinkedIn headline is the highest-traffic surface for inbound opportunities. A repositioned profile that speaks to your goal attracts the right conversations without you initiating them.`,
      whyNow: `Every day your profile doesn't reflect your target role is a day recruiters at target companies scroll past it.`,
      whyBetter: `Profile optimization is the highest-ROI, lowest-effort move available. One afternoon of work compounds indefinitely.`,
      recommendedActions: [
        `Rewrite your headline to name your target role and one differentiating strength`,
        `Update your About section to open with your goal and trajectory`,
        `Ensure your top 3 positions have specific achievement bullets (not just responsibilities)`,
        `Add skills that are keywords in your target job descriptions`,
      ],
      supportingEvidence: [
        `Career arc: ${insights.careerProgressionSummary}`,
        `${insights.numberOfSkills} skills on profile — ensure the most relevant to your goal are listed first`,
      ],
    },
  ];

  if (insights.totalYearsExperience >= 3) {
    const b2: ScoreBreakdown = { ...breakdown, effort: 40, urgency: 38 };
    items.push({
      id: `brand-1`,
      title: `Publish a short piece demonstrating your expertise`,
      type: "Personal Brand",
      score: weightedScore(b2),
      scoreBreakdown: b2,
      confidence: 68,
      estimatedImpact: `Establish credibility and surface in recruiter searches`,
      estimatedEffort: "Medium",
      timeHorizon: "This Month",
      status: "open",
      reasoning: `Written thought leadership is one of the fastest ways to shift from "unknown applicant" to "known expert" in the eyes of hiring managers and recruiters.`,
      whyNow: `With ${insights.totalYearsExperience} years of experience, you have unique insights worth sharing — you just haven't packaged them yet.`,
      whyBetter: `Most candidates don't publish anything. A single well-reasoned post puts you in a category of one.`,
      recommendedActions: [
        `Pick one problem you've solved or pattern you've observed in your career`,
        `Write 500–800 words — shorter than you think, more impactful than you expect`,
        `Publish on LinkedIn and tag 2–3 people in your target companies`,
        `Engage genuinely with comments for 48 hours post-publish`,
      ],
      supportingEvidence: [
        `${insights.totalYearsExperience} years of professional experience = credible signal`,
        `${insights.numberOfConnections.toLocaleString()} LinkedIn connections = ready-made distribution`,
      ],
    });
  }

  return items;
}

// ─── Generator 7: Learning opportunities ─────────────────────────────────────

function generateLearningOpportunities(
  report: ChiefOfStaffReport,
  insights: CareerInsights,
): Opportunity[] {
  const breakdown: ScoreBreakdown = {
    impact: 65,
    likelihood: 85,
    effort: 35,
    urgency: 38,
    strategicAlignment: 75,
    networkAdvantage: 10,
  };

  const items: Opportunity[] = [];

  // Use extra blind spots not already used by skill opportunities
  const extraBlindSpots = (report.blindSpots ?? []).slice(3, 5);
  extraBlindSpots.forEach((item, i) => {
    items.push({
      id: `learn-${i}`,
      title: `Study: ${leadingPhrase(item, 5)}`,
      type: "Learning",
      score: weightedScore(breakdown),
      scoreBreakdown: breakdown,
      confidence: 75,
      estimatedImpact: `Build foundational knowledge required for target role`,
      estimatedEffort: "Medium",
      timeHorizon: "This Quarter",
      status: "open",
      reasoning: item,
      whyNow: `Building this knowledge now ensures you're not caught unprepared in technical interview rounds.`,
      whyBetter: `Structured learning with a deadline beats passive consumption. A 4-week sprint outperforms a year of "eventually I'll get to it."`,
      recommendedActions: [
        `Find one high-quality primary resource (book, course, or set of papers)`,
        `Commit to 1 hour per day for 3 weeks`,
        `Build a small project to apply the knowledge`,
        `Document what you learn publicly — this doubles as Personal Brand progress`,
      ],
      supportingEvidence: [item, `Identified as a knowledge gap by Chief of Staff analysis`],
    });
  });

  return items;
}

// ─── Generator 8: Interview opportunity ──────────────────────────────────────

function generateInterviewOpportunity(
  report: ChiefOfStaffReport,
  insights: CareerInsights,
): Opportunity[] {
  const topCompany = extractCompanyName((report.companiesToTarget ?? ["your target companies"])[0] ?? "your target companies");

  const breakdown: ScoreBreakdown = {
    impact: 78,
    likelihood: 80,
    effort: 42,
    urgency: 58,
    strategicAlignment: 82,
    networkAdvantage: 15,
  };

  return [
    {
      id: `interview-0`,
      title: `Prepare for interviews at ${topCompany} and peers`,
      type: "Interview",
      score: weightedScore(breakdown),
      scoreBreakdown: breakdown,
      confidence: 78,
      estimatedImpact: `Convert more interviews into offers`,
      estimatedEffort: "Medium",
      timeHorizon: "This Month",
      status: "open",
      reasoning: `Interview performance is the most direct lever between your current position and an offer. ${insights.totalYearsExperience} years of experience means you have the raw material — packaging it for interviews is a separate skill.`,
      whyNow: `Network outreach (your highest-scored opportunities) can accelerate the timeline to first-round interviews. Having a tight answer set ready means you can move fast when the window opens.`,
      whyBetter: `Most candidates wing their stories. Candidates who practice specific STAR-format answers for specific company contexts stand out immediately.`,
      recommendedActions: [
        `Prepare 5 STAR-format stories covering: impact, conflict, leadership, failure, and cross-functional work`,
        `Research ${topCompany}'s interview format and common questions (Glassdoor, Blind, prep repos)`,
        `Do 2 mock interviews with a peer or coach before submitting any applications`,
        `Prepare specific questions that show you've studied the company's current challenges`,
      ],
      supportingEvidence: [
        `Career arc: ${insights.careerProgressionSummary}`,
        `Target: ${(report.companiesToTarget ?? []).slice(0, 3).map(extractCompanyName).join(", ")}`,
      ],
    },
  ];
}

// ─── Main engine ──────────────────────────────────────────────────────────────

export interface OpportunityEngineOutput {
  opportunities: Opportunity[];
  /** The top-3 opportunities by score */
  topOpportunities: Opportunity[];
  /** Scoring algorithm metadata for developer mode */
  algorithmMeta: {
    formula: string;
    weights: Record<string, number>;
    totalGenerated: number;
  };
}

export function buildOpportunities(
  insights: CareerInsights,
  relationships: RelationshipProfile[],
  report: ChiefOfStaffReport,
  goal: string,
): OpportunityEngineOutput {
  const all: Opportunity[] = [
    ...generateRelationshipOpportunities(relationships, insights),
    ...generateCompanyOpportunities(report, insights),
    ...generateProjectOpportunities(report),
    ...generateSkillOpportunities(report),
    ...generateNetworkingOpportunities(report),
    ...generatePersonalBrandOpportunities(insights, goal),
    ...generateLearningOpportunities(report, insights),
    ...generateInterviewOpportunity(report, insights),
  ];

  // Sort by score descending, break ties by confidence
  const sorted = all.sort((a, b) =>
    b.score !== a.score ? b.score - a.score : b.confidence - a.confidence,
  );

  return {
    opportunities: sorted,
    topOpportunities: sorted.slice(0, 3),
    algorithmMeta: {
      formula:
        "score = impact×0.25 + likelihood×0.20 + effort×0.15 + urgency×0.15 + strategicAlignment×0.20 + networkAdvantage×0.05",
      weights: {
        impact: 0.25,
        likelihood: 0.20,
        effort: 0.15,
        urgency: 0.15,
        strategicAlignment: 0.20,
        networkAdvantage: 0.05,
      },
      totalGenerated: sorted.length,
    },
  };
}
