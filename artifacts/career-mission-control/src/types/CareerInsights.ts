/**
 * CareerInsights.ts
 *
 * Output type for the deterministic career analysis engine.
 * Produced by services/career/careerInsights.ts from a CareerMemory.
 * No AI, no external APIs — everything is calculated from the uploaded data.
 */

export interface NetworkCompany {
  company: string;
  count: number;
}

export interface NetworkTitle {
  title: string;
  count: number;
}

export interface IndustryCount {
  industry: string;
  count: number;
}

export interface TimelineEntry {
  title: string;
  company: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  /** Duration in years, rounded to 1 decimal. Null when dates are unavailable. */
  durationYears: number | null;
}

export interface CareerInsights {
  // ── Core stats ────────────────────────────────────────────────────────────
  /** Best-estimate total years of professional experience. */
  totalYearsExperience: number;
  currentCompany: string | null;
  previousCompanies: string[];
  numberOfCompanies: number;
  numberOfSkills: number;
  numberOfConnections: number;
  /** Company with the most connections in the user's network. */
  largestNetworkCompany: string | null;
  /** Human-readable career arc e.g. "IC → Senior → Lead → Director". */
  careerProgressionSummary: string;

  // ── Network analysis ──────────────────────────────────────────────────────
  /** Top 10 companies by connection count. */
  topNetworkCompanies: NetworkCompany[];
  /** Top 10 job titles by connection count. */
  topNetworkTitles: NetworkTitle[];
  /** Most common inferred industries across connections. */
  mostCommonIndustries: IndustryCount[];

  // ── Career timeline ───────────────────────────────────────────────────────
  careerTimeline: TimelineEntry[];

  // ── Deterministic insights ────────────────────────────────────────────────
  /** Ready-to-display insight sentences, calculated purely from data. */
  interestingFindings: string[];
}
