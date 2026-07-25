/**
 * careerInsights.ts
 *
 * Deterministic career analysis engine.
 *
 * Input:  CareerMemory  (parsed from LinkedIn export, in-browser)
 * Output: CareerInsights
 *
 * No AI. No external APIs. No randomness.
 * Every value is calculated directly from the data in CareerMemory.
 */

import type { CareerMemory } from "@/types";
import type {
  CareerInsights,
  NetworkCompany,
  NetworkTitle,
  IndustryCount,
  TimelineEntry,
} from "@/types/CareerInsights";

// ─── Date utilities ───────────────────────────────────────────────────────────

/**
 * Parses LinkedIn date strings into a Date.
 * Handles "Jan 2020", "January 2020", and "2020-01" formats.
 */
function parseLinkedInDate(raw: string): Date | null {
  if (!raw?.trim()) return null;

  // "Jan 2020" / "January 2020"
  const wordy = raw.match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (wordy) {
    const d = new Date(`${wordy[1]} 1, ${wordy[2]}`);
    if (!isNaN(d.getTime())) return d;
  }

  // "2020-01"
  const iso = raw.match(/^(\d{4})-(\d{2})$/);
  if (iso) {
    return new Date(parseInt(iso[1]), parseInt(iso[2]) - 1, 1);
  }

  return null;
}

