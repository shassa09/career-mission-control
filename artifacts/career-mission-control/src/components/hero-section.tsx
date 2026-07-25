/**
 * hero-section.tsx
 *
 * Landing headline, subheading, and features row.
 * Staggered fade-in-up entrance on mount.
 */

import { BarChart2, Zap, CalendarDays } from "lucide-react";

const FEATURES = [
  { icon: BarChart2, label: "Opportunity Graph" },
  { icon: Zap,        label: "Live Intelligence" },
  { icon: CalendarDays, label: "30-Day Plan" },
] as const;

export function HeroSection() {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      {/* Headline */}
      <h1
        className="animate-fade-in-up max-w-xl text-balance text-5xl font-bold tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl"
        style={{ animationDelay: "0ms" }}
      >
        Career{" "}
        <span className="bg-gradient-to-br from-violet-400 via-indigo-400 to-blue-500 bg-clip-text text-transparent">
          Mission
        </span>{" "}
        Control
      </h1>

      {/* Subheading */}
      <p
        className="animate-fade-in-up max-w-xs text-balance text-base text-zinc-500 sm:text-lg"
        style={{ animationDelay: "80ms" }}
      >
        Your AI Chief of Staff for Your Career.
      </p>

      {/* Feature row */}
      <div
        className="animate-fade-in-up flex items-center gap-2 sm:gap-4"
        style={{ animationDelay: "160ms" }}
      >
        {FEATURES.map(({ icon: Icon, label }, idx) => (
          <span key={label} className="flex items-center gap-1.5 sm:gap-2">
            {idx > 0 && (
              <span className="h-3 w-px bg-white/[0.08]" aria-hidden="true" />
            )}
            <span className="flex items-center gap-1 text-[11px] font-medium text-zinc-600 sm:text-xs">
              <Icon className="h-3 w-3 text-zinc-700" strokeWidth={1.5} aria-hidden="true" />
              {label}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
