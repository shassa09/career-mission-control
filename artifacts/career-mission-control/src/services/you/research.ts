/**
 * research.ts
 *
 * Company research adapter.
 * Used by /api/research (the legacy company-level research endpoint).
 *
 * Translates YouHit[] into the CompanyResearch type expected by the dashboard.
 */

import { searchYouCom, YouComError } from "./youComClient";
import type { CompanyResearch } from "@/types/CompanyResearch";

/**
 * Researches a company and returns a CompanyResearch result.
 * Never throws — errors are returned as status "error".
 */
export async function researchCompany(company: string): Promise<CompanyResearch> {
  try {
    const query = `${company} company news hiring announcements recent developments ${new Date().getFullYear() - 1} ${new Date().getFullYear()}`;
    const response = await searchYouCom(query, 10);

    const hits = response.hits.map((h) => ({
      title: h.title,
      url: h.url,
      description: h.description || h.snippets[0] || "",
      snippets: h.snippets.slice(0, 3),
    }));

    return { company, status: "done", hits };
  } catch (err) {
    const message =
      err instanceof YouComError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Research failed";
    return { company, status: "error", hits: [], error: message };
  }
}
