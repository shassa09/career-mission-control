/**
 * types.ts
 *
 * Shared types for the unified LinkedIn import pipeline.
 */

import type { CareerMemory } from "@/types";

/** How the user's upload was classified. */
export type ImportMethod = "zip" | "folder" | "individual" | "unknown";

/** Status of a single optional/required dataset after import. */
export type DatasetStatus = "found" | "missing" | "invalid";

/** Per-dataset summary entry shown in ImportSummary. */
export interface DatasetEntry {
  /** Display name shown to the user. */
  label: string;
  /** Whether this dataset is required or optional. */
  required: boolean;
  status: DatasetStatus;
  /** One-sentence hint about what this dataset enables (shown when missing). */
  hint?: string;
}

/** Full import summary passed to the UI after a successful parse. */
export interface ImportSummary {
  method: ImportMethod;
  datasets: DatasetEntry[];
  /** Non-fatal notices (e.g. "ZIP detected — CSV files were ignored"). */
  notices: string[];
}

/** Result returned by importLinkedIn(). */
export interface ImportResult {
  memory: CareerMemory;
  summary: ImportSummary;
}

/**
 * A normalised map from lowercase basename → raw text content.
 * All importers produce this before handing off to the parser layer.
 */
export type FileMap = Map<string, string>;
