/**
 * parser.ts
 *
 * Public entry point for the LinkedIn data pipeline.
 *
 * Responsibility: extract the uploaded ZIP in memory, route each CSV file to
 * its specialist parser, then hand off to buildCareerMemory.
 *
 * Nothing is written to disk. All processing is in-memory, in the browser.
 *
 * Progress labels are deliberately written as user-facing reasoning,
 * not technical descriptions. They must stay in sync with PARSE_STEPS
 * in upload-card.tsx.
 */

import JSZip from "jszip";
import type { CareerMemory } from "@/types";
import { parseProfileCsv, parsePositionsCsv } from "./profile";
import { parseConnectionsCsv } from "./connections";
import { parseSkillsCsv } from "./skills";
import { buildCareerMemory } from "./careerMemory";

// ─── Progress reporting ───────────────────────────────────────────────────────

export interface ParseProgress {
  /** Short label shown in the UI step list. */
  label: string;
  /** 0–100 completion percentage (used for an optional progress bar). */
  pct: number;
}

export type OnProgress = (progress: ParseProgress) => void;

// ─── Internal helpers ─────────────────────────────────────────────────────────

/**
 * Extracts all CSV files from the ZIP archive and returns a map of
 * lowercase basename → raw text content.
 */
async function extractCsvFiles(file: File): Promise<Map<string, string>> {
  const zip = await JSZip.loadAsync(file);
  const out = new Map<string, string>();

  await Promise.all(
    Object.entries(zip.files).map(async ([path, entry]) => {
      if (entry.dir) return;
      const basename = (path.split("/").pop() ?? path).toLowerCase();
      if (!basename.endsWith(".csv")) return;
      out.set(basename, await entry.async("text"));
    }),
  );

  return out;
}

/** Looks up a file by trying a list of candidate basenames. */
function get(files: Map<string, string>, ...candidates: string[]): string | undefined {
  for (const name of candidates) {
    const content = files.get(name.toLowerCase());
    if (content !== undefined) return content;
  }
  return undefined;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Parses a LinkedIn data-export ZIP file and returns a CareerMemory.
 *
 * @param file       - The ZIP File selected or dropped by the user.
 * @param onProgress - Optional callback for UI progress updates.
 */
export async function parseLinkedInZip(
  file: File,
  onProgress: OnProgress = () => {},
): Promise<CareerMemory> {
  onProgress({ label: "Importing career history", pct: 5 });
  const files = await extractCsvFiles(file);

  onProgress({ label: "Parsing professional experience", pct: 25 });
  const profileCsv = get(files, "profile.csv");
  const profile = profileCsv ? parseProfileCsv(profileCsv) : null;

  onProgress({ label: "Mapping career timeline", pct: 45 });
  const positionsCsv = get(files, "positions.csv", "experience.csv");
  const positions = positionsCsv ? parsePositionsCsv(positionsCsv) : [];

  onProgress({ label: "Discovering your skills", pct: 60 });
  const skillsCsv = get(files, "skills.csv");
  const skills = skillsCsv ? parseSkillsCsv(skillsCsv) : [];

  onProgress({ label: "Loading your network", pct: 75 });
  const connectionsCsv = get(files, "connections.csv");
  const connections = connectionsCsv ? parseConnectionsCsv(connectionsCsv) : [];

  onProgress({ label: "Building opportunity graph", pct: 90 });
  const memory = buildCareerMemory({ profile, positions, skills, connections });

  onProgress({ label: "Done", pct: 100 });
  return memory;
}
