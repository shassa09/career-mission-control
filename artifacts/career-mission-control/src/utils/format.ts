/**
 * Formats a date string to a readable relative label.
 * e.g. "Jan 2022 – Mar 2024" or "Jan 2022 – Present"
 */
export function formatDateRange(
  startDate: string,
  endDate?: string,
): string {
  const start = new Date(startDate).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  const end = endDate
    ? new Date(endDate).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "Present";
  return `${start} – ${end}`;
}

/**
 * Truncates a string to a max character count with an ellipsis.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength).trimEnd()}…`;
}

/**
 * Formats a numeric match score (0–100) to a display label.
 */
export function formatMatchScore(score: number): string {
  if (score >= 90) return "Excellent match";
  if (score >= 75) return "Strong match";
  if (score >= 60) return "Good match";
  if (score >= 40) return "Partial match";
  return "Weak match";
}
