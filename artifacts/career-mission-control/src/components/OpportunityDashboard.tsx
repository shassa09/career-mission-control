"use client";

/**
 * OpportunityDashboard.tsx
 *
 * Executive dashboard — the primary post-analysis view.
 *
 * Layout:
 *   Header (name · goal · stats)
 *   ── TODAY'S HIGHEST-LEVERAGE ACTIONS ── (top 3, 3-col, staggered entrance)
 *   ── OPPORTUNITY PORTFOLIO ──            (filter bar + 2-col card grid)
 *   ── NETWORK MAP ──                      (collapsible)
 *   ── DEVELOPER MODE ──
 */

import { useState, useMemo } from "react";
import { RotateCcw, ChevronDown, ChevronUp, Zap, Users, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { OpportunityCard } from "@/components/OpportunityCard";
import { NetworkMap } from "@/components/NetworkMap";
import type { CareerMemory } from "@/types";
import type { ChiefOfStaffReport } from "@/types/ChiefOfStaffReport";
import type { RelationshipProfile } from "@/types/RelationshipProfile";
import type { Opportunity, OpportunityType } from "@/types/Opportunity";
import type { OpportunityEngineOutput } from "@/services/opportunities/opportunityEngine";

// ─── Props ────────────────────────────────────────────────────────────────────

interface OpportunityDashboardProps {
  memory: CareerMemory;
  goal: string;
  engineOutput: OpportunityEngineOutput;
  report: ChiefOfStaffReport;
  relationships: RelationshipProfile[];
  onReset: () => void;
  onPursue: (opp: Opportunity) => void;
  isDemoMode?: boolean;
}

// ─── Filter / sort types ──────────────────────────────────────────────────────

type TypeFilter = OpportunityType | "All";
type EffortFilter = "All" | "Low" | "Medium" | "High";
type SortKey = "score" | "impact" | "ease" | "horizon";

const ALL_TYPES: OpportunityType[] = [
  "Relationship", "Company", "Project", "Skill",
  "Networking", "Personal Brand", "Learning", "Interview",
];

const HORIZON_ORDER: Record<string, number> = {
  "This Week": 1, "This Month": 2, "This Quarter": 3, "Long-term": 4,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildCompanyCounts(rels: RelationshipProfile[]) {
  const map = new Map<string, number>();
  for (const p of rels) {
    if (p.company?.trim()) map.set(p.company, (map.get(p.company) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([company, count]) => ({ company, count }))
    .sort((a, b) => b.count - a.count);
}

function StatPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent: string;
}) {
  return (
    <div className={cn("flex items-center gap-1.5 rounded-lg border px-3 py-1.5", accent)}>
      <span className="font-mono text-sm font-bold tabular-nums">{value}</span>
      <span className="text-xs text-zinc-600">{label}</span>
    </div>
  );
}

// ─── Main dashboard ───────────────────────────────────────────────────────────

export function OpportunityDashboard({
  memory,
  goal,
  engineOutput,
  report,
  relationships,
  onReset,
  onPursue,
  isDemoMode = false,
}: OpportunityDashboardProps) {
  const { opportunities, topOpportunities, algorithmMeta } = engineOutput;

  const [typeFilter, setTypeFilter] = useState<TypeFilter>("All");
  const [effortFilter, setEffortFilter] = useState<EffortFilter>("All");
  const [sortBy, setSortBy] = useState<SortKey>("score");
  const [devOpen, setDevOpen] = useState(false);
  const [networkOpen, setNetworkOpen] = useState(false);

  const portfolio = useMemo(() => {
    let list = opportunities.slice(3);
    if (typeFilter !== "All") list = list.filter((o) => o.type === typeFilter);
    if (effortFilter !== "All") list = list.filter((o) => o.estimatedEffort === effortFilter);
    return [...list].sort((a, b) => {
      if (sortBy === "score") return b.score - a.score;
      if (sortBy === "impact") return b.scoreBreakdown.impact - a.scoreBreakdown.impact;
      if (sortBy === "ease") return b.scoreBreakdown.effort - a.scoreBreakdown.effort;
      if (sortBy === "horizon")
        return (HORIZON_ORDER[a.timeHorizon] ?? 5) - (HORIZON_ORDER[b.timeHorizon] ?? 5);
      return 0;
    });
  }, [opportunities, typeFilter, effortFilter, sortBy]);

  const companyCounts = useMemo(() => buildCompanyCounts(relationships), [relationships]);

  const typeCounts = useMemo(() => {
    const map = new Map<OpportunityType, number>();
    for (const o of opportunities) map.set(o.type, (map.get(o.type) ?? 0) + 1);
    return map;
  }, [opportunities]);

  const highScore = opportunities.filter((o) => o.score >= 80).length;
  const thisWeek = opportunities.filter((o) => o.timeHorizon === "This Week").length;
  const lowEffort = opportunities.filter((o) => o.estimatedEffort === "Low").length;

  return (
    <div className="relative z-10 mx-auto w-full max-w-5xl space-y-12 px-4 pb-28 pt-24">

      {/* ── Demo banner ──────────────────────────────────────────────────────── */}
      {isDemoMode && (
        <div className="animate-fade-in flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/[0.05] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            <p className="text-xs text-amber-400/80">
              Demo Mode — Fictional data for Alex Rivera (Senior PM, ex-Stripe, targeting Director/VP Product)
            </p>
          </div>
          <button
            onClick={onReset}
            className="text-[10px] text-zinc-600 underline underline-offset-2 transition-colors hover:text-zinc-400"
          >
            Use your own data →
          </button>
        </div>
      )}

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="animate-fade-in-up flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">
            Executive Dashboard
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white">{memory.name}</h1>
          <p className="text-sm text-zinc-500">
            Goal:{" "}
            <span className="text-zinc-300">{goal}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatPill
            label="opportunities"
            value={opportunities.length}
            accent="border-white/[0.07] bg-white/[0.02]"
          />
          <StatPill
            label="score 80+"
            value={highScore}
            accent="border-violet-500/20 bg-violet-500/[0.06]"
          />
          <StatPill
            label="this week"
            value={thisWeek}
            accent="border-emerald-500/20 bg-emerald-500/[0.06]"
          />
          <StatPill
            label="low effort"
            value={lowEffort}
            accent="border-amber-500/20 bg-amber-500/[0.06]"
          />
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-zinc-500 transition-colors hover:border-white/[0.14] hover:text-zinc-300"
            aria-label="Start new analysis"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            New Analysis
          </button>
        </div>
      </div>

      {/* ── Today's Highest-Leverage Actions ─────────────────────────────────── */}
      <section className="space-y-5" aria-label="Highest-leverage actions">
        <div className="flex items-center gap-2.5 border-b border-white/[0.05] pb-3">
          <TrendingUp className="h-4 w-4 text-zinc-600" strokeWidth={1.5} />
          <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
            Today&apos;s Highest-Leverage Actions
          </span>
          <span className="rounded-full border border-amber-500/20 bg-amber-500/[0.08] px-2 py-0.5 text-[10px] font-medium text-amber-500">
            Top 3
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {topOpportunities.map((opp, i) => (
            <div
              key={opp.id}
              className="animate-fade-in-up h-full"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <OpportunityCard
                opportunity={opp}
                rank={i + 1}
                variant="featured"
                onPursue={onPursue}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ── Opportunity Portfolio ────────────────────────────────────────────── */}
      <section className="space-y-5" aria-label="Opportunity portfolio">
        <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
          <div className="flex items-center gap-2.5">
            <Zap className="h-4 w-4 text-zinc-600" strokeWidth={1.5} />
            <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Opportunity Portfolio
            </span>
            <span className="font-mono text-xs text-zinc-700">{portfolio.length}</span>
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-2 py-1 text-xs text-zinc-500 focus:outline-none"
            aria-label="Sort opportunities"
          >
            <option value="score">Sort: Score</option>
            <option value="impact">Sort: Impact</option>
            <option value="ease">Sort: Ease</option>
            <option value="horizon">Sort: Time Horizon</option>
          </select>
        </div>

        {/* Type filters */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by type">
          {(["All", ...ALL_TYPES] as TypeFilter[]).map((type) => {
            const count =
              type === "All" ? opportunities.length : (typeCounts.get(type as OpportunityType) ?? 0);
            if (type !== "All" && count === 0) return null;
            return (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-[10px] font-medium transition-colors",
                  typeFilter === type
                    ? "border-violet-500/40 bg-violet-500/15 text-violet-300"
                    : "border-white/[0.06] bg-white/[0.02] text-zinc-600 hover:border-white/[0.10] hover:text-zinc-400",
                )}
                aria-pressed={typeFilter === type}
              >
                {type}{" "}
                {count > 0 && (
                  <span className="ml-0.5 opacity-50 tabular-nums">{count}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Effort filter */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-zinc-700">Effort:</span>
          {(["All", "Low", "Medium", "High"] as EffortFilter[]).map((e) => (
            <button
              key={e}
              onClick={() => setEffortFilter(e)}
              className={cn(
                "rounded border px-2 py-0.5 text-[10px] transition-colors",
                effortFilter === e
                  ? "border-white/[0.15] bg-white/[0.07] text-white"
                  : "border-white/[0.05] text-zinc-700 hover:text-zinc-500",
              )}
              aria-pressed={effortFilter === e}
            >
              {e}
            </button>
          ))}
        </div>

        {/* Cards */}
        {portfolio.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <p className="text-sm text-zinc-600">No opportunities match this filter.</p>
            <button
              onClick={() => { setTypeFilter("All"); setEffortFilter("All"); }}
              className="text-xs text-zinc-700 underline underline-offset-2 hover:text-zinc-500"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {portfolio.map((opp, i) => (
              <div
                key={opp.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${Math.min(i * 30, 240)}ms` }}
              >
                <OpportunityCard
                  opportunity={opp}
                  rank={i + 4}
                  variant="compact"
                  onPursue={onPursue}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Network Map ──────────────────────────────────────────────────────── */}
      {companyCounts.length > 0 && (
        <section>
          <button
            onClick={() => setNetworkOpen((v) => !v)}
            className="flex w-full items-center gap-2.5 border-b border-white/[0.05] pb-3 text-left"
            aria-expanded={networkOpen}
          >
            <Users className="h-4 w-4 text-zinc-600" strokeWidth={1.5} />
            <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Network Map
            </span>
            <span className="font-mono text-xs text-zinc-700">
              {relationships.length.toLocaleString()} connections
            </span>
            <span className="ml-auto text-zinc-700">
              {networkOpen
                ? <ChevronUp className="h-4 w-4" strokeWidth={1.5} />
                : <ChevronDown className="h-4 w-4" strokeWidth={1.5} />}
            </span>
          </button>
          {networkOpen && (
            <div className="animate-fade-in pt-5">
              <NetworkMap companyCounts={companyCounts} />
            </div>
          )}
        </section>
      )}

      {/* ── Developer mode ───────────────────────────────────────────────────── */}
      <section>
        <button
          onClick={() => setDevOpen((v) => !v)}
          className="flex items-center gap-2 text-xs text-zinc-700 transition-colors hover:text-zinc-500"
          aria-expanded={devOpen}
        >
          {devOpen
            ? <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.5} />
            : <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />}
          <span className="font-mono">developer mode</span>
        </button>

        {devOpen && (
          <div className="mt-5 space-y-6">
            <DevBlock label="Ranking Algorithm" data={algorithmMeta} />
            <DevBlock
              label="Scoring Breakdown"
              data={opportunities.map((o, idx) => ({
                rank: idx + 1,
                id: o.id,
                title: o.title,
                type: o.type,
                score: o.score,
                breakdown: o.scoreBreakdown,
                confidence: o.confidence,
              }))}
            />
            <DevBlock label="Opportunity JSON" data={opportunities} />
            <DevBlock label="Executive Briefing (source)" data={report} />
            {isDemoMode && <DevBlock label="Mode" data="Demo — Fictional data for demonstration purposes" />}
          </div>
        )}
      </section>
    </div>
  );
}

function DevBlock({ label, data }: { label: string; data: unknown }) {
  return (
    <div className="space-y-2">
      <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-700">{label}</p>
      <pre className="overflow-x-auto rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 font-mono text-[11px] leading-relaxed text-zinc-600">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}
