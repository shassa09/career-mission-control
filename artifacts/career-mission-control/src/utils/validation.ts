import { MAX_FILE_SIZE_BYTES } from "@/lib/constants";

export type FileValidationResult =
  | { ok: true }
  | { ok: false; reason: string };

const ACCEPTED_MIME_TYPES = new Set([
  "application/zip",
  "application/x-zip-compressed",
  "application/pdf",
]);

const ACCEPTED_EXTENSIONS = new Set([".zip", ".pdf"]);

/**
 * Validates a File before it is uploaded. Returns ok:true or an error reason.
 */
export function validateFile(file: File): FileValidationResult {
  const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;

  if (!ACCEPTED_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      reason: `Unsupported file type "${ext}". Please upload a ZIP or PDF.`,
    };
  }

  if (!ACCEPTED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      reason: `Invalid MIME type "${file.type}".`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      reason: `File is ${mb} MB — maximum allowed is 50 MB.`,
    };
  }

  return { ok: true };
}
