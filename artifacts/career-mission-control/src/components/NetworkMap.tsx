"use client";

/**
 * NetworkMap.tsx
 *
 * Horizontal bar chart showing LinkedIn connections grouped by company.
 * Displays the top 20 companies sorted by connection count.
 */

interface NetworkMapProps {
  companyCounts: { company: string; count: number }[];
}

export function NetworkMap({ companyCounts }: NetworkMapProps) {
  const visible = companyCounts.slice(0, 20);
  if (visible.length === 0) return null;

  const max = visible[0]?.count ?? 1;

  return (
    <div
      role="img"
      aria-label={`Network map: top ${visible.length} companies by connection count`}
      className="space-y-2"
    >
      {visible.map(({ company, count }, i) => {
        const pct = Math.max(4, Math.round((count / max) * 100));
        const isTop = i < 3;

        return (
          <div
            key={company}
            className="flex items-center gap-3"
            aria-label={`${company}: ${count} connection${count === 1 ? "" : "s"}`}
          >
            <span className="w-32 shrink-0 truncate text-right text-[11px] text-zinc-600">
              {company}
            </span>
            <div className="flex flex-1 items-center gap-2">
              <div className="h-5 flex-1 overflow-hidden rounded-sm bg-white/[0.03]">
                <div
                  className={cn(
                    "h-full rounded-sm transition-all",
                    isTop ? "bg-violet-500/40" : "bg-white/[0.08]",
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-6 shrink-0 text-right font-mono text-[10px] text-zinc-700">
                {count}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
