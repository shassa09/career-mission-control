# Career Mission Control

**Your AI Chief of Staff for Your Career.**

Career Mission Control transforms your LinkedIn data into a personalized, agentic career strategy — complete with a live opportunity graph, executive briefings, and a 30-day action plan built specifically for you.

---

## Problem Statement

Career decisions are among the most consequential decisions a professional makes. Yet most people rely on generic advice, cold job applications, and gut instinct rather than data-driven intelligence. LinkedIn shows you who you know. ChatGPT gives you generic advice. Neither tells you what to do *specifically*, with *your* network and background, *right now*.

## Solution

Career Mission Control parses your LinkedIn archive (locally, in the browser), runs it through a multi-stage AI reasoning pipeline, and produces a prioritized **Opportunity Graph** with scored, ranked career moves — each with an Opportunity Brief, a 30-day execution plan, live market intelligence via You.com, and personalized outreach drafts.

It works like having a senior Chief of Staff who has read your entire career history and knows your network personally.

---

## Key Features

| Feature | Description |
|---|---|
| **Opportunity Graph** | Deterministic engine generating 15–30 scored career opportunities from LinkedIn data |
| **Chief of Staff Briefing** | AI executive summary identifying your single highest-leverage action |
| **Opportunity Brief** | Full per-opportunity brief: probability of success, risks, 30-day plan, outreach draft |
| **Research Live** | On-demand You.com web search to ground the brief in current market intelligence |
| **Brief Refinement** | AI enhances (never replaces) the original brief with live research findings |
| **Demo Mode** | Full product experience without a LinkedIn archive — one click |
| **Zero retention** | All data parsed locally; nothing stored after the session ends |

---

## Architecture Overview

```
LinkedIn ZIP (client-side parse)
         │
         ▼
   CareerMemory + CareerInsights
         │
         ├──► Relationship Engine → RelationshipProfiles
         │
         ▼
   /api/analyse (OpenAI)
         │
         ▼
   ChiefOfStaffReport
         │
         ▼
   Opportunity Engine (deterministic)
         │
         ▼
   OpportunityDashboard
         │
    [User selects opportunity]
         │
         ▼
   /api/brief (OpenAI) → ExecutionPlan
         │
   [User clicks "Research Live"]
         │
         ├──► /api/research-plan (OpenAI) → ResearchPlan
         │
         ├──► /api/research-live → You.com → ResearchResult[]
         │
         └──► /api/brief-refine (OpenAI) → RefinedBrief
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full technical deep-dive.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| AI | OpenAI GPT via Replit AI Integrations proxy |
| Live Research | You.com Research API |
| ZIP parsing | JSZip |
| CSV parsing | PapaParse |
| Icons | Lucide React |
| Package manager | pnpm (monorepo) |

---

## Folder Structure

```
src/
├── app/
│   ├── api/
│   │   ├── analyse/          # Chief of Staff analysis (Pass 1)
│   │   ├── brief/            # Opportunity Brief generation
│   │   ├── research-plan/    # AI research planner
│   │   ├── research-live/    # You.com research executor
│   │   └── brief-refine/     # Brief enhancement with live research
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/               # All UI components
├── data/
│   └── demoData.ts           # Pre-built Demo Mode data
├── lib/
│   ├── constants.ts
│   ├── errors.ts             # Client-safe error mapping
│   └── utils.ts
├── services/
│   ├── career/               # Career insights engine
│   ├── execution/            # Opportunity Brief prompt builder
│   ├── linkedin/             # ZIP parser, CSV parsers
│   ├── openai/               # Chief of Staff prompt builder
│   ├── opportunities/        # Deterministic opportunity engine
│   ├── relationships/        # Relationship scoring engine
│   ├── research/             # Research planner, normalizer, agent
│   └── you/                  # You.com API client
└── types/                    # All shared TypeScript interfaces
```

---

## Installation

```bash
# Clone the repository
git clone <repo-url>
cd career-mission-control

# Install dependencies (pnpm monorepo)
pnpm install

# Set environment variables (see below)
cp .env.example .env.local
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `AI_INTEGRATIONS_OPENAI_API_KEY` | Yes | OpenAI API key (via Replit AI Integrations proxy) |
| `AI_INTEGRATIONS_OPENAI_BASE_URL` | Yes | Replit OpenAI proxy base URL |
| `YOU_COM_API_KEY` | Yes | You.com Research API key |
| `SESSION_SECRET` | Optional | Session signing secret |

All secrets are managed through Replit's environment secrets system and never committed to source control.

## Running Locally

```bash
# Development
pnpm --filter @workspace/career-mission-control run dev

# Production build
pnpm --filter @workspace/career-mission-control run build

# Start production server
pnpm --filter @workspace/career-mission-control run start
```

The app will be available at `http://localhost:3000` (or the PORT assigned by Replit).

---

## Using the Application

### Personal Mode
1. Export your LinkedIn archive: LinkedIn Settings → Data Privacy → Get a copy of your data
2. Request the "Fast file only" export (available within 10 minutes)
3. Upload the ZIP to Career Mission Control
4. Enter your career goal
5. Explore your Opportunity Graph and pursue opportunities

### Demo Mode
Click **Try Demo** on the landing page to experience the full product with fictional data for Alex Rivera — no LinkedIn archive required.

---

## Future Roadmap

- **Resume upload** — parse PDF resumes alongside LinkedIn data
- **Job posting integration** — import and score specific job postings against your profile
- **Persistent sessions** — opt-in save with encrypted local storage
- **Team Intelligence** — aggregated network analysis for recruiting teams
- **Calendar integration** — auto-schedule outreach follow-ups
- **Multi-goal tracking** — manage multiple career tracks simultaneously

---

## Known Limitations

- LinkedIn ZIP export format varies by export version; very old archives may have missing CSV files
- You.com Research API results are limited to indexed content; very recent news (< 24h) may not appear
- The AI analysis assumes English-language career data
- Large LinkedIn archives (> 5,000 connections) may slow the client-side parse step
- Demo Mode data is fictional and for demonstration purposes only

---

## License

MIT License. See LICENSE for details.

---

*Built with [Replit](https://replit.com) · Powered by OpenAI and You.com*
