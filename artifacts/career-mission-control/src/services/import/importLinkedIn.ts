/**
 * importLinkedIn.ts
 *
 * Unified import orchestrator for all LinkedIn export formats.
 *
 * Responsibility:
 *  1. Detect what the user uploaded (ZIP / folder / individual CSVs)
 *  2. Route to the right file extractor to get a FileMap
 *  3. Parse every dataset from the FileMap
 *  4. Build a CareerMemory and ImportSummary
 *  5. Return an ImportResult
 *
 * The rest of the application only sees CareerMemory — it doesn't care
 * how the data was imported.
 *
 * Progress labels emitted here must stay in sync with IMPORT_STEPS in
 * upload-card.tsx.
 */

import type {
  CareerMemory,
  EducationEntry,
  CertificationEntry,
  MessageContact,
} from "@/types";
import { parseProfileCsv, parsePositionsCsv } from "@/services/linkedin/profile";
import { parseConnectionsCsv } from "@/services/linkedin/connections";
import { parseSkillsCsv } from "@/services/linkedin/skills";
import { parseEducationCsv } from "@/services/linkedin/education";
import { parseCertificationsCsv } from "@/services/linkedin/certifications";
import { parseMessagesCsv } from "@/services/linkedin/messages";
import { buildCareerMemory } from "@/services/linkedin/careerMemory";
import { detectImportType, extractZipFiles } from "./detectImportType";
import { extractZipToFileMap } from "./zipImporter";
import { buildFileMapFromList, buildFileMapFromEntries } from "./folderImporter";
import { buildFileMapFromIndividual } from "./individualFileImporter";
import type { FileMap, ImportMethod, ImportResult, ImportSummary, DatasetEntry } from "./types";
import type { OnProgress } from "@/services/linkedin/parser";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function get(files: FileMap, ...candidates: string[]): string | undefined {
  for (const name of candidates) {
    const content = files.get(name.toLowerCase());
    if (content !== undefined) return content;
  }
  return undefined;
}

function makeDataset(
  label: string,
  required: boolean,
  found: boolean,
  hint?: string,
): DatasetEntry {
  return {
    label,
    required,
    status: found ? "found" : "missing",
    hint: !found ? hint : undefined,
  };
}

// ─── Core parser (FileMap → CareerMemory + ImportSummary) ─────────────────────

