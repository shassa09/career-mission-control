// ─── Career Memory ────────────────────────────────────────────────────────────
// The primary in-memory data structure produced after parsing a LinkedIn export.
// All agents in Phase 3 will read from and write back to this structure.

export interface ConnectionRecord {
  name: string;
  company: string;
  title: string;
  /** "Connected On" date string from LinkedIn CSV, e.g. "01 Jan 2022". Optional — older archives may omit it. */
  connectedOn?: string;
}

/**
 * A single work position with raw date strings preserved from the LinkedIn CSV.
 * Date strings are in LinkedIn format e.g. "Jan 2020" or "2020-01".
 */
export interface PositionEntry {
  title: string;
  company: string;
  startDate: string;
  endDate: string;   // empty string when isCurrent is true
  isCurrent: boolean;
}

// ─── Extended dataset types (optional LinkedIn exports) ───────────────────────

export interface EducationEntry {
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
}

export interface CertificationEntry {
  name: string;
  issuer: string;
  issuedAt: string;
  expiresAt: string;
  licenseNumber: string;
}

/** Message metadata — participant contact info only, no message content. */
export interface MessageContact {
  participant: string;
  lastMessageAt: string;
  messageCount: number;
}

export interface CareerMemory {
  /** Full name parsed from Profile.csv */
  name: string;
  /** Current professional headline */
  headline: string;
  /** Geographic location */
  location: string;
  /** LinkedIn "About" / summary text */
  summary: string;
  /** Industry from Profile.csv */
  industry: string;
  /** Full ordered position list (newest first), with raw date strings */
  positions: PositionEntry[];
  /** Ordered list of unique employers (newest first) */
  companies: string[];
  /** Ordered list of unique job titles held (newest first) */
  jobTitles: string[];
  /** Skills from Skills.csv */
  skills: string[];
  /** Parsed connections from Connections.csv */
  connections: ConnectionRecord[];
  /** Education history from Education.csv (optional) */
  education?: EducationEntry[];
  /** Certifications from Certifications.csv (optional) */
  certifications?: CertificationEntry[];
  /** Message metadata from Messages.csv — no message content (optional) */
  messages?: MessageContact[];
}

// ─── Upload ───────────────────────────────────────────────────────────────────

export type FileKind = "linkedin-zip" | "resume-pdf" | "portfolio-pdf";

export interface UploadedFile {
  id: string;
  name: string;
  kind: FileKind;
  sizeBytes: number;
  uploadedAt: Date;
}

// ─── LinkedIn Profile (internal — used by the linkedin service) ───────────────

export interface LinkedInProfile {
  name: string;
  headline: string;
  summary: string;
  location: string;
  connections: number;
  positions: WorkExperience[];
  education: Education[];
  skills: string[];
  certifications: Certification[];
}

export interface WorkExperience {
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  description?: string;
  isCurrent: boolean;
}

export interface Education {
  school: string;
  degree?: string;
  field?: string;
  startDate?: string;
  endDate?: string;
}

export interface Certification {
  name: string;
  issuer: string;
  issuedAt?: string;
}

// ─── Job targeting ────────────────────────────────────────────────────────────

export interface TargetRole {
  title: string;
  seniorityLevel: SeniorityLevel;
  industries: string[];
  locations: string[];
  remote: boolean;
  salaryMin?: number;
  salaryMax?: number;
}

export type SeniorityLevel =
  | "intern"
  | "entry"
  | "mid"
  | "senior"
  | "staff"
  | "principal"
  | "director"
  | "vp"
  | "c-suite";

// ─── Agent outputs ────────────────────────────────────────────────────────────

export interface CareerAnalysis {
  strengths: string[];
  gaps: string[];
  positioningStatement: string;
  targetRoles: TargetRole[];
  readinessScore: number;
}

export interface ActionPlan {
  weeklyGoals: WeeklyGoal[];
  immediateActions: string[];
  longTermMilestones: Milestone[];
}

export interface WeeklyGoal {
  week: number;
  focus: string;
  tasks: string[];
}

export interface Milestone {
  title: string;
  targetDate: string;
  successCriteria: string;
}

export interface Contact {
  name: string;
  title: string;
  company: string;
  linkedInUrl?: string;
  warmth: "cold" | "warm" | "hot";
  lastTouched?: string;
  notes?: string;
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  location: string;
  remote: boolean;
  url: string;
  postedAt: string;
  matchScore: number;
  keyRequirements: string[];
  missingSkills: string[];
}
