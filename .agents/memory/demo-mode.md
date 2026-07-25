---
name: Demo Mode architecture
description: How Demo Mode is implemented across the app — data source, prop passing, and component behavior.
---

## Rule
Demo Mode allows full product experience without a real LinkedIn archive. Zero API calls; all data is pre-built fictional data for "Alex Rivera."

## Data source
`src/data/demoData.ts` — exports: `DEMO_GOAL`, `DEMO_MEMORY`, `DEMO_INSIGHTS`, `DEMO_RELATIONSHIPS`, `DEMO_REPORT`, `DEMO_ENGINE_OUTPUT`, `DEMO_BRIEF`, `DEMO_RESEARCH_PLAN`, `DEMO_RESEARCH_RESULTS`, `DEMO_REFINED_BRIEF`.

## Entry point
`home-client.tsx` → `handleLaunchDemo()` sets `demoMode: true`, loads all DEMO_* into state, skips upload/analyse phases, jumps directly to `phase: "report"`.

## Prop passing pattern
- `UploadCard`: `onDemo?: () => void` — renders "Try Demo" button when provided.
- `OpportunityDashboard`: `isDemoMode?: boolean` — shows amber demo banner at top.
- `OpportunityBrief`: `isDemoMode?`, `demoPlan?`, `demoResearchPlan?`, `demoResearchResults?`, `demoRefinedBrief?`, `onReset?` — when `isDemoMode=true`, the mount useEffect loads demo data instead of fetching `/api/brief`; Research Live button is hidden; pre-loaded research is shown with "Live Research Included" badge.

## Why
Demo Mode is essential for hackathon judges who don't have a LinkedIn archive handy. The pre-built data for Alex Rivera covers all 4 opportunity types, the full Opportunity Brief, and a complete Research Live session.

## How to apply
If adding a new component that behaves differently in demo mode: add `isDemoMode?: boolean` to its props, pass it from `home-client.tsx`, and gate the relevant API call or feature accordingly.
