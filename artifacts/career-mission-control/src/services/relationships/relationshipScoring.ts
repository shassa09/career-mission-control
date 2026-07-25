/**
 * relationshipScoring.ts
 *
 * Pure, deterministic scoring functions for RelationshipProfiles.
 * No side effects. No external APIs. No randomness.
 *
 * Strength Score (0–100):
 *   How strong does the existing relationship appear?
 *   Factors: connection recency, shared employer history, data completeness.
 *
 * Opportunity Score (0–100):
 *   How valuable could this relationship be for career advancement?
 *   Factors: seniority, company relevance, relationship type, strength.
 */

import type { RelationshipType } from "@/types/RelationshipProfile";
import type { CareerInsights } from "@/types/CareerInsights";

// ─── Date utilities ───────────────────────────────────────────────────────────

/**
 * Parse a variety of LinkedIn date string formats into a Date.
 * Handles: "01 Jan 2022", "2022-01-01", "January 1, 2022", and native JS-parseable strings.
 */
export function parseConnectionDate(str: string): Date | null {
  if (!str?.trim()) return null;

  // ISO: "2022-01-01"
  if (/^\d{4}-\d{2}-\d{2}$/.test(str.trim())) {
    const d = new Date(str.trim() + "T00:00:00");
    return isNaN(d.getTime()) ? null : d;
  }

  // "01 Jan 2022" or "1 Jan 2022"
  const ddMmmYyyy = str.trim().match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (ddMmmYyyy) {
    const d = new Date(`${ddMmmYyyy[2]} ${ddMmmYyyy[1]}, ${ddMmmYyyy[3]}`);
    return isNaN(d.getTime()) ? null : d;
  }

  // Fallback — native JS parsing (handles "January 1, 2022" etc.)
  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
}

/** Returns whole months between a date and now. */
function monthsAgo(date: Date): number {
  const now = new Date();
  return (
    (now.getFullYear() - date.getFullYear()) * 12 +
    (now.getMonth() - date.getMonth())
  );
}

// ─── Relationship type inference ──────────────────────────────────────────────

const RECRUITER_KEYWORDS = [
  "recruiter", "recruiting", "talent", "ta ", "sourcer", "staffing",
  "human resources", "hr ", "people ops", "people operations",
];
const FOUNDER_KEYWORDS = [
  "founder", "co-founder", "cofounder", "chief executive", "ceo",
  "chief technology", "cto", "chief operating", "coo",
];
const INVESTOR_KEYWORDS = [
  "investor", "venture", " vc ", "general partner", "managing director",
  "angel investor", "limited partner", "investment partner",
];
const PRODUCT_KEYWORDS = [
  "product manager", " pm ", "head of product", "vp product",
  "vp of product", "director of product", "chief product", "cpo",
  "product lead", "product director",
];
const HIRING_MANAGER_KEYWORDS = [
  "engineering manager", "em,", "director of engineering",
  "vp engineering", "vp of engineering", "head of engineering",
  "engineering director", "director of software", "vp of software",
  "head of software", "director of technology", "vp technology",
];
const ENGINEER_KEYWORDS = [
  "engineer", "developer", "swe", "software", "sre", "devops",
  "full stack", "fullstack", "backend", "frontend", "data scientist",
  "machine learning", "ml engineer", "ai engineer", "platform",
  "infrastructure", "architect",
];
const MENTOR_KEYWORDS = ["advisor", "coach", "mentor", "executive coach"];
const CLASSMATE_KEYWORDS = [
  "student", "graduate", "phd", "mba", "bachelor", "master",
];
const CLASSMATE_COMPANY_KEYWORDS = [
  "university", "college", "institute", "school", "academy",
];

function matchesAny(text: string, keywords: string[]): boolean {
  const lower = ` ${text.toLowerCase()} `;
  return keywords.some((k) => lower.includes(k));
}

export function inferRelationshipType(
  title: string,
  company: string,
  userCompanies: string[],
): RelationshipType {
  const t = title.toLowerCase();
  const c = company.toLowerCase();

  if (matchesAny(t, RECRUITER_KEYWORDS)) return "Recruiter";
  if (matchesAny(t, FOUNDER_KEYWORDS)) return "Founder";
  if (matchesAny(t, INVESTOR_KEYWORDS)) return "Investor";
  if (matchesAny(t, HIRING_MANAGER_KEYWORDS)) return "Hiring Manager";
  if (matchesAny(t, PRODUCT_KEYWORDS)) return "Product Leader";
  if (matchesAny(t, MENTOR_KEYWORDS)) return "Mentor";
  if (matchesAny(t, CLASSMATE_KEYWORDS) || matchesAny(c, CLASSMATE_COMPANY_KEYWORDS))
    return "Classmate";

  // Former coworker — their company matches one of the user's past employers
  if (
    company &&
    userCompanies.some(
      (uc) => uc.toLowerCase() === c && c.length > 0,
    )
  )
    return "Former Coworker";

  if (matchesAny(t, ENGINEER_KEYWORDS)) return "Engineer";

  return "Peer";
}

