/**
 * zipImporter.ts
 *
 * Extracts all CSV files from a LinkedIn ZIP archive into a FileMap.
 * This is a thin extraction layer — all semantic parsing happens downstream.
 */

import JSZip from "jszip";
import type { FileMap } from "./types";

/**
 * Loads a ZIP file and returns a FileMap of lowercase basename → text content
 * for every CSV file found inside.
 */
export async function extractZipToFileMap(file: File): Promise<FileMap> {
  const zip = await JSZip.loadAsync(file);
  const out: FileMap = new Map();

  await Promise.all(
    Object.entries(zip.files).map(async ([path, entry]) => {
      if (entry.dir) return;
      const basename = (path.split("/").pop() ?? path).toLowerCase();
      if (!basename.endsWith(".csv") && !basename.endsWith(".json")) return;
      out.set(basename, await entry.async("text"));
    }),
  );

  return out;
}
