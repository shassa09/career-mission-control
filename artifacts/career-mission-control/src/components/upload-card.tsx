"use client";

/**
 * upload-card.tsx
 *
 * Unified LinkedIn import upload card.
 *
 * Accepts: ZIP archives · extracted folders · multiple CSV files · drag-and-drop
 *
 * Phases:
 *   idle     → drop zone + browse buttons + demo option
 *   parsing  → step-by-step progress list
 *   summary  → ImportSummary checklist + "Set your goal" CTA
 *   error    → contextual error message + retry
 *
 * IMPORT_STEPS labels must stay in sync with the onProgress labels emitted by
 * src/services/import/importLinkedIn.ts.
 */

import { useCallback, useRef, useState } from "react";
import {
  Files,
  FolderOpen,
  FolderArchive,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Play,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { importLinkedIn } from "@/services/import";
import { ImportSummary } from "@/components/ImportSummary";
import type { ImportResult } from "@/services/import";
import type { CareerMemory } from "@/types";

// ─── Constants ────────────────────────────────────────────────────────────────

/**
 * Must match the progress labels emitted in importLinkedIn.ts exactly.
 * "Done" is intentionally excluded — it's a silent completion signal.
 */
const IMPORT_STEPS = [
  "Detecting LinkedIn export",
  "Reading career history",
  "Parsing professional experience",
  "Mapping career timeline",
  "Discovering your skills",
  "Connecting your professional network",
  "Building Opportunity Graph",
] as const;

// ─── Types ────────────────────────────────────────────────────────────────────

type Phase = "idle" | "parsing" | "summary" | "error";

interface State {
  phase: Phase;
  currentStep: string;
  pct: number;
  completedSteps: Set<string>;
  error: string | null;
  fileLabel: string;
  isDragging: boolean;
  importResult: ImportResult | null;
}

const INITIAL_STATE: State = {
  phase: "idle",
  currentStep: "",
  pct: 0,
  completedSteps: new Set(),
  error: null,
  fileLabel: "",
  isDragging: false,
  importResult: null,
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface UploadCardProps {
  onComplete: (memory: CareerMemory) => void;
  onDemo?: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function UploadCard({ onComplete, onDemo }: UploadCardProps) {
  const [state, setState] = useState<State>(INITIAL_STATE);

  // Two hidden inputs — one for multi-file, one for folder (webkitdirectory)
  const filesInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  // ── File processing ──────────────────────────────────────────────────────

  const processFiles = useCallback(
    async (files: File[], dropEntries: FileSystemEntry[] | null) => {
      if (files.length === 0 && (!dropEntries || dropEntries.length === 0)) return;

      const fileLabel =
        files.length === 1
          ? files[0].name
          : files.length > 1
            ? `${files.length} files selected`
            : dropEntries?.length === 1
              ? "1 folder"
              : "folder";

      setState({
        ...INITIAL_STATE,
        phase: "parsing",
        fileLabel,
        currentStep: IMPORT_STEPS[0],
        completedSteps: new Set(),
      });

      try {
        const result = await importLinkedIn(files, dropEntries, ({ label, pct }) => {
          if (label === "Done") return;
          setState((prev) => {
            const completedSteps = new Set(prev.completedSteps);
            if (prev.currentStep && prev.currentStep !== label) {
              completedSteps.add(prev.currentStep);
            }
            return { ...prev, currentStep: label, pct, completedSteps };
          });
        });

        setState((prev) => ({ ...prev, phase: "summary", importResult: result }));
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "An unexpected error occurred.";
        setState((s) => ({ ...s, phase: "error", error: message }));
      }
    },
    [],
  );

  // ── Drag handlers ────────────────────────────────────────────────────────

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setState((s) => ({ ...s, isDragging: true }));
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setState((s) => ({ ...s, isDragging: false }));
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setState((s) => ({ ...s, isDragging: false }));

      const files = Array.from(e.dataTransfer.files);

      // Capture FileSystemEntry objects synchronously before DataTransfer goes stale
      const entries: FileSystemEntry[] = [];
      if (e.dataTransfer.items) {
        for (let i = 0; i < e.dataTransfer.items.length; i++) {
          const entry = e.dataTransfer.items[i].webkitGetAsEntry?.();
          if (entry) entries.push(entry);
        }
      }

      processFiles(files, entries.length > 0 ? entries : null);
    },
    [processFiles],
  );

  // ── Input change handlers ────────────────────────────────────────────────

  const handleFilesInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (files.length > 0) processFiles(files, null);
      e.target.value = "";
    },
    [processFiles],
  );

  const handleFolderInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (files.length > 0) processFiles(files, null);
      e.target.value = "";
    },
    [processFiles],
  );

  const handleReset = () => setState(INITIAL_STATE);

  const handleContinue = () => {
    if (state.importResult) onComplete(state.importResult.memory);
  };

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div
      className="animate-fade-in-up w-full max-w-[440px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c0c14] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
      style={{ animationDelay: "160ms" }}
    >
      {/* Hidden file inputs */}
      <input
        ref={filesInputRef}
        type="file"
        accept="*/*"
        multiple
        className="sr-only"
        onChange={handleFilesInput}
        aria-label="Select LinkedIn export files"
      />
      <input
        ref={folderInputRef}
        type="file"
        // @ts-expect-error — webkitdirectory is not in the TS DOM types
        webkitdirectory=""
        multiple
        className="sr-only"
        onChange={handleFolderInput}
        aria-label="Select LinkedIn export folder"
      />

      {/* Card header */}
      <div className="border-b border-white/[0.06] px-6 pb-5 pt-6">
        <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-700">
          Step 01
        </p>
        <h2 className="mt-1 text-base font-semibold text-white">
          Import LinkedIn Data
        </h2>
        <p className="mt-1 text-sm text-zinc-600">
          Parsed locally in your browser. Nothing is uploaded or stored.
        </p>
      </div>

      {/* Body */}
      <div className="px-6 pt-5">
        {state.phase === "parsing" ? (
          <ParseProgress
            steps={IMPORT_STEPS}
            currentStep={state.currentStep}
            completedSteps={state.completedSteps}
            pct={state.pct}
          />
        ) : state.phase === "summary" && state.importResult ? (
          <ImportSummary
            summary={state.importResult.summary}
            onContinue={handleContinue}
          />
        ) : state.phase === "error" ? (
          <ErrorDisplay message={state.error!} onRetry={handleReset} />
        ) : (
          <DropZone
            isDragging={state.isDragging}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onBrowseFiles={() => filesInputRef.current?.click()}
            onBrowseFolder={() => folderInputRef.current?.click()}
          />
        )}
      </div>

      {/* Format hints — only in idle state */}
      {state.phase === "idle" && (
        <div className="px-6 pt-4">
          <div className="grid grid-cols-3 gap-2">
            <FormatChip
              icon={<FolderArchive className="h-3.5 w-3.5" strokeWidth={1.5} />}
              label="ZIP archive"
            />
            <FormatChip
              icon={<FolderOpen className="h-3.5 w-3.5" strokeWidth={1.5} />}
              label="Folder"
            />
            <FormatChip
              icon={<Files className="h-3.5 w-3.5" strokeWidth={1.5} />}
              label="CSV files"
            />
          </div>
        </div>
      )}

      {/* Footer CTA */}
      <div className="px-6 pb-6 pt-4">
        {state.phase === "idle" ? (
          <>
            <Button
              size="lg"
              onClick={() => filesInputRef.current?.click()}
              className="w-full"
            >
              <UploadCloud className="h-4 w-4" strokeWidth={1.5} />
              Import LinkedIn Data
            </Button>
            <p className="mt-3 text-center text-xs text-zinc-700">
              ZIP archive · extracted folder · multiple CSV files
            </p>

            {onDemo && (
              <>
                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-white/[0.04]" />
                  <span className="text-[10px] uppercase tracking-widest text-zinc-800">
                    or
                  </span>
                  <div className="h-px flex-1 bg-white/[0.04]" />
                </div>
                <button
                  onClick={onDemo}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] py-3 text-sm text-zinc-500 transition-all hover:border-violet-500/30 hover:bg-violet-500/[0.04] hover:text-zinc-300 active:scale-[0.99]"
                >
                  <Play className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Try Demo — No LinkedIn archive required
                </button>
              </>
            )}
          </>
        ) : state.phase === "parsing" ? (
          <div className="flex items-center justify-between text-xs text-zinc-700">
            <span className="truncate">{state.fileLabel}</span>
            <span className="ml-2 shrink-0 font-mono tabular-nums">{state.pct}%</span>
          </div>
        ) : state.phase === "error" ? (
          <Button
            size="lg"
            variant="outline"
            className="w-full"
            onClick={handleReset}
          >
            Try again
          </Button>
        ) : null}
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function FormatChip({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1.5 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2">
      <span className="text-zinc-600">{icon}</span>
      <span className="truncate text-xs text-zinc-600">{label}</span>
    </div>
  );
}

