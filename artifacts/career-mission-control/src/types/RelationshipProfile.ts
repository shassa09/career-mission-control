/**
 * RelationshipProfile.ts
 *
 * A fully-scored relationship derived from one LinkedIn connection.
 * Built by services/relationships/relationshipEngine.ts — entirely deterministic,
 * no external APIs.
 */

export type RelationshipType =
  | "Recruiter"
  | "Hiring Manager"
  | "Founder"
  | "Product Leader"
  | "Engineer"
  | "Investor"
  | "Former Coworker"
  | "Mentor"
  | "Classmate"
  | "Peer"
  | "Other";

export interface RelationshipProfile {
  /** Unique stable identifier (derived from name). */
  id: string;
  name: string;
  /** Professional headline — set to title as best available proxy. */
  headline: string;
  company: string;
  title: string;
  /** Geographic location — not available in connections CSV; empty string. */
  location: string;
  /** Raw date string from LinkedIn "Connected On" field. */
  connectionDate: string;
  /**
   * Most recent interaction date. Defaults to connectionDate since LinkedIn
   * archive does not include message timestamps in this version.
   */
  lastInteractionDate: string;
  /** Companies the user and this person both worked at. */
  sharedCompanies: string[];
  /** Skills the user and this person share. Empty — connections CSV has no skill data. */
  sharedSkills: string[];
  /** Number of messages exchanged. Always 0 — no messages data in this version. */
  messageCount: number;
  /** Estimated mutual connections. Always 0 — cannot compute from CSV alone. */
  mutualConnections: number;
  /** 0–100 score reflecting how strong the existing relationship appears to be. */
  strengthScore: number;
  /** 0–100 score reflecting how valuable this relationship could be for career advancement. */
  opportunityScore: number;
  /** Inferred relationship type based on title and shared history. */
  relationshipType: RelationshipType;
  /** Auto-generated sentence explaining why this person is valuable. */
  notes: string;
}
