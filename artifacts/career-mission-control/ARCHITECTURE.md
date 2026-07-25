# Architecture — Career Mission Control

This document explains the technical architecture of Career Mission Control's five core systems.

---

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT (Browser)                          │
│                                                             │
│  LinkedIn ZIP ──► LinkedIn Parser ──► CareerMemory          │
│                                           │                  │
│                                    Career Insights           │
│                                    Relationship Engine       │
│                                           │                  │
│                              [fetch /api/analyse]           │
└─────────────────────────────────────────────────────────────┘
                                     │
┌─────────────────────────────────────────────────────────────┐
│                    SERVER (Next.js API Routes)               │
│                                                             │
│  /api/analyse ──► OpenAI ──► ChiefOfStaffReport             │
│                                           │                  │
│                         [client: Opportunity Engine]         │
│                                           │                  │
│  /api/brief ──► OpenAI ──► ExecutionPlan                    │
│                                           │                  │
│  /api/research-plan ──► OpenAI ──► ResearchPlan              │
│  /api/research-live ──► You.com ──► ResearchResult[]        │
│  /api/brief-refine ──► OpenAI ──► RefinedBrief              │
└─────────────────────────────────────────────────────────────┘
```

---

## System 1 — Opportunity Graph

**Files:** `src/services/opportunities/opportunityEngine.ts`

The Opportunity Graph is the core differentiator. It's a deterministic (no AI, no external API) engine that converts structured career data into a ranked list of 15–30 specific career moves.

### How it works

The engine generates opportunities across 8 categories:

| Category | Source data | Example |
|---|---|---|
| Relationship | RelationshipProfile[] | "Reach out to Jordan Lee at Plaid" |
| Company | ChiefOfStaffReport.companiesToTarget | "Apply to Stripe Director PM role" |
| Project | ChiefOfStaffReport.recommendedProjects | "Build Open Source Payments SDK" |
| Skill | ChiefOfStaffReport.blindSpots | "Get AWS certification" |
| Networking | Report + insights | "Attend SF Fintech Summit" |
| Personal Brand | Insights + goal | "Publish open banking article" |
| Learning | Report + insights | "Complete system design course" |
| Interview | Report + current company | "Practice Director PM case studies" |

### Composite scoring formula

```
score = impact×0.25 + likelihood×0.20 + effort×0.15
        + urgency×0.15 + strategicAlignment×0.20 + networkAdvantage×0.05
```

Where `effort` represents **ease** (higher = lower effort = better). This lets low-barrier, high-impact opportunities naturally float to the top.

Each dimension is 0–100. The composite is clamped to 0–100.

### Why deterministic?

The Opportunity Graph runs instantly (< 50ms) on the client side without any API calls. This makes the dashboard feel responsive and keeps the AI budget reserved for the qualitative reasoning in the brief and analysis passes.

---

## System 2 — Chief of Staff Reasoning

**Files:** `src/services/openai/chiefOfStaff.ts`, `src/app/api/analyse/route.ts`

The Chief of Staff pass converts raw career data into a qualitative strategic assessment.

### Input

```typescript
{
  memory: CareerMemory       // Full LinkedIn data
  insights: CareerInsights   // Derived metrics
  goal: string               // User's stated career goal
  relationships: RelationshipProfile[]  // Top 5 scored contacts
}
```

### Prompt design principles

1. **Specificity mandate**: The system prompt explicitly forbids generic advice. Every recommendation must reference specific companies, people, or data points from the user's actual career history.

2. **Relationship activation**: When high-value relationships exist (scored by the Relationship Engine), the prompt instructs the AI to name the person explicitly in the highest-leverage action.

3. **JSON-only output**: The model returns structured JSON using `response_format: { type: "json_object" }`, eliminating markdown parsing issues.

### Output

```typescript
{
  executiveSummary: string
  highestLeverageAction: {
    title, description, reason, expectedImpact, confidence
  }
  strengths: string[]
  blindSpots: string[]
  careerNarrative: string
  recommendedProjects: string[]
  companiesToTarget: string[]
  networkStrategy: string[]
}
```

---

## System 3 — Research Planner

**Files:** `src/services/research/researchPlanner.ts`, `src/app/api/research-plan/route.ts`

Before any You.com searches run, the Research Planner uses AI to determine *what* to research — avoiding wasted API calls and producing targeted, contextually relevant intelligence.

### Design principles

- **Max 3 entities** per session — prevents noise and keeps the UX scannable
- **Excluded entities with reasoning** — surfaces the AI's decision-making for transparency
- **Rationale per entity** — each research request explains *why* that entity is worth researching relative to this specific opportunity

### Output structure

```typescript
{
  opportunityId: string
  rationale: string           // Overall research strategy
  requests: [                 // Max 3
    {
      id, entity, entityType, query, rationale
    }
  ]
  excludedEntities: [         // With reasons (shown in dev mode)
    { entity, reason }
  ]
  generatedAt: string
}
```

---

## System 4 — Live Research Agent

**Files:** `src/services/research/liveResearchAgent.ts`, `src/services/you/youComClient.ts`, `src/services/research/researchNormalizer.ts`, `src/app/api/research-live/route.ts`

The Live Research Agent executes the ResearchPlan by searching You.com and normalizing the results into structured intelligence.

### Execution model

```
ResearchPlan.requests (max 3)
      │
      ├──► Promise.allSettled([...])   ← parallel execution
      │         │
      │    youComClient.searchYouCom() ← You.com Research API
      │         │
      │    researchNormalizer.normalizeResearchResult()
      │         │
      └──► ResearchResult[]           ← partial failures silently dropped
