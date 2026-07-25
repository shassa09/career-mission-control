/**
 * LinkedIn service public API
 *
 * Consumers should import from this barrel only. Internal module boundaries
 * (profile.ts, connections.ts, skills.ts, careerMemory.ts) are not part of the
 * public contract and may be reorganised without notice.
 */

export { parseLinkedInZip } from "./parser";
export type { ParseProgress, OnProgress } from "./parser";

// Re-export types that agents and UI components may need directly
export type { ProfileData, PositionData } from "./profile";
export type { ParsedLinkedInData } from "./careerMemory";

// Optional dataset parsers
export { parseEducationCsv } from "./education";
export { parseCertificationsCsv } from "./certifications";
export { parseMessagesCsv } from "./messages";
