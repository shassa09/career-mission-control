/**
 * certifications.ts
 *
 * Parses Certifications.csv from a LinkedIn export.
 *
 * LinkedIn's Certifications.csv format (as of 2024):
 * Name,Url,Authority,Started On,Finished On,License Number,Associated With
 */

import type { CertificationEntry } from "@/types";
export type { CertificationEntry };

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

export function parseCertificationsCsv(csv: string): CertificationEntry[] {
  const lines = csv.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];

  const headers = parseLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));

  const idx = {
    name: headers.findIndex((h) => h === "name"),
    authority: headers.findIndex((h) => h.includes("authority") || h.includes("issuer")),
    started: headers.findIndex((h) => h.includes("started") || h.includes("issued")),
    finished: headers.findIndex((h) => h.includes("finished") || h.includes("expires")),
    license: headers.findIndex((h) => h.includes("license")),
  };

  const entries: CertificationEntry[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseLine(lines[i]);
    const name = idx.name >= 0 ? (cols[idx.name] ?? "").trim() : "";
    if (!name) continue;

    entries.push({
      name,
      issuer: idx.authority >= 0 ? (cols[idx.authority] ?? "").trim() : "",
      issuedAt: idx.started >= 0 ? (cols[idx.started] ?? "").trim() : "",
      expiresAt: idx.finished >= 0 ? (cols[idx.finished] ?? "").trim() : "",
      licenseNumber: idx.license >= 0 ? (cols[idx.license] ?? "").trim() : "",
    });
  }

  return entries;
}