function DropZone({
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  onBrowseFiles,
  onBrowseFolder,
}: {
  isDragging: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onBrowseFiles: () => void;
  onBrowseFolder: () => void;
}) {
  return (
    <div className="space-y-2">
      {/* Main drop zone */}
      <button
        type="button"
        onClick={onBrowseFiles}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={cn(
          "flex w-full cursor-pointer flex-col items-center justify-center gap-3",
          "rounded-xl border border-dashed px-6 py-9 text-center",
          "transition-colors duration-150",
          isDragging
            ? "border-violet-500/50 bg-violet-500/[0.05]"
            : "border-white/[0.09] bg-white/[0.02] hover:border-white/[0.16] hover:bg-white/[0.03]",
        )}
        aria-label="Drop zone — click to browse or drag your LinkedIn export here"
      >
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-150",
            isDragging
              ? "border-violet-500/30 bg-violet-500/10"
              : "border-white/[0.07] bg-white/[0.03]",
          )}
        >
          <UploadCloud
            className={cn(
              "h-5 w-5 transition-colors duration-150",
              isDragging ? "text-violet-400" : "text-zinc-600",
            )}
            strokeWidth={1.5}
          />
        </div>
        <div>
          <p className="text-sm font-medium text-zinc-400">
            {isDragging ? "Drop to import" : "Drop your LinkedIn export here"}
          </p>
          <p className="mt-0.5 text-xs text-zinc-700">
            ZIP · folder · CSV files&nbsp;&nbsp;·&nbsp;&nbsp;
            <span className="text-zinc-500 underline underline-offset-2">
              click to browse
            </span>
          </p>
        </div>
      </button>

      {/* Folder picker shortcut */}
      <button
        type="button"
        onClick={onBrowseFolder}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.05] bg-white/[0.02] py-2.5 text-xs text-zinc-600 transition-colors hover:border-white/[0.09] hover:text-zinc-400"
      >
        <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
        Select a folder instead
      </button>
    </div>
  );
}

