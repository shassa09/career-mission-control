/**
 * education.ts
 *
 * Parses Education.csv from a LinkedIn export.
 *
 * LinkedIn's Education.csv format (as of 2024):
 * School Name,Start Date,End Date,Notes,Degree Name,Activities
 */

import type { EducationEntry } from "@/types";
export type { EducationEntry };

function parseLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

export function parseEducationCsv(csv: string): EducationEntry[] {
  const lines = csv.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];

  const headers = parseLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));

  const idx = {
    school: headers.findIndex((h) => h.includes("school") || h.includes("institution")),
    start: headers.findIndex((h) => h.includes("start")),
    end: headers.findIndex((h) => h.includes("end")),
    degree: headers.findIndex((h) => h.includes("degree")),
    field: headers.findIndex((h) => h.includes("field") || h.includes("activities") || h.includes("notes")),
  };

  const entries: EducationEntry[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseLine(lines[i]);
    const school = idx.school >= 0 ? (cols[idx.school] ?? "").trim() : "";
    if (!school) continue;

    entries.push({
      school,
      degree: idx.degree >= 0 ? (cols[idx.degree] ?? "").trim() : "",
      field: idx.field >= 0 ? (cols[idx.field] ?? "").trim() : "",
      startDate: idx.start >= 0 ? (cols[idx.start] ?? "").trim() : "",
      endDate: idx.end >= 0 ? (cols[idx.end] ?? "").trim() : "",
    });
  }

  return entries;
}
