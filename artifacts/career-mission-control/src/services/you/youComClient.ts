/**
 * youComClient.ts
 *
 * Sole caller of the You.com Research API.
 *
 * IMPORTANT: This module is server-side only.
 * No component, hook, or client service may import this directly.
 * All You.com access must go through this module.
 */

const YOU_COM_BASE = "https://api.ydc-index.io";
const DEFAULT_TIMEOUT_MS = 15_000;
const DEFAULT_MAX_RESULTS = 10;

// ─── Response types ───────────────────────────────────────────────────────────

export interface YouHit {
  title: string;
  url: string;
  description: string;
  snippets: string[];
  publishedDate?: string;
}

export interface YouSearchResponse {
  query: string;
  hits: YouHit[];
}

// ─── Error class ──────────────────────────────────────────────────────────────

export class YouComError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "YouComError";
  }
}

// ─── Client ───────────────────────────────────────────────────────────────────

/**
 * Executes a single You.com web search and returns structured hits.
 *
 * @throws {YouComError} if the API key is missing, the request fails, or the
 *   response cannot be parsed.
 */
export async function searchYouCom(
  query: string,
  maxResults = DEFAULT_MAX_RESULTS,
): Promise<YouSearchResponse> {
  const apiKey = process.env.YOU_COM_API_KEY;
  if (!apiKey) {
    throw new YouComError(
      "YOU_COM_API_KEY is not configured. Set it in environment secrets.",
    );
  }

  const url = new URL(`${YOU_COM_BASE}/search`);
  url.searchParams.set("query", query);
  url.searchParams.set("num_web_results", String(maxResults));

  let res: Response;
  try {
    res = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "X-API-Key": apiKey,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
    });
  } catch (err) {
    throw new YouComError(
      `You.com request failed: ${err instanceof Error ? err.message : String(err)}`,
      undefined,
      err,
    );
  }

  if (!res.ok) {
    throw new YouComError(
      `You.com API returned ${res.status} ${res.statusText}`,
      res.status,
    );
  }

  let data: { hits?: unknown[] };
  try {
    data = (await res.json()) as { hits?: unknown[] };
  } catch {
    throw new YouComError("You.com returned non-JSON response");
  }

  const hits: YouHit[] = (data.hits ?? []).map((h: any) => ({
    title: String(h.title ?? ""),
    url: String(h.url ?? ""),
    description: String(h.description ?? h.snippet ?? ""),
    snippets: Array.isArray(h.snippets)
      ? (h.snippets as unknown[]).map(String)
      : [],
    publishedDate: h.published_date ?? h.publishedDate ?? undefined,
  }));

  return { query, hits };
}
