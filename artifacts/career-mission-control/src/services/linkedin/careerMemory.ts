/**
 * careerMemory.ts
 *
 * Builds a CareerMemory object from the individually parsed LinkedIn CSV data.
 *
 * This is the aggregation layer: it deduplicates values, derives secondary
 * fields (companies from positions, jobTitles from positions), and produces
 * the clean, structured CareerMemory that the rest of the app consumes.
 *
 * Keeps AI-specific enrichment out of scope — that belongs in the agents layer.
 */

import type {
  CareerMemory,
  ConnectionRecord,
  PositionEntry,
  EducationEntry,
  CertificationEntry,
  MessageContact,
} from "@/types";
import type { ProfileData, PositionData } from "./profile";

export interface ParsedLinkedInData {
  profile: ProfileData | null;
  positions: PositionData[];
  skills: string[];
  connections: ConnectionRecord[];
  /** Optional — populated when Education.csv is available */
  education?: EducationEntry[];
  /** Optional — populated when Certifications.csv is available */
  certifications?: CertificationEntry[];
  /** Optional — populated when Messages.csv is available (metadata only) */
  messages?: MessageContact[];
}

/** Returns unique non-empty strings preserving order of first occurrence. */
function unique(values: string[]): string[] {
  const seen = new Set<string>();
  return values.filter((v) => {
    const key = v.trim().toLowerCase();
    if (!v.trim() || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Assembles a CareerMemory from the raw parsed CSV data.
 * All fields degrade gracefully: missing source files result in empty arrays
 * or empty strings rather than errors.
 */
export function buildCareerMemory(data: ParsedLinkedInData): CareerMemory {
  const { profile, positions, skills, connections, education, certifications, messages } = data;

  // ── Identity ───────────────────────────────────────────────────────────────
  const firstName = profile?.firstName ?? "";
  const lastName = profile?.lastName ?? "";
  const name =
    [firstName, lastName].filter(Boolean).join(" ").trim() || "Unknown";

  // ── Career history ─────────────────────────────────────────────────────────
  const positionEntries: PositionEntry[] = positions.map((p) => ({
    title: p.title,
    company: p.company,
    startDate: p.startDate,
    endDate: p.endDate,
    isCurrent: p.isCurrent,
  }));

  const companies = unique(positions.map((p) => p.company).filter(Boolean));
  const jobTitles = unique(positions.map((p) => p.title).filter(Boolean));

  return {
    name,
    headline: profile?.headline ?? "",
    location: profile?.location ?? "",
    summary: profile?.summary ?? "",
    industry: profile?.industry ?? "",
    positions: positionEntries,
    companies,
    jobTitles,
    skills,
    connections,
    // Optional datasets — undefined when not supplied
    ...(education !== undefined && { education }),
    ...(certifications !== undefined && { certifications }),
    ...(messages !== undefined && { messages }),
  };
}
