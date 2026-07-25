"use client";

/**
 * OpportunityCard.tsx
 *
 * Two variants:
 *   "featured" — full card for the Top 3. All fields, score bar animation.
 *   "compact"  — dense portfolio card. Smooth expand/collapse on click.
 *
 * Score bars use the .bar-fill CSS animation (transform: scaleX) defined in
 * globals.css so they fill from left on mount without JS state.
 */

import { useState } from "react";
import { ChevronDown, ChevronUp, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Opportunity, OpportunityType } from "@/types/Opportunity";

// ─── Type colours ─────────────────────────────────────────────────────────────

const TYPE_STYLES: Record<OpportunityType, { bg: string; text: string; border: string }> = {
  Relationship:     { bg: "bg-violet-500/10",  text: "text-violet-400",  border: "border-violet-500/20" },
  Company:          { bg: "bg-blue-500/10",    text: "text-blue-400",    border: "border-blue-500/20" },
  Project:          { bg: "bg-amber-500/10",   text: "text-amber-400",   border: "border-amber-500/20" },
  Skill:            { bg: "bg-rose-500/10",    text: "text-rose-400",    border: "border-rose-500/20" },
  Job:              { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20" },
  Networking:       { bg: "bg-sky-500/10",     text: "text-sky-400",     border: "border-sky-500/20" },
  "Personal Brand": { bg: "bg-orange-500/10",  text: "text-orange-400",  border: "border-orange-500/20" },
  Learning:         { bg: "bg-teal-500/10",    text: "text-teal-400",    border: "border-teal-500/20" },
  Interview:        { bg: "bg-purple-500/10",  text: "text-purple-400",  border: "border-purple-500/20" },
  Other:            { bg: "bg-zinc-500/10",    text: "text-zinc-400",    border: "border-zinc-500/20" },
};

const EFFORT_STYLES = {
  Low:    "text-emerald-500 border-emerald-500/20 bg-emerald-500/10",
  Medium: "text-amber-500 border-amber-500/20 bg-amber-500/10",
  High:   "text-rose-500 border-rose-500/20 bg-rose-500/10",
};

// ─── Shared primitives ────────────────────────────────────────────────────────

function Badge({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium",
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * Score bar with a left-to-right fill animation via the .bar-fill CSS class.
 * delay is in milliseconds.
 */
function ScoreBar({
  label,
  value,
  accent = "bg-zinc-600",
  delay = 0,
}: {
  label: string;
  value: number;
  accent?: string;
  delay?: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-28 shrink-0 text-right text-[10px] text-zinc-700">{label}</span>
      <div className="relative flex-1">
        <div className="h-1 w-full rounded-full bg-white/[0.04]" />
        <div
          className={cn("absolute inset-y-0 left-0 rounded-full bar-fill", accent)}
          style={{ width: `${value}%`, animationDelay: `${delay}ms` }}
        />
      </div>
      <span className="w-6 shrink-0 font-mono text-[10px] tabular-nums text-zinc-700">{value}</span>
    </div>
  );
}

function PursueButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/[0.07] px-4 py-2.5 text-sm font-medium text-violet-300 transition-all duration-150 hover:border-violet-500/50 hover:bg-violet-500/[0.12] hover:text-violet-200 active:scale-[0.98]"
    >
      Pursue Opportunity
      <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
    </button>
  );
}

// ─── Featured card ────────────────────────────────────────────────────────────

function FeaturedCard({
  opp,
  rank,
  onPursue,
}: {
  opp: Opportunity;
  rank: number;
  onPursue?: (opp: Opportunity) => void;
}) {
  const ts = TYPE_STYLES[opp.type] ?? TYPE_STYLES.Other;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 space-y-4">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] tabular-nums text-zinc-700">
              #{String(rank).padStart(2, "0")}
            </span>
            <Badge className={cn(ts.bg, ts.text, ts.border)}>{opp.type}</Badge>
            <Badge className={EFFORT_STYLES[opp.estimatedEffort]}>{opp.estimatedEffort} effort</Badge>
          </div>
          <h3 className="text-[15px] font-bold leading-snug tracking-tight text-white">
            {opp.title}
          </h3>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-mono text-3xl font-bold tabular-nums text-white">{opp.score}</p>
          <p className="text-[9px] uppercase tracking-widest text-zinc-700">/ 100</p>
          <p className="mt-0.5 text-[10px] text-zinc-700">{opp.confidence}% conf.</p>
        </div>
      </div>

      {/* Horizon + impact */}
      <p className="text-xs text-zinc-600">
        <span className="font-mono">{opp.timeHorizon}</span>
        {opp.estimatedImpact && (
          <>
            <span className="mx-1.5">·</span>
            <span className="italic">{opp.estimatedImpact}</span>
          </>
        )}
      </p>

      {/* Why this matters */}
      <div>
        <p className="mb-1 text-[9px] font-semibold uppercase tracking-widest text-zinc-700">
          Why this matters
        </p>
        <p className="text-xs leading-relaxed text-zinc-400">{opp.reasoning}</p>
      </div>

      {/* Why now */}
      <div>
        <p className="mb-1 text-[9px] font-semibold uppercase tracking-widest text-zinc-700">
          Why now
        </p>
        <p className="text-xs leading-relaxed text-zinc-500">{opp.whyNow}</p>
      </div>

      {/* Evidence */}
      {opp.supportingEvidence.length > 0 && (
        <div>
          <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-widest text-zinc-700">
            Supporting evidence
          </p>
          <ul className="space-y-1">
            {opp.supportingEvidence.map((e, i) => (
              <li key={i} className="flex items-start gap-1.5 text-[11px] text-zinc-600">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-zinc-700" />
                {e}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommended actions */}
      <div className="flex-1">
        <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-widest text-zinc-700">
          Recommended actions
        </p>
        <ol className="space-y-1.5">
          {opp.recommendedActions.map((a, i) => (
            <li key={i} className="flex items-start gap-2 text-[11px] text-zinc-400">
              <span className="mt-0.5 shrink-0 font-mono text-zinc-700">
                {String(i + 1).padStart(2, "0")}
              </span>
              {a}
            </li>
          ))}
        </ol>
      </div>

      {/* Pursue button */}
      {onPursue && (
        <div className="pt-1">
          <PursueButton onClick={() => onPursue(opp)} />
        </div>
      )}

      {/* Score breakdown with staggered bar animation */}
      <div className="space-y-1.5 border-t border-white/[0.04] pt-3">
        <ScoreBar label="Impact"        value={opp.scoreBreakdown.impact}            accent="bg-violet-600" delay={80} />
        <ScoreBar label="Likelihood"    value={opp.scoreBreakdown.likelihood}        accent="bg-blue-600"   delay={140} />
        <ScoreBar label="Ease"          value={opp.scoreBreakdown.effort}            accent="bg-emerald-600" delay={200} />
        <ScoreBar label="Urgency"       value={opp.scoreBreakdown.urgency}           accent="bg-amber-600"  delay={260} />
        <ScoreBar label="Strategic Fit" value={opp.scoreBreakdown.strategicAlignment} accent="bg-rose-600"   delay={320} />
        <ScoreBar label="Network Edge"  value={opp.scoreBreakdown.networkAdvantage}  accent="bg-sky-600"    delay={380} />
      </div>
    </div>
  );
}

// ─── Compact card ─────────────────────────────────────────────────────────────

function CompactCard({
  opp,
  rank,
  onPursue,
}: {
  opp: Opportunity;
  rank: number;
  onPursue?: (opp: Opportunity) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const ts = TYPE_STYLES[opp.type] ?? TYPE_STYLES.Other;

  return (
    <div
      className={cn(
        "rounded-xl border transition-colors",
        expanded
          ? "border-white/[0.09] bg-white/[0.02]"
          : "border-white/[0.06] bg-white/[0.015] hover:border-white/[0.09]",
      )}
    >
      {/* Header row — always visible */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-start gap-3 p-4 text-left"
        aria-expanded={expanded}
        aria-label={`${opp.title} — score ${opp.score}`}
      >
        <div className="shrink-0 text-right">
          <p className="font-mono text-xl font-bold tabular-nums text-white">{opp.score}</p>
          <p className="text-[9px] text-zinc-700">/100</p>
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge className={cn(ts.bg, ts.text, ts.border)}>{opp.type}</Badge>
            <Badge className={EFFORT_STYLES[opp.estimatedEffort]}>{opp.estimatedEffort}</Badge>
            <span className="font-mono text-[10px] text-zinc-700">{opp.timeHorizon}</span>
          </div>
          <p className="truncate text-sm font-semibold text-zinc-200">{opp.title}</p>
          <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600">{opp.reasoning}</p>
        </div>

        <div className="shrink-0 text-zinc-700" aria-hidden="true">
          {expanded
            ? <ChevronUp className="h-4 w-4" strokeWidth={1.5} />
            : <ChevronDown className="h-4 w-4" strokeWidth={1.5} />}
        </div>
      </button>

      {/* Mini score bars — always visible */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 px-4 pb-3">
        <ScoreBar label="Impact"     value={opp.scoreBreakdown.impact}           accent="bg-violet-600" delay={40} />
        <ScoreBar label="Likelihood" value={opp.scoreBreakdown.likelihood}       accent="bg-blue-600"   delay={80} />
        <ScoreBar label="Ease"       value={opp.scoreBreakdown.effort}           accent="bg-emerald-600" delay={120} />
        <ScoreBar label="Network"    value={opp.scoreBreakdown.networkAdvantage} accent="bg-sky-600"    delay={160} />
      </div>

      {/* Expanded detail — smooth max-height transition */}
      <div
        className="overflow-hidden"
        style={{
          maxHeight: expanded ? "640px" : "0px",
          opacity: expanded ? 1 : 0,
          transition: expanded
            ? "max-height 0.32s ease-out, opacity 0.2s ease-out"
            : "max-height 0.2s ease-in, opacity 0.12s ease-in",
        }}
      >
        <div className="space-y-3 border-t border-white/[0.05] px-4 pb-4 pt-3">
          {/* Why now + competitive advantage */}
          <div className="space-y-2.5">
            <div>
              <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-widest text-zinc-700">Why now</p>
              <p className="text-xs leading-relaxed text-zinc-500">{opp.whyNow}</p>
            </div>
            <div>
              <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-widest text-zinc-700">Competitive advantage</p>
              <p className="text-xs leading-relaxed text-zinc-500">{opp.whyBetter}</p>
            </div>
          </div>

          {/* Evidence */}
          {opp.supportingEvidence.length > 0 && (
            <div>
              <p className="mb-1 text-[9px] font-semibold uppercase tracking-widest text-zinc-700">Evidence</p>
              <ul className="space-y-1">
                {opp.supportingEvidence.map((e, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-[11px] text-zinc-600">
                    <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-zinc-700" />
                    {e}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions */}
          <div>
            <p className="mb-1 text-[9px] font-semibold uppercase tracking-widest text-zinc-700">Actions</p>
            <ol className="space-y-1">
              {opp.recommendedActions.map((a, i) => (
                <li key={i} className="flex items-start gap-2 text-[11px] text-zinc-400">
                  <span className="shrink-0 font-mono text-zinc-700">{String(i + 1).padStart(2, "0")}</span>
                  {a}
                </li>
              ))}
            </ol>
          </div>

          {/* Remaining bars */}
          <div className="space-y-1 border-t border-white/[0.04] pt-2">
            <ScoreBar label="Strategic Fit" value={opp.scoreBreakdown.strategicAlignment} accent="bg-rose-600" />
            <ScoreBar label="Urgency"       value={opp.scoreBreakdown.urgency}            accent="bg-amber-600" />
          </div>

          {/* Pursue */}
          {onPursue && (
            <div className="pt-1">
              <PursueButton onClick={() => onPursue(opp)} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Exported component ───────────────────────────────────────────────────────

interface OpportunityCardProps {
  opportunity: Opportunity;
  rank: number;
  variant: "featured" | "compact";
  onPursue?: (opp: Opportunity) => void;
}

export function OpportunityCard({ opportunity, rank, variant, onPursue }: OpportunityCardProps) {
  if (variant === "featured")
    return <FeaturedCard opp={opportunity} rank={rank} onPursue={onPursue} />;
  return <CompactCard opp={opportunity} rank={rank} onPursue={onPursue} />;
}