async function parseFileMap(
  fileMap: FileMap,
  method: ImportMethod,
  notices: string[],
  onProgress: OnProgress,
): Promise<ImportResult> {
  onProgress({ label: "Reading career history", pct: 15 });
  const profileCsv = get(fileMap, "profile.csv");
  const profile = profileCsv ? parseProfileCsv(profileCsv) : null;

  onProgress({ label: "Parsing professional experience", pct: 30 });
  const positionsCsv = get(fileMap, "positions.csv", "experience.csv");
  const positions = positionsCsv ? parsePositionsCsv(positionsCsv) : [];

  onProgress({ label: "Mapping career timeline", pct: 45 });
  const educationCsv = get(fileMap, "education.csv");
  const education: EducationEntry[] = educationCsv ? parseEducationCsv(educationCsv) : [];

  const certificationsCsv = get(fileMap, "certifications.csv");
  const certifications: CertificationEntry[] = certificationsCsv
    ? parseCertificationsCsv(certificationsCsv)
    : [];

  onProgress({ label: "Discovering your skills", pct: 60 });
  const skillsCsv = get(fileMap, "skills.csv");
  const skills = skillsCsv ? parseSkillsCsv(skillsCsv) : [];

  onProgress({ label: "Connecting your professional network", pct: 75 });
  const connectionsCsv = get(fileMap, "connections.csv");
  const connections = connectionsCsv ? parseConnectionsCsv(connectionsCsv) : [];

  const messagesCsv = get(fileMap, "messages.csv");
  const messages: MessageContact[] = messagesCsv ? parseMessagesCsv(messagesCsv) : [];

  onProgress({ label: "Building Opportunity Graph", pct: 90 });
  const memory: CareerMemory = buildCareerMemory({
    profile,
    positions,
    skills,
    connections,
    education,
    certifications,
    messages,
  });

  // ── Build summary ──────────────────────────────────────────────────────────
  const datasets: DatasetEntry[] = [
    makeDataset("Profile", true, !!profileCsv),
    makeDataset("Positions", true, !!positionsCsv),
    makeDataset("Connections", true, !!connectionsCsv),
    makeDataset("Skills", false, !!skillsCsv, "Skills data improves opportunity scoring accuracy."),
    makeDataset("Education", false, !!educationCsv, "Education history enriches your Chief of Staff briefing."),
    makeDataset("Certifications", false, !!certificationsCsv, "Certifications can surface specialised opportunities."),
    makeDataset("Messages", false, !!messagesCsv, "Message metadata strengthens relationship strength scores."),
  ];

  const summary: ImportSummary = { method, datasets, notices };

  onProgress({ label: "Done", pct: 100 });
  return { memory, summary };
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Unified LinkedIn importer. Accepts any combination of Files the user
 * selected or dropped, detects the format, and returns an ImportResult.
 *
 * @param files        - Files from an <input> or DataTransfer.files
 * @param dropEntries  - FileSystemEntry[] captured synchronously from a drag
 *                       event (before DataTransfer becomes stale). Pass null
 *                       when triggered from an <input> element.
 * @param onProgress   - Progress callback (same contract as parser.ts OnProgress)
 */
export async function importLinkedIn(
  files: File[],
  dropEntries: FileSystemEntry[] | null,
  onProgress: OnProgress = () => {},
): Promise<ImportResult> {
  onProgress({ label: "Detecting LinkedIn export", pct: 5 });

  // When there are drop entries and any is a directory → treat as folder drop
  const hasDroppedFolder = dropEntries?.some((e) => e.isDirectory) ?? false;

  const method = hasDroppedFolder ? "folder" : detectImportType(files);
  const notices: string[] = [];

  let fileMap: FileMap;

  if (method === "zip") {
    // ZIP wins even in mixed uploads — extract only the first ZIP
    const zipFiles = extractZipFiles(files);
    if (files.length > zipFiles.length) {
      notices.push("ZIP archive detected — other files were ignored.");
    }
    fileMap = await extractZipToFileMap(zipFiles[0]);

  } else if (method === "folder") {
    if (dropEntries && dropEntries.length > 0) {
      fileMap = await buildFileMapFromEntries(dropEntries);
    } else {
      fileMap = await buildFileMapFromList(files);
    }

  } else if (method === "individual") {
    const result = await buildFileMapFromIndividual(files);
    fileMap = result.fileMap;
    notices.push(...result.notices);

  } else {
    // Provide contextual error messages instead of generic rejections
    const isSingleCsv = files.length === 1 && files[0].name.toLowerCase().endsWith(".csv");
    const isSingleFile = files.length === 1;

    let hint: string;
    if (isSingleCsv) {
      hint = `"${files[0].name}" looks like a LinkedIn export file. Select all your LinkedIn CSV files at once, or upload the full ZIP archive.`;
    } else if (isSingleFile && files[0].name.toLowerCase().endsWith(".zip")) {
      hint = "This ZIP file doesn't appear to contain LinkedIn export data.";
    } else {
      hint =
        "Upload your LinkedIn ZIP archive, an extracted LinkedIn export folder, or select multiple LinkedIn CSV files at once.";
    }
    throw new Error(hint);
  }

  if (fileMap.size === 0) {
    throw new Error(
      "No supported LinkedIn files were found. Make sure you're uploading a LinkedIn data export — ZIP archive, extracted folder, or LinkedIn CSV files.",
    );
  }

  return parseFileMap(fileMap, method, notices, onProgress);
}
