---
name: UI Polish Pass Decisions
description: Design system conventions, animation utilities, and key constraints established during the premium polish pass.
---

## Parser label sync

`src/services/linkedin/parser.ts` emits 6 `onProgress` labels. These must stay
in sync with `PARSE_STEPS` in `upload-card.tsx`. Current labels:

1. "Importing career history"
2. "Parsing professional experience"
3. "Mapping career timeline"
4. "Discovering your skills"
5. "Loading your network"
6. "Building opportunity graph"

**Why:** The progress UI compares `currentStep` (from parser callback) against the
static `PARSE_STEPS` array to determine done/current/pending state. Mismatch means steps
never complete visually.

**How to apply:** When adding a parse stage in parser.ts, always add the matching
string to `PARSE_STEPS` in upload-card.tsx first.

## Animation utility classes (globals.css)

- `.animate-fade-in-up` — entrance: opacity 0 + translateY 10px → 1/0, 0.35s
- `.animate-fade-in` — opacity 0 → 1, 0.25s
- `.bar-fill` — scaleX(0 → 1) from left, 0.7s. Apply to score bar fill divs.
  Width must be set via inline `style`. Do NOT use `@keyframes` `!important`.
- `.check-appear` — scale(0) → scale(1) pop. Apply to checkbox check icons.

## Stagger pattern

Add `animationDelay` as inline style. Featured cards: 0/80/160ms.
Portfolio cards: `Math.min(i * 30, 240)ms`. Section reveals: 40ms apart.

## Loading screen copy principle

Loading stages must feel like **reasoning**, not file processing.
- Analysing stages: "Understanding your career journey…" → "Prioritising highest-impact actions…"
- Refining stages: "Processing live intelligence…" → "Finalising executive briefing…"
- Research terminal: per-company cycling messages in monospace terminal UI.

**Why:** User should feel the AI is thinking about their career, not parsing CSV files.

## Brand / copy rules

- No "Hackathon MVP" anywhere.
- No "coming soon" features — remove or don't show.
- Avoid "AI" in button labels. Use: "Prepare Chief of Staff Briefing", "Executive Briefing",
  "Recommended Action", "Pursue Opportunity".
- Dashboard primary section: "Today's Highest-Leverage Actions" (not "Opportunities").
- Hero subheading: "Your AI Chief of Staff for Your Career." (short, no buzzwords).

## Executive Confidence block

Appears at the top of OpportunityBrief (after title, before summary).
Shows `opportunity.confidence` as a percentage with explanation text and a fill bar.
Uses `.bar-fill` animation class.

## Compact card expand

Uses `maxHeight: expanded ? "640px" : "0px"` + `opacity` CSS transition inline.
Transition duration: 0.32s open / 0.2s close. No JS height measurement needed.
`overflow-hidden` on the wrapper div.
