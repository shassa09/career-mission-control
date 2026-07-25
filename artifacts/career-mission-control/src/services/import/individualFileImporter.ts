/**
 * individualFileImporter.ts
 *
 * Builds a FileMap from a list of individually selected LinkedIn CSV files.
 * Validates each file before reading and collects notices for duplicates or
 * unrecognised files.
 */

import type { FileMap } from "./types";
import { validateFiles } from "./datasetValidator";

export interface IndividualImportResult {
  fileMap: FileMap;
  notices: string[];
}

/**
 * Validates and reads a flat list of CSV files into a FileMap.
 * Skips duplicates (first occurrence wins) and unsupported files.
 * Returns the FileMap plus any non-fatal notices.
 */
export async function buildFileMapFromIndividual(
  files: File[],
): Promise<IndividualImportResult> {
  const notices: string[] = [];
  const { accepted, rejected, duplicates } = await validateFiles(files);

  if (duplicates.length > 0) {
    notices.push(
      `Duplicate files were ignored: ${duplicates.join(", ")}.`,
    );
  }

  if (rejected.length > 0) {
    const names = rejected.map((r) => r.file.name);
    notices.push(
      `Unrecognised or invalid files were skipped: ${names.join(", ")}.`,
    );
  }

  const fileMap: FileMap = new Map();

  await Promise.all(
    accepted.map(async ({ file }) => {
      const name = (file.name.split("/").pop() ?? file.name).toLowerCase();
      try {
        fileMap.set(name, await file.text());
      } catch {
        notices.push(`"${file.name}" could not be read and was skipped.`);
      }
    }),
  );

  return { fileMap, notices };
}
