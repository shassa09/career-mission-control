/**
 * skills.ts
 *
 * Parses Skills.csv from a LinkedIn data export.
 *
 * LinkedIn's Skills.csv is the simplest export file — typically a single
 * "Name" column containing one skill per row. Some older exports use
 * slightly different column names.
 */

import Papa from "papaparse";

type Row = Record<string, string>;

/** Returns the first non-empty value from the row matching any candidate key. */
function pick(row: Row, ...candidates: string[]): string {
  for (const key of candidates) {
    const match = Object.keys(row).find(
      (k) => k.trim().toLowerCase() === key.toLowerCase(),
    );
    if (match !== undefined) {
      const val = row[match]?.trim();
      if (val) return val;
    }
  }
  return "";
}

/**
 * Parses Skills.csv and returns a deduplicated, ordered list of skill names.
 * Empty rows and duplicate entries (case-insensitive) are silently dropped.
 */
export function parseSkillsCsv(csv: string): string[] {
  const result = Papa.parse<Row>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  const seen = new Set<string>();
  const skills: string[] = [];

  for (const row of result.data) {
    const name = pick(row, "Name", "name", "skill", "skill name", "Skill Name");
    if (!name) continue;

    const key = name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      skills.push(name);
    }
  }

  return skills;
}
