/**
 * datasetValidator.ts
 *
 * Pre-parse checks for individual CSV files.
 * Validates filename recognition, file type, and basic parseability (non-empty,
 * has a header row). Does NOT validate semantic content — that's the parser's job.
 */

/** Datasets we can parse, keyed by recognised lowercase basename. */
const SUPPORTED_DATASETS: Record<string, string> = {
  "profile.csv": "Profile",
  "positions.csv": "Positions",
  "experience.csv": "Positions",
  "connections.csv": "Connections",
  "skills.csv": "Skills",
  "education.csv": "Education",
  "certifications.csv": "Certifications",
  "messages.csv": "Messages",
};

export interface ValidationResult {
  valid: boolean;
  datasetName?: string; // e.g. "Connections"
  error?: string;
}

function basename(file: File): string {
  return (file.name.split("/").pop() ?? file.name).toLowerCase();
}

/**
 * Validates a single file synchronously (size/type) then async (content).
 * Returns a ValidationResult for each file.
 */
export async function validateFile(file: File): Promise<ValidationResult> {
  const name = basename(file);

  // Must be CSV or JSON
  if (!name.endsWith(".csv") && !name.endsWith(".json")) {
    return { valid: false, error: `"${file.name}" is not a supported file type (CSV or JSON required).` };
  }

  // Must be a known LinkedIn export file
  const datasetName = SUPPORTED_DATASETS[name];
  if (!datasetName) {
    return {
      valid: false,
      error: `"${file.name}" is not a recognised LinkedIn export file. Supported files: ${Object.keys(SUPPORTED_DATASETS).join(", ")}.`,
    };
  }

  // Must not be empty
  if (file.size === 0) {
    return { valid: false, error: `"${file.name}" is empty.` };
  }

  // Read first 4KB to check for a header row
  try {
    const sample = await file.slice(0, 4096).text();
    const firstLine = sample.split("\n")[0]?.trim();
    if (!firstLine || firstLine.length === 0) {
      return { valid: false, error: `"${file.name}" appears to have no header row.` };
    }
  } catch {
    return { valid: false, error: `"${file.name}" could not be read — it may be corrupted.` };
  }

  return { valid: true, datasetName };
}

/**
 * Validates a batch of files. Returns two lists: accepted and rejected.
 * Duplicate basenames are also flagged (first occurrence wins).
 */
export async function validateFiles(files: File[]): Promise<{
  accepted: { file: File; datasetName: string }[];
  rejected: { file: File; reason: string }[];
  duplicates: string[];
}> {
  const seen = new Map<string, boolean>();
  const accepted: { file: File; datasetName: string }[] = [];
  const rejected: { file: File; reason: string }[] = [];
  const duplicates: string[] = [];

  for (const file of files) {
    const name = (file.name.split("/").pop() ?? file.name).toLowerCase();

    if (seen.has(name)) {
      duplicates.push(file.name);
      continue;
    }
    seen.set(name, true);

    const result = await validateFile(file);
    if (result.valid && result.datasetName) {
      accepted.push({ file, datasetName: result.datasetName });
    } else {
      rejected.push({ file, reason: result.error ?? "Unknown validation error." });
    }
  }

  return { accepted, rejected, duplicates };
}
