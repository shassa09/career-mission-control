/**
 * detectImportType.ts
 *
 * Inspects a File[] and returns the import method that best describes it.
 * Priority: zip > folder > individual > unknown.
 */

import type { ImportMethod } from "./types";

/** Lowercase basenames that identify LinkedIn export files. */
const KNOWN_LINKEDIN_FILES = new Set([
  "profile.csv",
  "positions.csv",
  "experience.csv",
  "connections.csv",
  "skills.csv",
  "education.csv",
  "certifications.csv",
  "messages.csv",
]);

function basename(file: File): string {
  return (file.name.split("/").pop() ?? file.name).toLowerCase();
}

/**
 * Detect what the user uploaded.
 *
 * Returns:
 *  "zip"        — at least one .zip file present (ZIP wins even in mixed uploads)
 *  "folder"     — files carry webkitRelativePath (browser folder upload/drop)
 *  "individual" — all files are .csv/.json and at least one is a known LinkedIn file
 *  "unknown"    — none of the above
 */
export function detectImportType(files: File[]): ImportMethod {
  if (files.length === 0) return "unknown";

  // ZIP wins regardless of what else was selected
  if (files.some((f) => basename(f).endsWith(".zip"))) return "zip";

  // Folder: browser sets webkitRelativePath on files from a directory pick/drop
  if (files.some((f) => f.webkitRelativePath && f.webkitRelativePath.includes("/"))) {
    return "folder";
  }

  // Individual: all files are CSV/JSON and at least one is recognisable
  const allCsvOrJson = files.every((f) => {
    const name = basename(f);
    return name.endsWith(".csv") || name.endsWith(".json");
  });
  const hasKnownFile = files.some((f) => KNOWN_LINKEDIN_FILES.has(basename(f)));

  if (allCsvOrJson && hasKnownFile) return "individual";

  return "unknown";
}

/** Returns only the ZIP file(s) from a mixed selection. */
export function extractZipFiles(files: File[]): File[] {
  return files.filter((f) => basename(f).endsWith(".zip"));
}
