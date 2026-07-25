"use client";

/**
 * goal-input.tsx
 *
 * Step between parsing and AI analysis.
 * Collects the user's career goal before the Chief of Staff briefing.
 */

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CareerInsights } from "@/types/CareerInsights";

interface GoalInputProps {
  name: string;
  insights: CareerInsights;
  onSubmit: (goal: string) => void;
  onReset: () => void;
}

const EXAMPLE_GOALS = [
  "Become a Product Manager at Stripe",
  "Land a Staff Engineer role at Google",
  "Break into venture capital",
  "Move from engineering into product",
];

export function GoalInput({ name, insights, onSubmit, onReset }: GoalInputProps) {
  const [goal, setGoal] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (goal.trim()) onSubmit(goal.trim());
  };

  const firstName = name.split(" ")[0];

  const statLine = [
    insights.totalYearsExperience > 0 && `${insights.totalYearsExperience}y experience`,
    insights.numberOfConnections > 0 && `${insights.numberOfConnections.toLocaleString()} connections`,
    insights.numberOfSkills > 0 && `${insights.numberOfSkills} skills`,
  ]
    .filter(Boolean)
    .join("  ·  ");

  return (
    <div className="relative z-10 mx-auto w-full max-w-lg space-y-8 px-4 pb-24 pt-32">

      {/* Header */}
      <div className="animate-fade-in-up space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          {firstName}, what&apos;s your goal?
        </h1>
        {statLine && (
          <p className="text-sm text-zinc-600">{statLine}</p>
        )}
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="animate-fade-in-up space-y-3"
        style={{ animationDelay: "80ms" }}
      >
        <textarea
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="e.g. Land a Staff Engineer role at a top tech company"
          rows={3}
          autoFocus
          className={cn(
            "w-full resize-none rounded-xl border bg-white/[0.03] px-4 py-3.5 text-sm text-white placeholder-zinc-700",
            "focus:outline-none focus:ring-1",
            "transition-colors duration-150",
            goal.trim()
              ? "border-violet-500/40 focus:ring-violet-500/40"
              : "border-white/[0.08] focus:ring-white/[0.12]",
          )}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (goal.trim()) onSubmit(goal.trim());
            }
          }}
          aria-label="Career goal"
        />

        <button
          type="submit"
          disabled={!goal.trim()}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-150",
            goal.trim()
              ? "bg-violet-600 text-white hover:bg-violet-500 active:scale-[0.98] active:bg-violet-700"
              : "cursor-not-allowed bg-white/[0.04] text-zinc-700",
          )}
        >
          Prepare Chief of Staff Briefing
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </form>

      {/* Example goals */}
      <div
        className="animate-fade-in-up space-y-3"
        style={{ animationDelay: "160ms" }}
      >
        <p className="text-center text-xs text-zinc-700">Examples</p>
        <div className="flex flex-wrap justify-center gap-2">
          {EXAMPLE_GOALS.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setGoal(example)}
              className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-1.5 text-xs text-zinc-600 transition-colors duration-150 hover:border-white/[0.10] hover:text-zinc-400 active:scale-[0.98]"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* Upload different file */}
      <div className="animate-fade-in-up text-center" style={{ animationDelay: "240ms" }}>
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-zinc-700 transition-colors hover:text-zinc-500"
        >
          ← Upload a different archive
        </button>
      </div>
    </div>
  );
}
