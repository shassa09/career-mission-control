---
name: API route conventions
description: Canonical patterns for all API routes in Career Mission Control — model, import, error handling, AbortController.
---

## Rule
All API routes must follow these conventions. Deviating causes silent inconsistencies.

## OpenAI import (server-only)
```typescript
import { openai } from "@workspace/integrations-openai-ai-server";
```
Never use `openai/index.ts` barrel — it was deleted. Import directly from the integrations package.

## Active model
`gpt-5.6-terra` — all routes standardised on this model. Do not use `gpt-4o` or any other.

## Error handling
Import `toClientError` from `@/lib/errors` and wrap all catch blocks:
```typescript
return NextResponse.json({ error: toClientError(err) }, { status: 500 });
```
This prevents raw error messages (which may leak internal details) from reaching the browser.

## Service layer separation
Prompt builders and system prompts live in `src/services/`, not inline in route files.
- `BRIEF_SYSTEM_PROMPT` + `buildBriefPrompt` → `src/services/execution/executionPlanner.ts`
- `REFINER_SYSTEM_PROMPT` + `buildRefinerPrompt` → `src/services/research/briefRefiner.ts`
- Chief of Staff prompt → `src/services/openai/chiefOfStaff.ts`

## AbortController (client-side fetch)
For long-running fetches (especially `/api/brief`), use AbortController, not a boolean flag:
```typescript
const controller = new AbortController();
fetch(url, { signal: controller.signal })
  .catch(err => { if (err.name === "AbortError") return; ... });
return () => controller.abort();
```

## Why
Consistency across routes simplifies debugging. The `toClientError` wrapper was added after discovering that raw OpenAI error objects leaked internal model names. The AbortController change prevents a React warning when unmounting during in-flight requests.
