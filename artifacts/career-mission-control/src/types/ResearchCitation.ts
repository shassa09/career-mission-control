/**
 * ResearchCitation.ts
 *
 * A single source citation retrieved from You.com.
 */

export interface ResearchCitation {
  /** Article or page title */
  title: string;
  /** Canonical URL */
  url: string;
  /** Best representative snippet (≤ 300 chars) */
  snippet: string;
  /** ISO date string when the article was published, if available */
  publishedDate?: string;
}
