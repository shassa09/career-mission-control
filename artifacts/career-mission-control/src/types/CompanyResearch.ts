/**
 * CompanyResearch.ts
 *
 * Output type for one company's You.com research result.
 * Produced by services/you/research.ts and returned from /api/research.
 */

export type CompanyResearchStatus = "loading" | "done" | "error";

export interface ResearchHit {
  title: string;
  url: string;
  description: string;
  snippets: string[];
}

export interface CompanyResearch {
  company: string;
  status: CompanyResearchStatus;
  hits: ResearchHit[];
  error?: string;
}
