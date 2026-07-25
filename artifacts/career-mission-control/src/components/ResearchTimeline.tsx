/**
 * ResearchTimeline.tsx
 *
 * Staged progress list shown while live research is in progress.
 * Manually driven by the parent via `activeStage` — no internal timer.
 *
 * Stages before activeStage: done (green checkmark)
 * activeStage:               current (violet spinner)
 * Stages after activeStage:  pending (dim dot)
 */

import { CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const RESEARCH_STAGES = [
  "Understanding what requires research…",
  "Planning research strategy…",
  "Researching trusted sources…",
  "Reviewing recent developments…",
  "Connecting findings to your career…",
  "Updating your Chief of Staff briefing…",
] as const;

interface ResearchTimelineProps {
  /** 0–5: which stage is currently active. */
  activeStage: number;
  /** Entity names shown during research phase (stages 2–3). */
  entityNames?: string[];
}

export function ResearchTimeline({ activeStage, entityNames }: ResearchTimelineProps) {
  return (
    <div
      className="animate-fade-in w-full max-w-sm rounded-xl border border-white/[0.07] bg-white/[0.02] p-5"
      role="status"
      aria-live="polite"
      aria-label="Live research progress"
    >
      <p className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-zinc-700">
        Live Intelligence
      </p>

      <ul className="space-y-2.5" aria-label="Research stages">
        {RESEARCH_STAGES.map((stage, i) => {
          const isDone = i < activeStage;
          const isCurrent = i === activeStage;
          const isPending = i > activeStage;

          return (
            <li key={i} className="flex items-center gap-3">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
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
                {stage}
                {isCurrent && <span className="sr-only"> (in progress)</span>}
                {isDone && <span className="sr-only"> (complete)</span>}
              </span>
            </li>
          );
        })}
      </ul>

      {entityNames && entityNames.length > 0 && activeStage >= 2 && activeStage <= 3 && (
        <div className="mt-4 border-t border-white/[0.05] pt-3">
          <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-widest text-zinc-700">
            Researching
          </p>
          <div className="flex flex-wrap gap-1.5" aria-label="Entities being researched">
            {entityNames.map((name) => (
              <span
                key={name}
                className="rounded border border-violet-500/20 bg-violet-500/[0.06] px-2 py-0.5 text-[10px] text-violet-400"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