function ParseProgress({
  steps,
  currentStep,
  completedSteps,
  pct,
}: {
  steps: readonly string[];
  currentStep: string;
  completedSteps: Set<string>;
  pct: number;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-4">
      <p className="mb-4 text-xs text-zinc-600">
        Importing your LinkedIn data…
      </p>
      <ul className="space-y-2.5" role="list" aria-label="Import progress">
        {steps.map((step) => {
          const isDone = completedSteps.has(step);
          const isCurrent = step === currentStep && !isDone;
          const isPending = !isDone && !isCurrent;

          return (
            <li key={step} className="flex items-center gap-3">
              <span
                className="flex h-4 w-4 shrink-0 items-center justify-center"
                aria-hidden="true"
              >
                {isDone ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" strokeWidth={2} />
                ) : isCurrent ? (
                  <Loader2 className="h-4 w-4 animate-spin text-violet-400" strokeWidth={2} />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-800" />
                )}
              </span>
              <span
                className={cn(
                  "text-sm transition-colors duration-200",
                  isDone && "text-zinc-600",
                  isCurrent && "font-medium text-white",
                  isPending && "text-zinc-800",
                )}
              >
                {step}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Progress bar */}
      <div className="mt-4 h-px w-full overflow-hidden rounded-full bg-white/[0.05]">
        <div
          className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}

function ErrorDisplay({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-xl border border-red-500/15 bg-red-500/[0.04] p-4">
      <div className="flex gap-3">
        <AlertCircle
          className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="text-sm font-medium text-red-300">Import failed</p>
          <p className="mt-1 text-xs leading-relaxed text-red-400/70">{message}</p>
        </div>
      </div>
    </div>
  );
}
