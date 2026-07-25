/**
 * profile.ts
 *
 * Parses Profile.csv and Positions.csv from a LinkedIn data export.
 * Written defensively: tries multiple column-name variants produced by
 * different LinkedIn export versions and skips empty / malformed rows.
 */

import Papa from "papaparse";

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

function parseRows(csv: string): Row[] {
  const result = Papa.parse<Row>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });
  return result.data;
}

// ─── Profile ──────────────────────────────────────────────────────────────────

export interface ProfileData {
  firstName: string;
  lastName: string;
  headline: string;
  summary: string;
  location: string;
  industry: string;
}

/**
 * Parses Profile.csv into a ProfileData object.
 * Returns null if the CSV is empty or unrecognisable.
 */
export function parseProfileCsv(csv: string): ProfileData | null {
  const rows = parseRows(csv);
  if (rows.length === 0) return null;

  const row = rows[0]; // Profile.csv is always a single-row file

  return {
    firstName: pick(row, "First Name", "first_name", "firstname", "given name"),
    lastName: pick(row, "Last Name", "last_name", "lastname", "surname", "family name"),
    headline: pick(row, "Headline", "headline", "professional headline"),
    summary: pick(row, "Summary", "summary", "about", "bio"),
    location: pick(
      row,
      "Geo Location",
      "geo location",
      "geolocation",
      "location",
      "city",
      "country",
    ),
    industry: pick(row, "Industry", "industry", "sector"),
  };
}

// ─── Positions ────────────────────────────────────────────────────────────────

export interface PositionData {
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  isCurrent: boolean;
}

/**
 * Parses Positions.csv (or Experience.csv in older exports) into an ordered
 * list of work experiences. Rows without both a title and company are skipped.
 */
export function parsePositionsCsv(csv: string): PositionData[] {
  const rows = parseRows(csv);

  return rows
    .map((row): PositionData => {
      const endDate = pick(row, "Finished On", "finished on", "end date", "end_date", "to date");
      return {
        title: pick(row, "Title", "title", "job title", "position", "role"),
        company: pick(
          row,
          "Company Name",
          "company name",
          "company",
          "employer",
          "organization",
        ),
        location: pick(row, "Location", "location", "city"),
        startDate: pick(
          row,
          "Started On",
          "started on",
          "start date",
          "start_date",
          "from date",
        ),
        endDate,
        description: pick(row, "Description", "description", "summary", "details"),
        isCurrent: !endDate || endDate.trim() === "",
      };
    })
    .filter((p) => p.title || p.company);
}
