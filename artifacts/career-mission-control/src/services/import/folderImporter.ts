/**
 * folderImporter.ts
 *
 * Builds a FileMap from a folder upload.
 *
 * Supports two paths:
 *  1. webkitdirectory input — files already have webkitRelativePath set
 *  2. Drag-and-drop folder — receives FileSystemEntry[] captured synchronously
 *     in the drag event handler before the DataTransfer becomes invalid
 */

import type { FileMap } from "./types";

/** Reads a FileSystemFileEntry as a File. */
function fileFromEntry(entry: FileSystemFileEntry): Promise<File> {
  return new Promise((resolve, reject) => entry.file(resolve, reject));
}

/** Recursively reads all files from a FileSystemDirectoryEntry. */
async function traverseDirectory(entry: FileSystemDirectoryEntry): Promise<File[]> {
  const reader = entry.createReader();
  const allEntries: FileSystemEntry[] = [];

  await new Promise<void>((resolve) => {
    function readBatch() {
      reader.readEntries((batch) => {
        if (batch.length === 0) {
          resolve();
        } else {
          allEntries.push(...batch);
          readBatch();
        }
      }, () => resolve());
    }
    readBatch();
  });

  const nested = await Promise.all(
    allEntries.map((e) =>
      e.isDirectory
        ? traverseDirectory(e as FileSystemDirectoryEntry)
        : fileFromEntry(e as FileSystemFileEntry).then((f) => [f]).catch(() => [] as File[]),
    ),
  );

  return nested.flat();
}

/**
 * Builds a FileMap from files that have webkitRelativePath set
 * (i.e. from a webkitdirectory <input>).
 */
export async function buildFileMapFromList(files: File[]): Promise<FileMap> {
  const out: FileMap = new Map();

  await Promise.all(
    files.map(async (file) => {
      const name = (file.name.split("/").pop() ?? file.name).toLowerCase();
      if (!name.endsWith(".csv") && !name.endsWith(".json")) return;
      try {
        out.set(name, await file.text());
      } catch {
        // skip unreadable files
      }
    }),
  );

  return out;
}

/**
 * Builds a FileMap by traversing FileSystemEntry[] captured synchronously
 * from a drag event (before DataTransfer goes stale).
 */
export async function buildFileMapFromEntries(entries: FileSystemEntry[]): Promise<FileMap> {
  const files: File[] = [];

  await Promise.all(
    entries.map(async (entry) => {
      if (entry.isDirectory) {
        const nested = await traverseDirectory(entry as FileSystemDirectoryEntry);
        files.push(...nested);
      } else {
        const file = await fileFromEntry(entry as FileSystemFileEntry).catch(() => null);
        if (file) files.push(file);
      }
    }),
  );

  return buildFileMapFromList(files);
}
