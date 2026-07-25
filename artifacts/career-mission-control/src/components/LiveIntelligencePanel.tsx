"use client";

/**
 * LiveIntelligencePanel.tsx
 *
 * Displayed inside the Opportunity Brief after "Research Live" completes.
 *
 * Sections:
 *   - Research rationale banner ("We researched X because…")
 *   - Freshness indicator + "Refresh" button
 *   - Per-entity result cards (confidence, summary, key findings, citations)
 */

import { useState } from "react";
import { RefreshCw, ChevronDown, ChevronUp, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { ResearchCitationCard } from "@/components/ResearchCitationCard";
import type { ResearchResult, ResearchConfidence, EntityType } from "@/types/ResearchResult";
import type { ResearchPlan } from "@/types/ResearchPlan";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getRelativeTime(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} hour${hours === 1 ? "" : "s"} ago`;
}

const CONFIDENCE_STYLES: Record<ResearchConfidence, { badge: string; dot: string }> = {
  High:   { badge: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400", dot: "bg-emerald-500" },
  Medium: { badge: "border-amber-500/20 bg-amber-500/10 text-amber-400",       dot: "bg-amber-500" },
  Low:    { badge: "border-rose-500/20 bg-rose-500/10 text-rose-400",          dot: "bg-rose-500" },
};

const ENTITY_TYPE_STYLES: Record<EntityType, string> = {
  Company:    "border-blue-500/20 bg-blue-500/10 text-blue-400",
  Person:     "border-violet-500/20 bg-violet-500/10 text-violet-400",
  Product:    "border-amber-500/20 bg-amber-500/10 text-amber-400",
  Technology: "border-teal-500/20 bg-teal-500/10 text-teal-400",
  Industry:   "border-sky-500/20 bg-sky-500/10 text-sky-400",
  Market:     "border-indigo-500/20 bg-indigo-500/10 text-indigo-400",
  Role:       "border-rose-500/20 bg-rose-500/10 text-rose-400",
};

// ─── Entity result card ───────────────────────────────────────────────────────

function EntityResultCard({ result }: { result: ResearchResult }) {
  const [citationsOpen, setCitationsOpen] = useState(false);
  const cs = CONFIDENCE_STYLES[result.confidence];
  const ts = ENTITY_TYPE_STYLES[result.entityType] ?? ENTITY_TYPE_STYLES.Company;

  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] overflow-hidden">
      {/* Card header */}
      <div className="flex items-start justify-between gap-3 p-4 pb-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={cn("rounded border px-1.5 py-0.5 text-[10px] font-medium", ts)}>
              {result.entityType}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium",
                cs.badge,
              )}
            >
              <span className={cn("h-1 w-1 rounded-full", cs.dot)} />
              {result.confidence} confidence
            </span>
          </div>
          <h3 className="text-base font-bold text-white">{result.entity}</h3>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-mono text-xl font-bold tabular-nums text-white">
            {result.relevanceScore}
          </p>
          <p className="text-[9px] uppercase tracking-widest text-zinc-700">relevance</p>
        </div>
      </div>

      {/* Research rationale */}
      <div className="border-t border-white/[0.05] px-4 py-3">
        <p className="text-[9px] font-semibold uppercase tracking-widest text-zinc-700 mb-1">
          Why we researched this
        </p>
        <p className="text-xs leading-relaxed text-zinc-500 italic">{result.rationale}</p>
      </div>

      {/* Summary */}
      {result.summary && (
        <div className="px-4 pb-3">
          <p className="text-[9px] font-semibold uppercase tracking-widest text-zinc-700 mb-1">
            Summary
          </p>
          <p className="text-xs leading-relaxed text-zinc-400">{result.summary}</p>
        </div>
      )}

      {/* Key findings */}
      {result.keyFindings.length > 0 && (
        <div className="border-t border-white/[0.05] px-4 py-3">
          <p className="text-[9px] font-semibold uppercase tracking-widest text-zinc-700 mb-2">
            Key Findings
          </p>
          <ul className="space-y-1.5">
            {result.keyFindings.map((finding, i) => (
              <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-zinc-500">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-700" />
                {finding}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Citations toggle */}
      {result.citations.length > 0 && (
        <div className="border-t border-white/[0.05]">
          <button
            onClick={() => setCitationsOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-2.5 text-left"
            aria-expanded={citationsOpen}
          >
            <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">
              Sources ({result.citations.length})
            </span>
            {citationsOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-zinc-700" strokeWidth={1.5} />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-zinc-700" strokeWidth={1.5} />
            )}
          </button>

          <div
            className="overflow-hidden"
            style={{
              maxHeight: citationsOpen ? "600px" : "0px",
              opacity: citationsOpen ? 1 : 0,
              transition: citationsOpen
                ? "max-height 0.3s ease-out, opacity 0.2s ease-out"
                : "max-height 0.2s ease-in, opacity 0.12s ease-in",
            }}
          >
            <div className="space-y-2 px-4 pb-4">
              {result.citations.map((citation, i) => (
                <ResearchCitationCard key={i} citation={citation} index={i} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Retrieved at */}
      <div className="flex items-center gap-1.5 border-t border-white/[0.04] px-4 py-2">
        <Clock className="h-3 w-3 text-zinc-800" strokeWidth={1.5} />
        <span className="text-[10px] text-zinc-800">
          Retrieved{" "}
          {new Date(result.retrievedAt).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}

// ─── Main panel ───────────────────────────────────────────────────────────────

interface LiveIntelligencePanelProps {
  results: ResearchResult[];
  plan: ResearchPlan;
  researchedAt: Date;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function LiveIntelligencePanel({
  results,
  plan,
  researchedAt,
  onRefresh,
  isRefreshing,
}: LiveIntelligencePanelProps) {
  const [relativeTime, setRelativeTime] = useState(() => getRelativeTime(researchedAt));

  // Update the relative time display every 30 seconds
  // (lightweight — only updates the string, no DOM heavy-lifting)
  useState(() => {
    const t = setInterval(() => {
      setRelativeTime(getRelativeTime(researchedAt));
    }, 30_000);
    return () => clearInterval(t);
  });

  if (results.length === 0) return null;

  return (
    <div className="animate-fade-in-up space-y-5">
      {/* Overall rationale banner */}
      <div className="rounded-xl border border-violet-500/15 bg-violet-500/[0.05] p-4">
        <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-widest text-violet-600">
          Research Strategy
        </p>
        <p className="text-sm leading-relaxed text-zinc-400">{plan.rationale}</p>
      </div>

      {/* Freshness + refresh */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-zinc-600">
          <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Research completed: <span className="text-zinc-500">{relativeTime}</span></span>
        </div>
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-600 transition-colors hover:border-white/[0.12] hover:text-zinc-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={cn("h-3 w-3", isRefreshing && "animate-spin")}
            strokeWidth={1.5}
          />
          {isRefreshing ? "Refreshing…" : "Refresh Live Research"}
        </button>
      </div>

      {/* Entity result cards */}
      <div className="space-y-4">
        {results.map((result) => (
          <EntityResultCard key={result.entity} result={result} />
        ))}
      </div>
    </div>
  );
}
