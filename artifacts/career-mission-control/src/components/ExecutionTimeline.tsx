"use client";

/**
 * ExecutionTimeline.tsx
 *
 * 4-week visual roadmap. Shows task cards grouped by week.
 * 4-column grid on desktop, stacked on mobile.
 * Color-coded by task category.
 */

import { cn } from "@/lib/utils";
import type { WeekPlan, WeekTask, TaskCategory, Priority } from "@/types/ExecutionPlan";

// ─── Category colours ─────────────────────────────────────────────────────────

const CATEGORY_STYLES: Record<TaskCategory, { bg: string; text: string; border: string }> = {
  "Research":             { bg: "bg-sky-500/10",    text: "text-sky-400",     border: "border-sky-500/20" },
  "Learning":             { bg: "bg-teal-500/10",   text: "text-teal-400",    border: "border-teal-500/20" },
  "Networking":           { bg: "bg-violet-500/10", text: "text-violet-400",  border: "border-violet-500/20" },
  "Project":              { bg: "bg-amber-500/10",  text: "text-amber-400",   border: "border-amber-500/20" },
  "Resume":               { bg: "bg-orange-500/10", text: "text-orange-400",  border: "border-orange-500/20" },
  "Portfolio":            { bg: "bg-orange-500/10", text: "text-orange-400",  border: "border-orange-500/20" },
  "Outreach":             { bg: "bg-purple-500/10", text: "text-purple-400",  border: "border-purple-500/20" },
  "Applications":         { bg: "bg-blue-500/10",   text: "text-blue-400",    border: "border-blue-500/20" },
  "Relationship Building":{ bg: "bg-violet-500/10", text: "text-violet-400",  border: "border-violet-500/20" },
  "Interview Prep":       { bg: "bg-rose-500/10",   text: "text-rose-400",    border: "border-rose-500/20" },
  "Follow-up":            { bg: "bg-emerald-500/10",text: "text-emerald-400", border: "border-emerald-500/20" },
  "Other":                { bg: "bg-zinc-500/10",   text: "text-zinc-400",    border: "border-zinc-500/20" },
};

const PRIORITY_DOTS: Record<Priority, string> = {
  critical: "bg-rose-500",
  high:     "bg-amber-500",
  medium:   "bg-sky-500",
};

// ─── Task card ────────────────────────────────────────────────────────────────

function TaskCard({ task }: { task: WeekTask }) {
  const cs = CATEGORY_STYLES[task.category] ?? CATEGORY_STYLES["Other"];
  const dot = PRIORITY_DOTS[task.priority] ?? PRIORITY_DOTS.medium;

  return (
    <div className="rounded-lg border border-white/[0.05] bg-white/[0.015] p-3 space-y-1.5 transition-colors duration-150 hover:border-white/[0.10] hover:bg-white/[0.025]">
      {/* Category + hours */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "rounded border px-1.5 py-0.5 text-[9px] font-medium",
            cs.bg, cs.text, cs.border,
          )}
        >
          {task.category}
        </span>
        <span className="font-mono text-[10px] text-zinc-700">{task.estimatedHours}h</span>
      </div>
      {/* Title + priority */}
      <div className="flex items-start gap-1.5">
        <div className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", dot)} />
        <p className="text-xs font-medium leading-snug text-zinc-300">{task.title}</p>
      </div>
      {/* Description */}
      <p className="text-[11px] leading-relaxed text-zinc-600">{task.description}</p>
    </div>
  );
}

// ─── Week column ──────────────────────────────────────────────────────────────

function WeekColumn({ week }: { week: WeekPlan }) {
  const totalHours = week.tasks.reduce((sum, t) => sum + (t.estimatedHours ?? 0), 0);

  return (
    <div className="space-y-3">
      {/* Column header */}
      <div className="space-y-1 border-b border-white/[0.06] pb-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-white/[0.06] font-mono text-[10px] font-bold text-zinc-400">
            {week.week}
          </span>
          <span className="font-mono text-[10px] text-zinc-700">{totalHours}h</span>
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
          {week.label}
        </p>
        <p className="text-[11px] italic text-zinc-700">{week.focus}</p>
      </div>

      {/* Tasks */}
      <div className="space-y-2">
        {(week.tasks ?? []).map((task, i) => (
          <TaskCard key={i} task={task} />
        ))}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface ExecutionTimelineProps {
  weeklyPlan: WeekPlan[];
}

export function ExecutionTimeline({ weeklyPlan }: ExecutionTimelineProps) {
  const allHours = weeklyPlan.reduce(
    (sum, w) => sum + w.tasks.reduce((s, t) => s + (t.estimatedHours ?? 0), 0),
    0,
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-zinc-700">
        <span>{weeklyPlan.length} weeks</span>
        <span className="font-mono">~{allHours}h total</span>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {weeklyPlan.map((week) => (
          <WeekColumn key={week.week} week={week} />
        ))}
      </div>
    </div>
  );
}
