export const APP_NAME = "Career Mission Control" as const;
export const APP_TAGLINE = "Your AI Chief of Staff for Getting Hired." as const;

export const SUPPORTED_FILE_TYPES = [
  {
    label: "LinkedIn Export ZIP",
    extensions: [".zip"],
    mimeTypes: ["application/zip", "application/x-zip-compressed"],
  },
  {
    label: "Resume PDF",
    extensions: [".pdf"],
    mimeTypes: ["application/pdf"],
  },
  {
    label: "Portfolio PDF",
    extensions: [".pdf"],
    mimeTypes: ["application/pdf"],
  },
] as const;

export const MAX_FILE_SIZE_MB = 50;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
