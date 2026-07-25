# Hackathon Submission — Career Mission Control

---

## Short Description (50 words)

Career Mission Control is an AI Chief of Staff for your career. Upload your LinkedIn archive, state your goal, and receive a prioritized Opportunity Graph, executive briefing, and a 30-day action plan — enhanced by live web intelligence from You.com. Specific to you. Actionable today.

---

## Medium Description (150 words)

Career Mission Control transforms your LinkedIn data into a personal career strategy engine. Most career tools give you generic advice or passive job boards. This is different.

You upload your LinkedIn archive (parsed locally — nothing leaves your browser), state your career goal, and the AI Chief of Staff goes to work: analyzing your network, identifying hidden opportunities, and building a prioritized Opportunity Graph of 15–30 specific, scored career moves.

Select an opportunity and receive an Opportunity Brief: probability of success, potential risks, a personalized outreach draft to a named contact in your network, and a 30-day execution plan.

Hit "Research Live" and the agentic research pipeline fires — planning what to research, querying You.com for current market intelligence, and enhancing the brief with grounded, time-stamped findings.

Everything is specific to you. Nothing is generic. Your AI Chief of Staff is ready.

---

## Long Description (300 words)

Career decisions are among the most consequential decisions a professional makes — and most people make them with insufficient intelligence. LinkedIn tells you who you know. ChatGPT gives generic advice. Neither gives you an actionable strategy built specifically for your background, network, and goals.

Career Mission Control is the answer.

**The Opportunity Graph**: Upload your LinkedIn archive (parsed locally — zero data retention) and state your career goal. The system builds an Opportunity Graph: a ranked list of 15–30 specific career moves scored across six dimensions — impact, likelihood, effort, urgency, strategic alignment, and network advantage. Every opportunity is explained with reasoning, evidence, and recommended next steps.

**The Chief of Staff Briefing**: A multi-stage AI reasoning pipeline produces an executive summary identifying your single highest-leverage action. If you have a warm contact at your target company, the AI will name them. If your Stripe alumni network gives you an edge, the AI will quantify it. Advice is always specific, never generic.

**The Opportunity Brief**: Select any opportunity and receive a full brief: probability of success (with reasoning), potential risks, a 30-day execution plan with specific tasks, a preparation checklist, and — for relationship opportunities — a personalized outreach draft complete with LinkedIn message, email, and conversation starters.

**Research Live**: The agentic research loop. Click "Research Live" and the system reasons about what intelligence would improve the brief, queries You.com for current market data, normalizes the results, and uses a second AI pass to enhance (never replace) the original brief with grounded, cite-linked findings. Updated sections are marked with "Live Intelligence" badges.

**Privacy-first**: All LinkedIn data is parsed in the browser. No raw data is sent to any server. API routes receive only derived insights. Nothing is stored after the session ends.

---

## Technical Overview

Career Mission Control is a Next.js 15 application using the App Router with server-side API routes for all AI and external API calls. The client-side codebase is TypeScript throughout, with Tailwind CSS for styling.

**Five technical systems:**

1. **LinkedIn Parser** — JSZip + PapaParse parsing pipeline with fuzzy column matching for export version compatibility. Runs entirely in the browser.

2. **Opportunity Engine** — Deterministic (no AI) engine that generates 15–30 scored career opportunities using a weighted composite formula across six dimensions. Runs in < 50ms on the client.

3. **Chief of Staff Reasoning** — OpenAI GPT with a strict specificity mandate: every recommendation must reference actual data from the user's career history. JSON-only output mode ensures reliable parsing.

4. **Research Planner + Live Research Agent** — AI determines what intelligence is needed (max 3 entities), You.com fetches it, and a normalizer converts raw hits into structured ResearchResult objects with confidence scoring and citations.

5. **Brief Refinement** — A second AI pass enhances specific sections of the Opportunity Brief with live research findings. Field-level tracking (`updatedFields[]`) powers the "Updated with Live Intelligence" UI badges.

