---
name: Import redesign architecture
description: How the multi-format LinkedIn import pipeline is structured; what was changed and what wasn't.
---

## Rule
All LinkedIn import now goes through `src/services/import/importLinkedIn.ts`. The original `parseLinkedInZip` in `src/services/linkedin/parser.ts` is untouched and still works if called directly.

## Architecture

```
upload-card.tsx
  └── importLinkedIn(files, dropEntries, onProgress)   // services/import/importLinkedIn.ts
        ├── detectImportType(files)                     // services/import/detectImportType.ts
        ├── [zip]    extractZipToFileMap(file)          // services/import/zipImporter.ts
        ├── [folder] buildFileMapFromEntries(entries)   // services/import/folderImporter.ts
        │            buildFileMapFromList(files)
        ├── [indiv]  buildFileMapFromIndividual(files)  // services/import/individualFileImporter.ts
        └── parseFileMap(fileMap) → ImportResult
              ├── profile, positions, skills, connections (existing parsers)
              ├── education  → parseEducationCsv()     // services/linkedin/education.ts
              ├── certifications → parseCertificationsCsv()
              └── messages   → parseMessagesCsv()      // metadata only, no content
```

## Key decisions

**DataTransfer async-safety**: `DataTransferItemList` becomes stale after the drag event handler returns. upload-card.tsx extracts `FileSystemEntry[]` synchronously in `handleDrop`, then passes them to `buildFileMapFromEntries` which traverses async. Never pass `DataTransferItemList` across async boundaries.

**Why:** Browser drops entries after event; entries extracted as FileSystemEntry objects persist.

**Folder detection for drops**: `detectImportType` uses `webkitRelativePath` which is only set for `<input webkitdirectory>`. For drag-dropped folders, `entry.isDirectory` is checked instead — this happens before `detectImportType` is called in the orchestrator.

**ZIP always wins in mixed uploads**: If a ZIP and CSVs are both present, ZIP is used and a notice is shown.

## Types added to `src/types/index.ts`
- `EducationEntry`
- `CertificationEntry`  
- `MessageContact`
- `CareerMemory.education?`, `.certifications?`, `.messages?` (all optional)

## Upload card phases
`"idle" | "parsing" | "summary" | "error"`

After successful parse, shows `ImportSummary` component with dataset checklist (✓/⚪) before calling `onComplete(memory)`. The "summary" phase displays inside the same card — `home-client.tsx` is unchanged.

## IMPORT_STEPS / progress label sync
`upload-card.tsx IMPORT_STEPS` must match `onProgress({ label })` calls in `importLinkedIn.ts`:
1. "Detecting LinkedIn export"
2. "Reading career history"
3. "Parsing professional experience"
4. "Mapping career timeline"
5. "Discovering your skills"
6. "Connecting your professional network"
7. "Building Opportunity Graph"
(then "Done" is the silent completion signal, not shown in the list)