// ─── Seniority detection ──────────────────────────────────────────────────────

const SENIORITY_MAP: { keywords: string[]; points: number }[] = [
  { keywords: ["chief", "ceo", "cto", "coo", "cpo", "cfo", "president"], points: 30 },
  { keywords: ["vp ", "vice president", "svp", "evp", "partner"], points: 27 },
  { keywords: ["director"], points: 23 },
  { keywords: ["head of", "principal", "staff engineer", "distinguished"], points: 20 },
  { keywords: ["senior manager", "engineering manager", "group manager"], points: 17 },
  { keywords: ["manager", "lead", "senior", "sr."], points: 13 },
  { keywords: ["engineer", "developer", "designer", "analyst", "specialist"], points: 8 },
];

export function seniorityPoints(title: string): number {
  const lower = title.toLowerCase();
  for (const { keywords, points } of SENIORITY_MAP) {
    if (keywords.some((k) => lower.includes(k))) return points;
  }
  return 5; // default for unknown titles
}

// ─── Strength Score ───────────────────────────────────────────────────────────

/**
 * Compute strength score (0–100).
 * Reflects how established / warm the existing relationship appears.
 *
 * Breakdown (total 100):
 *   Recency (0–40):    How recently was the connection established?
 *   Shared company (0–30): Do they share an employer with the user?
 *   Has title (0–15):   Is a professional title known?
 *   Has company (0–15): Is a current company known?
 */
export function computeStrengthScore(
  connectedOn: string | undefined,
  company: string,
  sharedCompanies: string[],
): number {
  let score = 0;

  // Recency
  if (connectedOn) {
    const date = parseConnectionDate(connectedOn);
    if (date) {
      const months = monthsAgo(date);
      if (months < 6) score += 40;
      else if (months < 12) score += 33;
      else if (months < 24) score += 24;
      else if (months < 48) score += 14;
      else score += 6;
    } else {
      score += 12; // date string present but unparseable
    }
  } else {
    score += 15; // no date — neutral assumption
  }

  // Shared employer
  if (sharedCompanies.length > 0) score += 30;

  // Data completeness
  if (company?.trim()) score += 15;

  // We always have a name (filtered upstream), so no points for name
  // Title completeness gives partial points above via seniorityPoints but is not
  // double-counted here; only absence of company/title matters.
  score += 15; // has title (we only build profiles for connections that have at least a name)

  return Math.min(100, score);
}

// ─── Opportunity Score ────────────────────────────────────────────────────────

/**
 * Compute opportunity score (0–100).
 * Reflects how valuable this relationship could be for career advancement.
 *
 * Breakdown (total ~100):
 *   Company relevance (0–30): Is their company in the user's top network?
 *   Seniority (0–30):         How senior is this person?
 *   Relationship type (0–25): Recruiter/HM/Founder score highest.
 *   Strength carry-over (0–15): Higher strength boosts opportunity.
 */
export function computeOpportunityScore(
  company: string,
  title: string,
  relationshipType: RelationshipType,
  strengthScore: number,
  insights: CareerInsights,
): number {
  let score = 0;

  // Company relevance
  if (company) {
    const topNames = insights.topNetworkCompanies.map((c) =>
      c.company.toLowerCase(),
    );
    const idx = topNames.indexOf(company.toLowerCase());
    if (idx === 0) score += 30;
    else if (idx <= 2) score += 26;
    else if (idx <= 5) score += 22;
    else if (idx <= 9) score += 18;
    else if (idx <= 19) score += 12;
    else score += 6; // has a company, just not in top network
  }

  // Seniority
  score += seniorityPoints(title);

  // Relationship type relevance
  const typeScores: Record<RelationshipType, number> = {
    Recruiter: 25,
    "Hiring Manager": 25,
    Founder: 22,
    Investor: 20,
    "Product Leader": 16,
    "Former Coworker": 15,
    Mentor: 14,
    Engineer: 10,
    Classmate: 8,
    Peer: 6,
    Other: 4,
  };
  score += typeScores[relationshipType] ?? 4;

  // Strength carry-over
  score += Math.round(strengthScore * 0.15);

  return Math.min(100, score);
}

// ─── Shared companies ─────────────────────────────────────────────────────────

/** Returns companies in both `connectionCompany` and the user's employer history. */
export function findSharedCompanies(
  connectionCompany: string,
  userCompanies: string[],
): string[] {
  if (!connectionCompany?.trim()) return [];
  const co = connectionCompany.toLowerCase().trim();
  return userCompanies.filter((uc) => uc.toLowerCase().trim() === co);
}
