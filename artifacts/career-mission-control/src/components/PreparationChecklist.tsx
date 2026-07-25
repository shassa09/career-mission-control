"use client";

/**
 * PreparationChecklist.tsx
 *
 * Interactive checklist with local checkbox state.
 * Sorted critical → high → medium.
 * Shows a live progress bar and strikethrough for completed items.
 */

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChecklistItem, Priority } from "@/types/ExecutionPlan";

// ─── Priority config ──────────────────────────────────────────────────────────

const PRIORITY_STYLES: Record<Priority, { dot: string; badge: string }> = {
  critical: { dot: "bg-rose-500",   badge: "text-rose-500 border-rose-500/20 bg-rose-500/10" },
  high:     { dot: "bg-amber-500",  badge: "text-amber-500 border-amber-500/20 bg-amber-500/10" },
  medium:   { dot: "bg-sky-500",    badge: "text-sky-500 border-sky-500/20 bg-sky-500/10" },
};

const PRIORITY_ORDER: Record<Priority, number> = { critical: 0, high: 1, medium: 2 };

// ─── Component ────────────────────────────────────────────────────────────────

interface PreparationChecklistProps {
  items: ChecklistItem[];
}

export function PreparationChecklist({ items }: PreparationChecklistProps) {
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());

  const sorted = [...items].sort(
    (a, b) => (PRIORITY_ORDER[a.priority] ?? 2) - (PRIORITY_ORDER[b.priority] ?? 2),
  );

  const doneCount = doneIds.size;
  const total = items.length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  function toggle(id: string) {
    setDoneIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-4">
      {/* Progress */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-600">
            {doneCount} of {total} complete
          </span>
          <span className="font-mono text-zinc-700">{pct}%</span>
        </div>
        <div className="h-1 w-full rounded-full bg-white/[0.04]">
          <div
            className="h-1 rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Items */}
      <div className="space-y-1.5">
        {sorted.map((item) => {
          const done = doneIds.has(item.id);
          const ps = PRIORITY_STYLES[item.priority] ?? PRIORITY_STYLES.medium;
          return (
            <button
              key={item.id}
              onClick={() => toggle(item.id)}
              className={cn(
                "flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
                done
                  ? "border-white/[0.04] bg-white/[0.01] opacity-50"
                  : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.10]",
              )}
            >
              {/* Checkbox */}
              <div
                className={cn(
                  "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors duration-150",
                  done
                    ? "border-emerald-500 bg-emerald-500"
                    : "border-zinc-700 bg-transparent",
                )}
                aria-hidden="true"
              >
                {done && (
                  <Check
                    className="check-appear h-2.5 w-2.5 text-black"
                    strokeWidth={3}
                  />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 space-y-0.5">
                <p
                  className={cn(
                    "text-sm transition-all duration-200",
                    done ? "text-zinc-700 line-through opacity-50" : "text-zinc-300",
                  )}
                >
                  {item.label}
                </p>
                <p className="text-[11px] text-zinc-700">{item.category}</p>
              </div>

              {/* Priority badge */}
              <span
                className={cn(
                  "shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider",
                  ps.badge,
                )}
              >
                {item.priority}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
