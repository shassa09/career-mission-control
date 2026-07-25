/**
 * ResearchCitationCard.tsx
 *
 * A single source citation from You.com displayed inside the
 * Live Intelligence Panel.
 */

import type { ResearchCitation } from "@/types/ResearchCitation";

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function formatPublishedDate(iso?: string): string | null {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return null;
  }
}

interface ResearchCitationCardProps {
  citation: ResearchCitation;
  index: number;
}

export function ResearchCitationCard({ citation, index }: ResearchCitationCardProps) {
  const domain = getDomain(citation.url);
  const date = formatPublishedDate(citation.publishedDate);

  return (
    <a
      href={citation.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-3 rounded-lg border border-white/[0.05] bg-white/[0.02] p-3 transition-colors hover:border-white/[0.10] hover:bg-white/[0.03]"
    >
      {/* Citation number */}
      <span className="mt-0.5 shrink-0 font-mono text-[10px] text-zinc-700">
        [{index + 1}]
      </span>

      {/* Content */}
      <div className="min-w-0 flex-1 space-y-1">
        <p className="truncate text-sm font-medium text-zinc-300 group-hover:text-white transition-colors">
          {citation.title}
        </p>
        <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600">
          {citation.snippet}
        </p>
        <div className="flex items-center gap-2 text-[10px] text-zinc-700">
          <span className="font-mono">{domain}</span>
          {date && (
            <>
              <span>·</span>
              <span>{date}</span>
            </>
          )}
        </div>
      </div>

      {/* External link indicator */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="mt-0.5 h-3 w-3 shrink-0 text-zinc-800 group-hover:text-zinc-600 transition-colors"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
        />
      </svg>
    </a>
  );
}