function yearsBetween(a: Date, b: Date): number {
  return Math.abs(b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
}

// ─── Frequency helpers ────────────────────────────────────────────────────────

function topN<T>(
  items: T[],
  keyFn: (item: T) => string,
  n: number,
): Array<{ key: string; count: number }> {
  const freq = new Map<string, number>();
  for (const item of items) {
    const k = keyFn(item)?.trim();
    if (!k) continue;
    freq.set(k, (freq.get(k) ?? 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([key, count]) => ({ key, count }));
}

// ─── Industry inference ───────────────────────────────────────────────────────

/**
 * Maps job title keywords to broad industry buckets.
 * Checked in order — first match wins.
 */
const INDUSTRY_MAP: Array<{ industry: string; keywords: string[] }> = [
  { industry: "Data & AI", keywords: ["data scientist", "machine learning", "ml engineer", "ai engineer", "data engineer", "analytics engineer", "nlp"] },
  { industry: "Engineering", keywords: ["software engineer", "software developer", "swe", "backend", "frontend", "fullstack", "devops", "sre", "platform engineer", "infrastructure", "programmer", "developer"] },
  { industry: "Product", keywords: ["product manager", "product owner", "product lead", "head of product", "vp of product", "chief product"] },
  { industry: "Design", keywords: ["designer", "ux ", "ui ", "user experience", "visual design", "product design", "creative director"] },
  { industry: "Sales", keywords: ["account executive", "ae ", "sales ", "business development", "bdr", "sdr", "account manager"] },
  { industry: "Marketing", keywords: ["marketing", "growth", "brand", "content", "seo", "demand gen", "communications"] },
  { industry: "Finance", keywords: ["finance", "banking", "investment", "trader", "quant", "financial analyst", "controller", "accountant", "cfp", "cfa"] },
  { industry: "Operations", keywords: ["operations", " ops", "chief of staff", "program manager", "project manager", "supply chain", "logistics"] },
  { industry: "People & HR", keywords: ["recruiter", "talent", "human resources", "hr ", "people ops", "people partner"] },
  { industry: "Leadership", keywords: ["cto", "ceo", "coo", "cpo", "ciso", "chief ", "vp ", "vice president", "president", "director", "managing director"] },
  { industry: "Research", keywords: ["researcher", "research scientist", "scientist", "phd", "professor", "postdoc"] },
  { industry: "Consulting", keywords: ["consultant", "consulting", "advisor", "advisory", "strategist"] },
];

function inferIndustry(title: string): string | null {
  const lower = title.toLowerCase();
  for (const { industry, keywords } of INDUSTRY_MAP) {
    if (keywords.some((kw) => lower.includes(kw))) return industry;
  }
  return null;
}

// ─── Career progression ───────────────────────────────────────────────────────

type SeniorityBucket =
  | "Intern / Junior"
  | "Individual Contributor"
  | "Senior IC"
  | "Lead / Staff"
  | "Manager"
  | "Director"
  | "VP"
  | "C-Suite";

function seniorityOf(title: string): SeniorityBucket {
  const t = title.toLowerCase();
  if (["cto", "ceo", "coo", "cpo", "ciso", "chief "].some((k) => t.includes(k))) return "C-Suite";
  if (["vp ", "vice president", " vp"].some((k) => t.includes(k))) return "VP";
  if (t.includes("director") || t.includes("managing director")) return "Director";
  if (["staff ", "principal ", "distinguished"].some((k) => t.includes(k))) return "Lead / Staff";
  if (["head of", " lead", "lead ", "manager", "manager,"].some((k) => t.includes(k))) return "Manager";
  if (t.includes("senior") || t.startsWith("sr ") || t.includes(" sr ")) return "Senior IC";
  if (["intern", "junior", "jr ", "associate ", "entry"].some((k) => t.includes(k))) return "Intern / Junior";
  return "Individual Contributor";
}

function buildProgressionSummary(titlesNewestFirst: string[]): string {
  if (titlesNewestFirst.length === 0) return "—";

  // oldest → newest
  const buckets = [...titlesNewestFirst]
    .reverse()
    .map(seniorityOf);

  // deduplicate consecutive duplicates
  const stages: SeniorityBucket[] = [];
  for (const b of buckets) {
    if (stages[stages.length - 1] !== b) stages.push(b);
  }

  if (stages.length === 1) return stages[0];
  return stages.join(" → ");
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function analyseCareer(memory: CareerMemory): CareerInsights {
  const now = new Date();

  // ── Career timeline ────────────────────────────────────────────────────────
  const careerTimeline: TimelineEntry[] = memory.positions.map((p) => {
    const start = parseLinkedInDate(p.startDate);
    const end = p.isCurrent ? now : parseLinkedInDate(p.endDate);
    const durationYears =
      start && end
        ? Math.round(yearsBetween(start, end) * 10) / 10
        : null;
    return {
      title: p.title,
      company: p.company,
      startDate: p.startDate,
      endDate: p.isCurrent ? null : p.endDate || null,
      isCurrent: p.isCurrent,
      durationYears,
    };
  });

  // ── Total years of experience ──────────────────────────────────────────────
  let totalYearsExperience = 0;
  const parsedStarts = memory.positions
    .map((p) => parseLinkedInDate(p.startDate))
    .filter((d): d is Date => d !== null);

  if (parsedStarts.length > 0) {
    const earliest = new Date(Math.min(...parsedStarts.map((d) => d.getTime())));
    totalYearsExperience = Math.round(yearsBetween(earliest, now));
  } else {
    // Heuristic when no dates: 2 years per company
    totalYearsExperience = memory.companies.length * 2;
  }

  // ── Company history ────────────────────────────────────────────────────────
  const currentCompany = memory.companies[0] ?? null;
  const previousCompanies = memory.companies.slice(1);

  // ── Network — top companies ────────────────────────────────────────────────
  const topNetworkCompanies: NetworkCompany[] = topN(
    memory.connections,
    (c) => c.company,
    10,
  ).map(({ key, count }) => ({ company: key, count }));

  // ── Network — top titles ───────────────────────────────────────────────────
  const topNetworkTitles: NetworkTitle[] = topN(
    memory.connections,
    (c) => c.title,
    10,
  ).map(({ key, count }) => ({ title: key, count }));

  // ── Industries ─────────────────────────────────────────────────────────────
  const industryFreq = new Map<string, number>();
  for (const conn of memory.connections) {
    const ind = inferIndustry(conn.title ?? "");
    if (ind) industryFreq.set(ind, (industryFreq.get(ind) ?? 0) + 1);
  }
  const mostCommonIndustries: IndustryCount[] = [...industryFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([industry, count]) => ({ industry, count }));

  const largestNetworkCompany = topNetworkCompanies[0]?.company ?? null;

  // ── Career progression ─────────────────────────────────────────────────────
  const careerProgressionSummary = buildProgressionSummary(memory.jobTitles);

  // ── Interesting findings ───────────────────────────────────────────────────
  const findings: string[] = [];

  // 1. Largest network hub
  if (topNetworkCompanies[0]) {
    const { company, count } = topNetworkCompanies[0];
    findings.push(
      `You know ${count.toLocaleString()} ${count === 1 ? "person" : "people"} at ${company}.`,
    );
  }

  // 2. Dominant industry
  if (mostCommonIndustries[0]) {
    const { industry, count } = mostCommonIndustries[0];
    findings.push(
      `${count.toLocaleString()} of your connections work in ${industry}.`,
    );
  }

  // 3. Network breadth
  const uniqueNetworkCompanies = new Set(
    memory.connections.map((c) => c.company?.trim()).filter(Boolean),
  ).size;
  if (uniqueNetworkCompanies > 0) {
    findings.push(
      `Your network spans ${uniqueNetworkCompanies.toLocaleString()} unique companies.`,
    );
  }

  // 4. Leadership density
  const leadershipKeywords = ["director", "vp", "vice president", "head of", "chief", "cto", "cpo", "ceo", "coo", "president"];
  const leaderCount = memory.connections.filter((c) => {
    const t = (c.title ?? "").toLowerCase();
    return leadershipKeywords.some((k) => t.includes(k));
  }).length;
  if (leaderCount > 0 && memory.connections.length > 0) {
    const pct = Math.round((leaderCount / memory.connections.length) * 100);
    findings.push(
      `${pct}% of your network holds Director-level or above titles (${leaderCount.toLocaleString()} people).`,
    );
  }

  // 5. Most common title
  if (topNetworkTitles[0]) {
    const { title, count } = topNetworkTitles[0];
    findings.push(
      `"${title}" is the most common title in your network, appearing ${count.toLocaleString()} times.`,
    );
  }

  // 6. Years of experience
  if (totalYearsExperience > 0) {
    findings.push(
      `You have approximately ${totalYearsExperience} year${totalYearsExperience === 1 ? "" : "s"} of professional experience.`,
    );
  }

  // 7. Top 3 hubs
  if (topNetworkCompanies.length >= 3) {
    const [a, b, c] = topNetworkCompanies;
    findings.push(
      `Your top 3 network hubs are ${a.company}, ${b.company}, and ${c.company}.`,
    );
  }

  // 8. Skills count
  if (memory.skills.length > 0) {
    findings.push(
      `Your profile lists ${memory.skills.length} skills across your career.`,
    );
  }

  return {
    totalYearsExperience,
    currentCompany,
    previousCompanies,
    numberOfCompanies: memory.companies.length,
    numberOfSkills: memory.skills.length,
    numberOfConnections: memory.connections.length,
    largestNetworkCompany,
    careerProgressionSummary,
    topNetworkCompanies,
    topNetworkTitles,
    mostCommonIndustries,
    careerTimeline,
    interestingFindings: findings,
  };
}