```

### Why You.com?

You.com's Research API provides grounded web search with structured JSON output — title, URL, snippet, and publish date per result. This is ideal for career intelligence: recent news about target companies, regulatory changes, and market dynamics are exactly the type of time-sensitive information that makes a brief more actionable.

### Confidence scoring

```
confidence = "High"   // if > 50% of hits mention the entity name
confidence = "Medium" // if 20-50% of hits mention the entity name
confidence = "Low"    // if < 20% of hits mention the entity name
```

### Normalization

Raw You.com hits are normalized into a `ResearchResult` with:
- Summary (first 3 snippets concatenated, max 600 chars)
- Key findings (top 5 snippet-or-description strings)
- Citations (top 5 hits with title, URL, snippet, date)
- Relevance score (0–100, computed from entity name frequency in results)

---

## System 5 — Opportunity Brief Refinement

**Files:** `src/services/research/briefRefiner.ts`, `src/app/api/brief-refine/route.ts`

Brief Refinement closes the loop — it takes an existing Opportunity Brief and live research results, and asks the AI to enhance (never replace) specific sections with evidence-backed intelligence.

### Design constraints

- **Additive only**: The original brief is always preserved client-side. Refinement updates are overlaid via `effectivePlan` — a memoized merge of the original plan and any refined fields.
- **Field-level tracking**: The AI returns `updatedFields: string[]` — the exact list of fields that changed. This powers the "Updated with Live Intelligence" badges on modified sections.
- **Non-blocking**: If refinement fails, the research results are still displayed. The brief remains usable.

### Merge pattern (client-side)

```typescript
const effectivePlan = useMemo(() => {
  if (!refinedBrief) return plan;
  return {
    ...plan,
    opportunitySummary: refinedBrief.opportunitySummary ?? plan.opportunitySummary,
    whyItMatters:       refinedBrief.whyItMatters       ?? plan.whyItMatters,
    probabilityOfSuccess: refinedBrief.probabilityOfSuccess ?? plan.probabilityOfSuccess,
    probabilityReasoning: refinedBrief.probabilityReasoning ?? plan.probabilityReasoning,
    weeklyPlan:         refinedBrief.weeklyPlan          ?? plan.weeklyPlan,
  };
}, [plan, refinedBrief]);
```

---

## Data Flow (end to end)

```
1. User uploads LinkedIn ZIP
   └── parseLinkedInZip() → CareerMemory (client-side, JSZip + PapaParse)

2. analyseCareer() → CareerInsights (client-side, deterministic)
   └── totalYearsExperience, network metrics, career progression

3. buildRelationshipProfiles() → RelationshipProfile[] (client-side)
   └── scored and ranked by strengthScore + opportunityScore

4. POST /api/analyse → ChiefOfStaffReport (server, OpenAI)
   └── executive summary, highest-leverage action, network strategy

5. buildOpportunities() → OpportunityEngineOutput (client-side, deterministic)
   └── 15-30 scored Opportunity objects across 8 categories

6. User selects opportunity → POST /api/brief → ExecutionPlan (server, OpenAI)
   └── 30-day plan, probability, checklist, outreach draft, interview prep

7. [Optional] User clicks "Research Live"
   a. POST /api/research-plan → ResearchPlan (server, OpenAI)
   b. POST /api/research-live → ResearchResult[] (server, You.com)
   c. POST /api/brief-refine → RefinedBrief (server, OpenAI)
   └── Brief enhanced in-place with live intelligence
```

---

## Privacy Architecture

| Concern | How it's handled |
|---|---|
| LinkedIn data | Parsed entirely in the browser (JSZip, PapaParse) — never uploaded |
| API call payloads | Only derived insights sent to API routes — not raw CSV data |
| Session storage | No server-side session; all state is in React useState |
| Research payloads | Only opportunity context + insights sent; not full connection list |
| Error messages | `toClientError()` maps all errors to generic strings before returning to browser |
| API keys | Managed via Replit environment secrets — never in client bundle |

---

## Component Architecture

```
HomeClient (state orchestrator)
├── UploadCard        (file parse pipeline)
├── GoalInput         (career goal collection)
├── LoadingScreen     (AI analysis progress)
├── OpportunityDashboard
│   ├── OpportunityCard (×N)
│   └── NetworkMap
└── OpportunityBrief
    ├── ResearchTimeline (live research progress)
    ├── LiveIntelligencePanel
    │   ├── EntityResultCard (×N)
    │   └── ResearchCitationCard (×N)
    ├── PreparationChecklist
    └── ExecutionTimeline
```

All business logic lives in `src/services/`. Components contain only rendering and interaction logic.
