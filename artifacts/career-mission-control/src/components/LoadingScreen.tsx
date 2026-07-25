"use client";

/**
 * LoadingScreen.tsx
 *
 * Full-screen animated progress indicator used during the AI analysis phase.
 *
 * Features:
 * - SVG progress ring (indeterminate)
 * - Stage text that crossfades between stages on a timer
 * - Stage dot indicators
 * - Optional sublabel (e.g. "847 relationships scored")
 */

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface LoadingScreenProps {
  stages: string[];
  /** Accent color family for the ring and active dot. Default: "violet" */
  color?: "violet" | "blue" | "emerald";
  /** How long to display each stage before advancing, in ms. Default: 1800 */
  stageInterval?: number;
  /** Optional secondary label below the stage text */
  sublabel?: string;
}

const RING_COLORS = {
  violet: "#7c3aed",
  blue:   "#3b82f6",
  emerald: "#10b981",
};

const DOT_ACTIVE = {
  violet: "bg-violet-500",
  blue:   "bg-blue-500",
  emerald: "bg-emerald-500",
};

export function LoadingScreen({
  stages,
  color = "violet",
  stageInterval = 1800,
  sublabel,
}: LoadingScreenProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (stages.length <= 1) return;

    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setStageIndex((i) => (i + 1) % stages.length);
        setVisible(true);
      }, 220);
    }, stageInterval);

    return () => clearInterval(interval);
  }, [stages, stageInterval]);

  const ringColor = RING_COLORS[color];
  const dotActive = DOT_ACTIVE[color];

  return (
    <div
      className="flex flex-col items-center gap-8"
      role="status"
      aria-live="polite"
      aria-label={`Loading: ${stages[stageIndex]}`}
    >
      {/* SVG ring */}
      <div className="relative h-16 w-16">
        <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle
            cx="18" cy="18" r="15.9"
            fill="none" strokeWidth="1.5"
            stroke="rgba(255,255,255,0.05)"
          />
          <circle
            cx="18" cy="18" r="15.9"
            fill="none" strokeWidth="1.5"
            strokeLinecap="round"
            stroke={ringColor}
            style={{
              strokeDasharray: 100,
              strokeDashoffset: 75,
              animation: "loading-spin 1.4s linear infinite",
            }}
          />
        </svg>
      </div>

      {/* Stage text */}
      <div className="space-y-2 text-center">
        <p
          className={cn(
            "text-sm font-medium text-white transition-opacity duration-200",
            visible ? "opacity-100" : "opacity-0",
          )}
          aria-atomic="true"
        >
          {stages[stageIndex]}
        </p>
        {sublabel && (
          <p className="text-xs text-zinc-700">{sublabel}</p>
        )}
      </div>

      {/* Stage dots */}
      {stages.length > 1 && (
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {stages.map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-1 rounded-full transition-all duration-300",
                i === stageIndex
                  ? `w-4 ${dotActive}`
                  : i < stageIndex
                    ? "w-1 bg-zinc-700"
                    : "w-1 bg-zinc-800",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
