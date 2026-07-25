"use client";

/**
 * ImportSummary.tsx
 *
 * Displays a post-parse checklist of which LinkedIn datasets were found,
 * with optional hints for missing optional datasets explaining what they enable.
 */

import { CheckCircle2, Circle, AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ImportSummary as ImportSummaryType } from "@/services/import";
import type { DatasetEntry } from "@/services/import";

const METHOD_LABEL: Record<string, string> = {
  zip: "LinkedIn ZIP archive",
  folder: "LinkedIn export folder",
  individual: "Individual LinkedIn CSV files",
  unknown: "LinkedIn export",
};

function DatasetRow({ entry }: { entry: DatasetEntry }) {
  const isFound = entry.status === "found";
  const isInvalid = entry.status === "invalid";

  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
        {isFound ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" strokeWidth={2} />
        ) : isInvalid ? (
          <AlertCircle className="h-4 w-4 text-amber-500" strokeWidth={2} />
        ) : (
          <Circle className="h-4 w-4 text-zinc-700" strokeWidth={1.5} />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-sm",
              isFound ? "text-zinc-300" : "text-zinc-600",
            )}
          >
            {entry.label}
          </span>
          {!entry.required && !isFound && (
            <span className="rounded-full bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-zinc-700">
              optional
            </span>
          )}
        </div>
        {entry.hint && !isFound && (
          <p className="mt-0.5 text-xs leading-relaxed text-zinc-700">{entry.hint}</p>
        )}
      </div>
    </li>
  );
}

interface ImportSummaryProps {
  summary: ImportSummaryType;
  onContinue: () => void;
}

export function ImportSummary({ summary, onContinue }: ImportSummaryProps) {
  const foundCount = summary.datasets.filter((d) => d.status === "found").length;
  const requiredMissing = summary.datasets.filter(
    (d) => d.required && d.status !== "found",
  );

  const isBlocked = requiredMissing.length > 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-4">
        <div className="mb-1 flex items-center justify-between">
          <p className="text-sm font-medium text-white">
            {isBlocked ? "Import incomplete" : "Import complete"}
          </p>
          <span className="font-mono text-xs text-zinc-600">
            {foundCount}/{summary.datasets.length} datasets
          </span>
        </div>
        <p className="mb-4 text-xs text-zinc-600">
          Detected via {METHOD_LABEL[summary.method] ?? "LinkedIn export"}
        </p>

        <ul className="space-y-2.5" role="list" aria-label="Dataset import status">
          {summary.datasets.map((entry) => (
            <DatasetRow key={entry.label} entry={entry} />
          ))}
        </ul>
      </div>

      {/* Non-fatal notices */}
      {summary.notices.length > 0 && (
        <div className="space-y-1.5">
          {summary.notices.map((notice, i) => (
            <p key={i} className="text-xs leading-relaxed text-zinc-600">
              {notice}
            </p>
          ))}
        </div>
      )}

      {/* Blocking error */}
      {isBlocked && (
        <div className="rounded-xl border border-amber-500/15 bg-amber-500/[0.04] px-4 py-3">
          <p className="text-xs leading-relaxed text-amber-400/80">
            The following required datasets are missing:{" "}
            {requiredMissing.map((d) => d.label).join(", ")}. Export them from
            LinkedIn and re-upload.
          </p>
        </div>
      )}

      {/* CTA */}
      {!isBlocked && (
        <div className="space-y-3 rounded-xl border border-violet-500/20 bg-violet-500/[0.04] px-4 py-3">
          <p className="text-xs font-medium text-violet-300">Opportunity Graph Ready</p>
          <p className="text-xs leading-relaxed text-zinc-500">
            Your career data has been parsed locally. Nothing was uploaded or stored.
          </p>
          <Button size="lg" className="w-full" onClick={onContinue}>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            Set your goal
          </Button>
        </div>
      )}
    </div>
  );
}