---

## Innovation Summary

The core innovation is the **agentic research loop**: rather than running blanket web searches (which produces noise), the system first plans what intelligence is needed — using AI to reason about which entities would most improve a specific career recommendation — and only then executes targeted searches. This planning-before-searching approach mirrors how a real Chief of Staff would brief before a meeting.

The second innovation is the **Opportunity Graph**: a deterministic, AI-free scoring engine that produces specific, ranked career moves instantly. This separates the "what should I do" question (fast, local, deterministic) from the "why and how specifically" question (AI-powered, deeper). Most career AI tools conflate these — which is why they're slow and generic.

---

## Why You.com

You.com's Research API was chosen for three specific reasons:

1. **Structured output**: Returns `title`, `url`, `snippet`, and `publishedDate` per result — exactly what career intelligence needs. No HTML scraping or LLM extraction required.

2. **Recency**: Career decisions are time-sensitive. A Director PM role at Plaid that was posted last week matters. You.com consistently surfaces recent content.

3. **Citation quality**: The source URLs and publish dates are reliable enough to display directly in the product as citations — building user trust in the research results.

The Research API fits the use case perfectly: focused, factual, citable intelligence about companies, people, and market trends.

---

## Agentic Workflow Explanation

The research pipeline follows a Reason → Research → Refine pattern:

```
[User intent: "Research Live" button click]
         ▼
[Reason] POST /api/research-plan
  → AI plans what to research: max 3 entities, with rationale
  → AI explains what is excluded and why
         ▼
[Research] POST /api/research-live
  → Parallel You.com searches for each planned entity
  → Normalization: confidence scoring, citation extraction
  → Partial failures silently dropped
         ▼
[Refine] POST /api/brief-refine
  → AI enhances specific sections of the existing brief
  → Returns only changed fields + updatedFields[]
  → Client merges additively: original brief always preserved
```

The agent makes three sequential decisions: *what to research*, *what the research found*, and *how to update the recommendation*. Each step is observable in developer mode.

---

## Privacy Approach

Privacy is a first-class architectural concern, not an afterthought:

- **Local parsing**: The LinkedIn ZIP is parsed entirely in the browser using JSZip and PapaParse. The raw file is never sent to a server.
- **Minimal payloads**: API routes receive only derived insights (CareerInsights, a list of scored relationships), not raw connection data or personal information.
- **No persistence**: All application state lives in React `useState`. Closing the browser tab destroys the session. Nothing is stored in cookies, localStorage, or any database.
- **Error sanitization**: `toClientError()` maps all server errors to generic strings before returning to the browser, preventing internal API error messages from reaching users.
- **Environment secrets**: API keys are managed via Replit's environment secrets system and are never exposed in the client bundle.

---

## Future Roadmap

**Q3 2026**
- Resume PDF parsing alongside LinkedIn archive
- Job posting import — score any job against your profile
- Multi-goal session management

**Q4 2026**
- Persistent encrypted sessions (opt-in)
- Team Intelligence — aggregated network analysis for recruiting teams
- Slack integration for outreach reminder follow-ups

**2027**
- Mobile app (React Native + Expo)
- Real-time job market signals (funding rounds, layoffs, expansions)
- AI-negotiated referral network — warm intro automation

---

## Commercialization Vision

**B2C (Individual)**: Subscription at $29/month for unlimited analyses, persistent history, and Research Live credits. Target: career-focused professionals in transition, returning to workforce, or targeting promotion.

**B2B (Teams)**: Team Intelligence tier at $299/month for 10-seat teams. Aggregated network analysis shows hiring managers which internal employees have the warmest paths into target companies or candidates.

**Enterprise**: White-label Chief of Staff engine for outplacement firms, executive recruiters, and career coaching platforms. API access to the Opportunity Graph and Brief generation with custom models.

TAM: 800M LinkedIn users globally. 15% are actively exploring career transitions at any given time. Monetizing 0.1% at $29/month = $350M ARR.
