/**
 * connections.ts
 *
 * Parses Connections.csv from a LinkedIn data export.
 *
 * LinkedIn's Connections.csv is quirky:
 *   - Newer exports prepend 1–3 metadata lines before the CSV header
 *     (e.g. "Notes: <number>" or blank lines).
 *   - Column names have varied across export versions.
 *   - Email addresses are usually blank for privacy.
 *
 * This parser finds the real header row dynamically and normalises fields.
 */

import Papa from "papaparse";
import type { ConnectionRecord } from "@/types";

type Row = Record<string, string>;

/** Case-insensitive field lookup with multiple fallback key names. */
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
 * LinkedIn sometimes prepends note/metadata lines before the real CSV header.
 * This function scans for the first line that looks like a CSV header
 * containing "First Name" or "Name", and strips everything above it.
 */
function stripLinkedInPreamble(csv: string): string {
  const lines = csv.split("\n");
  const headerIdx = lines.findIndex((line) => {
    const lower = line.toLowerCase();
    return (
      lower.includes("first name") ||
      lower.includes("firstname") ||
      lower.includes('"first name"')
    );
  });
  // If a proper header was found below the first line, slice from there
  return headerIdx > 0 ? lines.slice(headerIdx).join("\n") : csv;
}

/**
 * Parses Connections.csv and returns a list of ConnectionRecord objects.
 * Rows missing both first and last name are silently dropped.
 */
export function parseConnectionsCsv(csv: string): ConnectionRecord[] {
  const cleaned = stripLinkedInPreamble(csv);

  const result = Papa.parse<Row>(cleaned, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  return result.data
    .map((row): ConnectionRecord => {
      const firstName = pick(row, "First Name", "first_name", "firstname");
      const lastName = pick(row, "Last Name", "last_name", "lastname");
      const name = [firstName, lastName].filter(Boolean).join(" ").trim();

      return {
        name,
        company: pick(row, "Company", "company", "organization", "employer"),
        title: pick(
          row,
          "Position",
          "position",
          "title",
          "job title",
          "role",
          "current role",
        ),
        connectedOn: pick(row, "Connected On", "connected_on", "connectedon", "connection date") || undefined,
      };
    })
    .filter((c) => c.name.length > 0);
}
