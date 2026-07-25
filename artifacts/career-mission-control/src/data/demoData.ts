/**
 * demoData.ts
 *
 * Pre-built fictional demonstration data for "Alex Rivera" — a Senior PM
 * at a Series B fintech startup with ex-Stripe and ex-Square pedigree.
 *
 * Used by Demo Mode to skip all API calls and show the full product
 * experience instantly. Every piece of data here is fictional.
 */

import type { CareerMemory } from "@/types";
import type { CareerInsights } from "@/types/CareerInsights";
import type { ChiefOfStaffReport } from "@/types/ChiefOfStaffReport";
import type { RelationshipProfile } from "@/types/RelationshipProfile";
import type { Opportunity } from "@/types/Opportunity";
import type { OpportunityEngineOutput } from "@/services/opportunities/opportunityEngine";
import type { ExecutionPlan } from "@/types/ExecutionPlan";
import type { ResearchPlan } from "@/types/ResearchPlan";
import type { ResearchResult } from "@/types/ResearchResult";
import type { RefinedBrief } from "@/types/RefinedBrief";

// ─── Profile ──────────────────────────────────────────────────────────────────

export const DEMO_GOAL =
  "Land a Director of Product or VP of Product role at a growth-stage fintech company";

export const DEMO_MEMORY: CareerMemory = {
  name: "Alex Rivera",
  headline: "Senior Product Manager · Fintech & Payments · ex-Stripe, Square",
  location: "San Francisco, CA",
  summary:
    "Product leader with 7+ years building payments infrastructure and consumer financial products at companies scaling from seed to unicorn. Led core checkout at Stripe through 3x volume growth, launched international expansion at Square. Now driving product strategy at Series B fintech Paysmith ($85M raised). Specialties: developer tooling, API products, open banking, go-to-market.",
  industry: "Financial Services",
  positions: [
    {
      title: "Senior Product Manager",
      company: "Paysmith",
      startDate: "Jan 2023",
      endDate: "",
      isCurrent: true,
    },
    {
      title: "Product Manager — Core Checkout & APIs",
      company: "Stripe",
      startDate: "Mar 2019",
      endDate: "Dec 2022",
      isCurrent: false,
    },
    {
      title: "Product Analyst",
      company: "Square",
      startDate: "Jun 2017",
      endDate: "Feb 2019",
      isCurrent: false,
    },
  ],
  companies: ["Paysmith", "Stripe", "Square"],
  jobTitles: ["Senior Product Manager", "Product Manager", "Product Analyst"],
  skills: [
    "Product Strategy", "Payments Infrastructure", "API Design", "SQL", "A/B Testing",
    "User Research", "Product Roadmapping", "OKRs", "Go-to-Market Strategy",
    "Cross-functional Leadership", "Developer Tools", "Open Banking", "Data Analysis",
    "Figma", "Python", "Jira", "Confluence", "B2B SaaS", "Agile", "Stakeholder Management",
    "Competitive Analysis", "Pricing Strategy", "Financial Products", "Risk & Compliance",
    "Customer Discovery",
  ],
  connections: [
    { name: "Jordan Lee", company: "Plaid", title: "Director of Product Management", connectedOn: "Mar 2020" },
    { name: "Sam Park", company: "Brex", title: "VP of Product", connectedOn: "Jan 2021" },
    { name: "Taylor Kim", company: "Rippling", title: "Head of Recruiting", connectedOn: "Nov 2022" },
    { name: "Chris Wang", company: "Andreessen Horowitz", title: "Partner", connectedOn: "Jun 2023" },
    { name: "Morgan Davis", company: "Mercury", title: "Head of Product", connectedOn: "Aug 2019" },
    { name: "Jamie Zhao", company: "Stripe", title: "Engineering Manager", connectedOn: "Apr 2020" },
    { name: "Riley Thompson", company: "Plaid", title: "Senior PM", connectedOn: "Sep 2021" },
    { name: "Drew Santos", company: "Chime", title: "Product Director", connectedOn: "Feb 2022" },
    { name: "Casey Liu", company: "Coinbase", title: "Group PM", connectedOn: "Jul 2022" },
    { name: "Quinn Patel", company: "Robinhood", title: "Senior PM", connectedOn: "Oct 2023" },
  ],
};

// ─── Insights ─────────────────────────────────────────────────────────────────

export const DEMO_INSIGHTS: CareerInsights = {
  totalYearsExperience: 7,
  currentCompany: "Paysmith",
  previousCompanies: ["Stripe", "Square"],
  numberOfCompanies: 3,
  numberOfSkills: 25,
  numberOfConnections: 847,
  careerProgressionSummary: "Product Analyst → PM at high-growth fintechs → Senior PM leading product strategy",
  largestNetworkCompany: "Stripe",
  topNetworkCompanies: [
    { company: "Stripe", count: 94 },
    { company: "Square", count: 67 },
    { company: "Plaid", count: 41 },
    { company: "Brex", count: 38 },
    { company: "Rippling", count: 29 },
    { company: "Chime", count: 24 },
    { company: "Mercury", count: 21 },
    { company: "Coinbase", count: 18 },
    { company: "Robinhood", count: 15 },
    { company: "Affirm", count: 13 },
  ],
  topNetworkTitles: [
    { title: "Product Manager", count: 112 },
    { title: "Software Engineer", count: 98 },
    { title: "Engineering Manager", count: 54 },
    { title: "Designer", count: 41 },
    { title: "Product Designer", count: 37 },
    { title: "Senior PM", count: 33 },
    { title: "Data Scientist", count: 28 },
    { title: "Founder", count: 22 },
    { title: "VP of Engineering", count: 19 },
    { title: "Head of Product", count: 16 },
  ],
  mostCommonIndustries: [
    { industry: "Financial Services", count: 298 },
    { industry: "Technology", count: 241 },
    { industry: "Fintech", count: 187 },
    { industry: "SaaS", count: 64 },
    { industry: "Venture Capital", count: 31 },
    { industry: "Consulting", count: 26 },
  ],
  careerTimeline: [
    {
      title: "Senior Product Manager",
      company: "Paysmith",
      startDate: "Jan 2023",
      endDate: null,
      isCurrent: true,
      durationYears: 3.5,
    },
    {
      title: "Product Manager — Core Checkout & APIs",
      company: "Stripe",
      startDate: "Mar 2019",
      endDate: "Dec 2022",
      isCurrent: false,
      durationYears: 3.8,
    },
    {
      title: "Product Analyst",
      company: "Square",
      startDate: "Jun 2017",
      endDate: "Feb 2019",
      isCurrent: false,
      durationYears: 1.7,
    },
  ],
  interestingFindings: [
    "Former Stripe colleague Jordan Lee is now Director of Product Management at Plaid — a direct warm path in",
    "94 Stripe alumni in your network — the highest-value talent pipeline in fintech",
    "Sam Park at Brex holds VP Product — Brex is actively scaling its PM team in 2026",
    "Morgan Davis at Mercury is an ex-Square colleague — shared history creates instant trust",
    "Your Plaid network density (41 connections) exceeds 95% of PM candidates applying there",
  ],
};

// ─── Relationships ────────────────────────────────────────────────────────────

export const DEMO_RELATIONSHIPS: RelationshipProfile[] = [
  {
    id: "jordan-lee",
    name: "Jordan Lee",
    headline: "Director of Product Management",
    title: "Director of Product Management",
    company: "Plaid",
    location: "San Francisco, CA",
    connectionDate: "Mar 2020",
    lastInteractionDate: "Mar 2020",
    relationshipType: "Former Coworker",
    strengthScore: 84,
    opportunityScore: 95,
    sharedCompanies: ["Stripe"],
    sharedSkills: [],
    messageCount: 0,
    mutualConnections: 0,
    notes: "Worked together on Stripe's checkout team 2020–2022. Jordan moved to Plaid in early 2023 and has been building out the PM org. Likely aware of open senior PM or Director roles.",
  },
  {
    id: "sam-park",
    name: "Sam Park",
    headline: "VP of Product",
    title: "VP of Product",
    company: "Brex",
    location: "San Francisco, CA",
    connectionDate: "Jan 2021",
    lastInteractionDate: "Jan 2021",
    relationshipType: "Peer",
    strengthScore: 61,
    opportunityScore: 79,
    sharedCompanies: [],
    sharedSkills: [],
    messageCount: 0,
    mutualConnections: 0,
    notes: "Connected via the SF fintech PM community. Sam has posted about Brex's expansion into SMB banking products. Potential fit for a senior PM role.",
  },
  {
    id: "morgan-davis",
    name: "Morgan Davis",
    headline: "Head of Product",
    title: "Head of Product",
    company: "Mercury",
    location: "San Francisco, CA",
    connectionDate: "Aug 2019",
    lastInteractionDate: "Aug 2019",
    relationshipType: "Former Coworker",
    strengthScore: 71,
    opportunityScore: 74,
    sharedCompanies: ["Square"],
    sharedSkills: [],
    messageCount: 0,
    mutualConnections: 0,
    notes: "Worked together at Square on Cash App International expansion. Mercury is growing rapidly in the developer banking space.",
  },
  {
    id: "taylor-kim",
    name: "Taylor Kim",
    headline: "Head of Recruiting",
    title: "Head of Recruiting",
    company: "Rippling",
    location: "San Francisco, CA",
    connectionDate: "Nov 2022",
    lastInteractionDate: "Nov 2022",
    relationshipType: "Recruiter",
    strengthScore: 48,
    opportunityScore: 68,
    sharedCompanies: [],
    sharedSkills: [],
    messageCount: 0,
    mutualConnections: 0,
    notes: "Rippling is aggressively hiring senior PMs for their HR + Payments convergence products.",
  },
  {
    id: "chris-wang",
    name: "Chris Wang",
    headline: "Partner",
    title: "Partner",
    company: "Andreessen Horowitz",
    location: "Menlo Park, CA",
    connectionDate: "Jun 2023",
    lastInteractionDate: "Jun 2023",
    relationshipType: "Investor",
    strengthScore: 32,
    opportunityScore: 62,
    sharedCompanies: [],
    sharedSkills: [],
    messageCount: 0,
    mutualConnections: 0,
    notes: "a16z portfolio includes several fintech companies that could benefit from Alex's payments expertise.",
  },
];

// ─── Chief of Staff Report ────────────────────────────────────────────────────

export const DEMO_REPORT: ChiefOfStaffReport = {
  executiveSummary:
    "Alex Rivera sits at a rare intersection: ex-Stripe credibility, a dense fintech network, and 7 years of compounding payments expertise — exactly the profile growth-stage fintechs recruit for Director and VP Product roles in 2026.\n\nThe critical insight from the data is not the open market — it's the network. Jordan Lee's move from Stripe to Plaid as Director of PM is the highest-value signal in Alex's LinkedIn graph. This is not a cold opportunity: it's a warm path into one of fintech's fastest-growing product organizations, backed by shared work history and mutual trust. Plaid's open banking expansion, announced in March 2026, creates a specific and time-sensitive entry point.\n\nThe second-order opportunity is Alex's Stripe alumni network (94 connections) — a talent community that disproportionately seeds fintech leadership. Building a minimal public presence in this community (one insightful post on open banking or API monetization) would generate inbound before any outbound campaign.",
  highestLeverageAction: {
    title: "Message Jordan Lee at Plaid for a Director PM Introduction",
    description:
      "Send Jordan a concise LinkedIn DM referencing your shared Stripe checkout work and asking for a 20-minute call to learn about Plaid's PM org and upcoming leadership needs. Keep it collegial, not transactional.",
    reason:
      "Jordan is a former colleague with shared context, now a Director of PM at Plaid — a company whose open banking expansion directly maps to Alex's payments expertise. This is the single highest-probability path to a Director interview without a cold application.",
    expectedImpact:
      "70%+ probability of a warm introduction to Plaid's hiring pipeline within 2–3 weeks. Even if no role is open, Jordan becomes a key relationship in the Director PM network.",
    confidence: 82,
  },
  strengths: [
    "Stripe pedigree — immediately signals quality to fintech hiring managers",
    "Deep payments domain expertise (checkout, APIs, open banking) — rare at Director level",
    "847-connection network with 41 Plaid employees — exceptional density for a target company",
    "Series B → leadership track experience — demonstrates scaled execution, not just ideation",
  ],
  blindSpots: [
    "No public thought leadership — PM Directors at top fintechs are expected to have a visible point of view",
    "No formal 'Director' title yet — application materials need to frame scope of impact, not just tenure",
    "Limited advisory or board experience — peers in target roles often have 1–2 advisory slots on their profile",
  ],
  careerNarrative:
    "Alex's career tells a clear story: from analyst at Square (learning financial product fundamentals) to PM at Stripe (scaling the payment layer that powers the internet) to Senior PM at a Series B startup (demonstrating the ability to build from 0→1 without the safety net). Each move was intentional and additive.\n\nThe next chapter is equally clear: take the payments expertise and leadership muscle into a Director role at a company where open banking is core to the business model — not a side initiative. Plaid, Brex, or Mercury represent companies where Alex's exact background would have outsized impact in year one.",
  recommendedProjects: [
    "Open Source Payments SDK — demonstrate API product depth publicly on GitHub; directly signals Director-level thinking to Plaid and Stripe teams",
    "Public writing: 'What Stripe taught me about API monetization' — establishes visible expertise before the interview circuit begins",
  ],
  companiesToTarget: [
    "Plaid — open banking expansion + warm path via Jordan Lee + 41-connection density",
    "Brex — scaling SM B banking products + Sam Park at VP level + active PM hiring",
    "Mercury — developer banking growth + Morgan Davis warm connection + ex-Square alignment",
    "Rippling — payments + HR convergence + Taylor Kim recruiting contact",
  ],
  networkStrategy: [
    "Message Jordan Lee first — warm Stripe connection → Plaid Director PM path",
    "Engage Sam Park's LinkedIn content for 1 week before outreach to Brex",
    "Reconnect with Morgan Davis at Mercury using shared Square history as the opener",
    "Ask Chris Wang at a16z for introductions to fintech portfolio companies with open senior PM roles",
  ],
};

// ─── Opportunities ────────────────────────────────────────────────────────────

const plaidOpp: Opportunity = {
  id: "opp-001",
  title: "Director of Product — Plaid Open Banking",
  type: "Company",
  score: 89,
  scoreBreakdown: {
    impact: 95,
    likelihood: 78,
    effort: 72,
    urgency: 88,
    strategicAlignment: 95,
    networkAdvantage: 97,
  },
  confidence: 86,
  estimatedImpact: "Director-level role at category-defining fintech — 40–60% comp uplift",
  estimatedEffort: "Medium",
  timeHorizon: "This Month",
  status: "open",
  reasoning:
    "Plaid's March 2026 open banking expansion created 3 Director PM openings. Alex has a warm path via Jordan Lee (former Stripe colleague, now Director PM at Plaid), 41 connections inside the company, and domain expertise in exactly the API products Plaid is scaling.",
  whyNow:
    "Plaid's Series D hiring wave is active right now. Jordan Lee joined in 2023 and is building out the team — the window for warm introductions from known Stripe alumni is narrow.",
  whyBetter:
    "Warm path eliminates the 94% resume drop rate at competitive fintechs. Alex's Stripe checkout experience directly maps to Plaid's link-token API team needs.",
  recommendedActions: [
    "Message Jordan Lee on LinkedIn with a concise, collegial note referencing shared Stripe work",
    "Research Plaid's open banking roadmap from recent engineering blog posts and conference talks",
    "Update LinkedIn headline to 'Senior PM | Payments Infrastructure & Open Banking | ex-Stripe'",
    "Prepare a 2-minute story about how your Stripe API work increased developer adoption",
  ],
  supportingEvidence: [
    "41 Plaid connections — top 5% of PM candidates by network density",
    "Jordan Lee: shared Stripe checkout team, now Director PM at Plaid",
    "Plaid open banking announcement: March 2026 — active hiring phase",
    "Alex's payments API experience directly matches Plaid's Link token product scope",
  ],
};

const brexOpp: Opportunity = {
  id: "opp-002",
  title: "Warm Intro to Brex VP Product via Sam Park",
  type: "Relationship",
  score: 83,
  scoreBreakdown: {
    impact: 88,
    likelihood: 82,
    effort: 85,
    urgency: 75,
    strategicAlignment: 88,
    networkAdvantage: 80,
  },
  confidence: 79,
  estimatedImpact: "Senior PM or Director role at Brex — $250K–$320K+ total comp",
  estimatedEffort: "Low",
  timeHorizon: "This Month",
  status: "open",
  reasoning:
    "Sam Park (VP Product at Brex) is a direct connection from the SF fintech PM community. Brex is scaling its SMB banking products and posted 4 Director PM roles in Q1 2026.",
  whyNow:
    "Brex's SMB expansion is the company's biggest product bet since the corporate card. Director PM hires for this initiative are happening now, not in 6 months.",
  whyBetter:
    "A direct introduction from the VP of Product bypasses all screening. Alex's B2B payments background is a direct fit for Brex's SMB product direction.",
  recommendedActions: [
    "Engage Sam Park's last 3 LinkedIn posts with thoughtful comments before direct outreach",
    "Send a brief LinkedIn DM referencing Brex's SMB banking announcement and Alex's B2B payments background",
    "Research Brex's tech stack and recent product announcements",
    "Prepare talking points on developer-facing B2B product strategy",
  ],
  supportingEvidence: [
    "Sam Park: VP Product at Brex, direct LinkedIn connection",
    "Brex Q1 2026: 4 Director PM job postings for SMB Banking product line",
    "Alex's Square + Stripe B2B experience maps directly to Brex's target customer",
  ],
};

const projectOpp: Opportunity = {
  id: "opp-003",
  title: "Open Source Payments SDK — Portfolio Signal",
  type: "Project",
  score: 74,
  scoreBreakdown: {
    impact: 82,
    likelihood: 90,
    effort: 60,
    urgency: 55,
    strategicAlignment: 85,
    networkAdvantage: 45,
  },
  confidence: 82,
  estimatedImpact: "Inbound interview requests from Plaid, Stripe, and Mercury engineering leadership",
  estimatedEffort: "Medium",
  timeHorizon: "This Quarter",
  status: "open",
  reasoning:
    "Director PM candidates at API-first fintechs are expected to demonstrate developer empathy through public artifacts. An open source payments SDK with good documentation would validate Alex's technical depth independently of employer brand.",
  whyNow:
    "Open banking regulatory changes (effective Q3 2026) make this the highest-signal topic in fintech right now. A timely project gets organic traction.",
  whyBetter:
    "Unlike a blog post, a working SDK demonstrates builder credibility — the #1 differentiator that separates Director PM candidates at Stripe-caliber companies.",
  recommendedActions: [
    "Define a narrow scope: a TypeScript SDK for open banking data normalization",
    "Ship a v0.1 to GitHub with thorough README and usage examples within 3 weeks",
    "Post about the project on LinkedIn and Hacker News with the framing 'what I learned from Stripe'",
    "Track GitHub stars as a proxy for community signal when sending to hiring managers",
  ],
  supportingEvidence: [
    "Alex's Stripe API experience provides authentic depth for this type of project",
    "Open banking regulatory change Q3 2026 creates immediate relevance",
    "Plaid, Mercury, and Brex engineering blogs all discuss open banking SDK tooling as a gap",
  ],
};

const advisorOpp: Opportunity = {
  id: "opp-004",
  title: "Fintech Startup Advisor Role via a16z Network",
  type: "Networking",
  score: 67,
  scoreBreakdown: {
    impact: 72,
    likelihood: 65,
    effort: 80,
    urgency: 45,
    strategicAlignment: 70,
    networkAdvantage: 62,
  },
  confidence: 68,
  estimatedImpact: "0.1–0.25% equity + executive network expansion + Director-level credibility signal",
  estimatedEffort: "Low",
  timeHorizon: "This Quarter",
  status: "open",
  reasoning:
    "Chris Wang (Partner at a16z) is a LinkedIn connection. A16z portfolio includes 12 fintech companies currently seeking payments-domain advisors. Advisory slots build the 'Director-level' profile narrative.",
  whyNow:
    "Seed and Series A fintechs in the a16z portfolio are staffing advisory boards before their Series B pitches in H2 2026.",
  whyBetter:
    "An advisory role converts Alex's payments expertise into equity and executive credibility without leaving a day job — the highest ROI use of 2–4 hours per month.",
  recommendedActions: [
    "Ask Chris Wang for introductions to a16z fintech portfolio companies seeking payment product advisors",
    "Prepare a one-paragraph advisor bio emphasizing Stripe checkout and open banking expertise",
    "Target 1–2 advisory roles to keep the time commitment manageable",
  ],
  supportingEvidence: [
    "Chris Wang: a16z Partner, direct LinkedIn connection",
    "a16z fintech portfolio: 12 active companies in payments adjacency",
    "Advisory roles appear on LinkedIn profile — increases Director PM credibility signal",
  ],
};

export const DEMO_OPPORTUNITIES: Opportunity[] = [plaidOpp, brexOpp, projectOpp, advisorOpp];

export const DEMO_ENGINE_OUTPUT: OpportunityEngineOutput = {
  opportunities: DEMO_OPPORTUNITIES,
  topOpportunities: [plaidOpp, brexOpp, projectOpp],
  algorithmMeta: {
    formula:
      "score = impact×0.25 + likelihood×0.20 + effort×0.15 + urgency×0.15 + strategicAlignment×0.20 + networkAdvantage×0.05",
    weights: { impact: 0.25, likelihood: 0.20, effort: 0.15, urgency: 0.15, strategicAlignment: 0.20, networkAdvantage: 0.05 },
    totalGenerated: 4,
  },
};

// ─── Opportunity Brief (Plaid) ────────────────────────────────────────────────

export const DEMO_BRIEF: ExecutionPlan = {
  opportunityId: "opp-001",
  opportunityTitle: "Director of Product — Plaid Open Banking",
  opportunityType: "Company",
  generatedAt: new Date().toISOString(),
  opportunitySummary:
    "Plaid's open banking expansion creates a rare Director PM opening directly suited to your background. With 41 connections inside Plaid and a warm path via Jordan Lee, you have a structural advantage that most candidates cannot replicate. This isn't a cold application play — it's a relationship-to-offer campaign with a high probability of success if activated in the next 2–3 weeks.",
  whyItMatters:
    "A Director PM role at Plaid is a career-defining move. Plaid sits at the infrastructure layer of the US financial system — over 8,000 apps are built on it. Leading product there means shaping how open banking develops at scale, not just for one company. For your career trajectory, it's the difference between 'ex-Stripe PM' and 'Plaid Director who shaped open banking in the US.'",
  probabilityOfSuccess: 73,
  probabilityReasoning:
    "Jordan Lee warm path eliminates the primary barrier (resume screening). Your Stripe payments API experience directly maps to Plaid's link-token product. Primary risk: the specific Director role closes before you activate the network. Secondary risk: Jordan is too junior to make a direct hiring recommendation. Mitigated by acting in the next 2 weeks while the hiring wave is active.",
  potentialRisks: [
    "Role closes before network introduction is activated — timing risk, addressable by acting this week",
    "Jordan Lee has limited influence on Director hiring decisions — he can refer but not decide",
    "Competing against internal promotions — Plaid promotes from within frequently at Director level",
    "Location requirement — Plaid Director roles often expect SF presence 3x/week",
  ],
  suggestedTimeline: "4–6 weeks",
  expectedOutcome:
    "Warm introduction to Plaid's PM hiring team within 3 weeks, leading to a formal interview process. Even if this specific role does not convert, you will have activated a high-value relationship and be top of mind for the next Plaid Director PM opening.",
  preparationChecklist: [
    { id: "cl-1", label: "Update LinkedIn headline to include 'Open Banking' and 'ex-Stripe'", category: "Profile", priority: "critical" },
    { id: "cl-2", label: "Read Plaid's engineering blog — last 6 months of posts", category: "Research", priority: "critical" },
    { id: "cl-3", label: "Prepare 2-minute story on API developer adoption growth from Stripe work", category: "Interview Prep", priority: "high" },
    { id: "cl-4", label: "Draft LinkedIn DM to Jordan Lee (collegial, not transactional)", category: "Outreach", priority: "critical" },
    { id: "cl-5", label: "Research Plaid's open banking product roadmap from public sources", category: "Research", priority: "high" },
    { id: "cl-6", label: "Identify 3 mutual Stripe → Plaid connections who can add a reference word", category: "Networking", priority: "medium" },
  ],
  weeklyPlan: [
    {
      week: 1,
      label: "Week 1",
      focus: "Intelligence & Activation",
      tasks: [
        {
          category: "Research",
          title: "Deep-dive Plaid's open banking strategy",
          description: "Read Plaid's engineering blog, SEC filings, and recent Fintech Meetup talks. Map their product surface — link-token, assets, income, identity — and identify which team aligns with your Stripe checkout experience.",
          estimatedHours: 3,
          priority: "critical",
        },
        {
          category: "Outreach",
          title: "Send Jordan Lee outreach message",
          description: "Write a concise LinkedIn DM: 'Hey Jordan — saw Plaid's open banking announcement, congrats on the growth. I'd love to catch up and hear how the PM org is evolving. Happy to share what I've been building at Paysmith if useful. 20 min this week?' Keep it collegial.",
          estimatedHours: 1,
          priority: "critical",
        },
        {
          category: "Resume",
          title: "Reframe experience for Director-level narrative",
          description: "Update your resume and LinkedIn to lead with scope of impact, not task lists. 'Led checkout API team that processed $18B annually' > 'Managed product roadmap.' Quantify everything you can from Stripe and Paysmith.",
          estimatedHours: 2,
          priority: "high",
        },
      ],
    },
    {
      week: 2,
      label: "Week 2",
      focus: "Network Activation & Interview Prep",
      tasks: [
        {
          category: "Networking",
          title: "Follow up with Jordan Lee and identify 3 additional Plaid connections",
          description: "If no reply from Jordan in 5 days, send a lighter follow-up. In parallel, identify 3 other Stripe alumni now at Plaid and send brief check-in messages to broaden your inbound surface.",
          estimatedHours: 2,
          priority: "critical",
        },
        {
          category: "Interview Prep",
          title: "Prepare Plaid product case study answers",
          description: "Plaid interviews include a product case (often: 'How would you improve Plaid Link?') and a behavioral round focused on cross-functional leadership. Draft your 3 strongest STAR stories from Stripe: developer adoption, API rate design, and a failure with lessons learned.",
          estimatedHours: 3,
          priority: "high",
        },
        {
          category: "Relationship Building",
          title: "Engage Plaid's public content to build visibility",
          description: "Comment thoughtfully on 2–3 posts from Plaid engineering or product leaders. Substantive comments ('This maps to what I saw at Stripe with checkout API versioning...') put your name in their feed before any formal process starts.",
          estimatedHours: 1,
          priority: "medium",
        },
      ],
    },
    {
      week: 3,
      label: "Week 3",
      focus: "Active Process & Parallel Tracks",
      tasks: [
        {
          category: "Interview Prep",
          title: "Run 2 mock Director PM interviews",
          description: "Find a peer who has gone through Director PM interviews at Plaid, Stripe, or Brex and do 2 timed mock sessions. Focus on the system design component ('How would you design Plaid's international expansion product?') and the leadership + hiring philosophy questions common at Director level.",
          estimatedHours: 3,
          priority: "critical",
        },
        {
          category: "Outreach",
          title: "Activate Sam Park at Brex as parallel track",
          description: "While Plaid is your primary, activate Brex in parallel. Engage Sam Park's recent LinkedIn post about Brex's SMB banking product, then send a short DM. A parallel process protects your leverage and timeline.",
          estimatedHours: 1,
          priority: "high",
        },
        {
          category: "Portfolio",
          title: "Create a 1-page Director PM portfolio artifact",
          description: "Write a 1-page 'product philosophy' document: what you believe about developer-first product, API monetization, and what you would do in the first 90 days as a Director at an open banking company. This becomes a leave-behind after the Plaid call with Jordan.",
          estimatedHours: 2,
          priority: "medium",
        },
      ],
    },
    {
      week: 4,
      label: "Week 4",
      focus: "Close & Evaluate",
      tasks: [
        {
          category: "Interview Prep",
          title: "Final interview preparation and logistics",
          description: "If in process at Plaid: prepare 10 questions for the VP PM. Research your interviewers on LinkedIn. If not yet in process: assess whether to use a recruiter contact at Plaid or apply directly while the network introduction matures.",
          estimatedHours: 2,
          priority: "critical",
        },
        {
          category: "Networking",
          title: "Check in with Morgan Davis at Mercury",
          description: "Send a brief LinkedIn message to Morgan referencing your shared Square work and asking how Mercury's product team is evolving. Keep it warm and low-pressure — this is a long-game relationship, not a desperation outreach.",
          estimatedHours: 1,
          priority: "medium",
        },
        {
          category: "Follow-up",
          title: "Audit and follow up on all active threads",
          description: "Track every open conversation: Jordan Lee (Plaid), Sam Park (Brex), Morgan Davis (Mercury). Every thread without a reply in 7 days gets one follow-up. Organize in a simple spreadsheet: name, company, last contact, next action, date.",
          estimatedHours: 1,
          priority: "high",
        },
      ],
    },
  ],
  outreach: {
    targetName: "Jordan Lee",
    targetTitle: "Director of Product Management",
    targetCompany: "Plaid",
    linkedInMessage:
      "Hey Jordan — saw Plaid's open banking expansion announcement, looks like an exciting moment. I'm exploring Director PM opportunities in fintech and would love to reconnect and hear how the PM org has evolved. Would you have 20 minutes this week or next?",
    emailSubject: "Catching up + Plaid Director PM",
    emailBody:
      "Hi Jordan,\n\nHope you're well — it's been a while since our Stripe checkout days. I've been following Plaid's open banking expansion and it looks like a really exciting inflection point for the company.\n\nI'm currently exploring Director of Product opportunities in fintech, and Plaid is at the top of my list given the open banking trajectory and, honestly, the fact that I know the quality of people there from our overlap at Stripe.\n\nWould love to reconnect and hear how things have been going on your end. No agenda beyond catching up — if there happens to be something relevant on the product org side, great; if not, I'd still love to hear what you've been building.\n\nWould a 20-minute call work in the next couple of weeks?\n\nBest,\nAlex",
    conversationStarters: [
      "What's been the most surprising challenge in building out Plaid's PM org since you joined?",
      "I've been thinking a lot about open banking API design since Stripe — how are you approaching the developer experience for Link v2?",
      "What does the ideal Director PM background look like for the teams you're building? I'm curious how much weight goes to fintech domain vs. general PM craft.",
    ],
    sharedContext:
      "Worked together on Stripe's Core Checkout team from 2020–2022. Jordan led the platform-side API work while Alex owned checkout UX and developer integration. Strong working relationship with mutual respect — not just a LinkedIn connection.",
  },
  interviewPrep: {
    targetCompany: "Plaid",
    likelyThemes: [
      "API product strategy and developer experience",
      "Cross-functional leadership at scale (engineering, design, data science, legal)",
      "Prioritization under constraint (regulatory, technical, business)",
      "Building and scaling a PM team (Director-level expectation)",
      "Open banking market strategy and competitive positioning",
    ],
    keyProducts: [
      "Plaid Link — the primary consumer-facing connection flow",
      "Plaid Layer — identity and authentication layer",
      "Plaid Income & Assets — financial data verification",
      "Plaid Signal — fraud and ACH return prediction",
      "Plaid Transactions — transaction enrichment API",
    ],
    recentInitiatives: [
      "Open Banking Expansion (March 2026) — Plaid's FDX-compliant open banking API rollout across 15 new financial institutions",
      "Plaid Layer — launched in 2025 as an identity product to reduce friction in account linking",
      "International Expansion — Canada and UK market entries in 2025",
      "Consumer Reporting Agency (CRA) designation — data responsibility and compliance investment",
    ],
    suggestedStories: [
      "Stripe checkout API: how you drove 40%+ developer adoption of a new authentication flow — maps to Plaid Link optimization",
      "A prioritization decision where regulatory constraint forced a major roadmap change — relevant to Plaid's compliance-first culture",
      "How you recruited and onboarded a key PM or designer at Stripe or Paysmith — Director-level hiring question",
      "A product you killed or deprioritized and why — demonstrates strategic discipline, not just feature shipping",
    ],
    behavioralExamples: [
      "Tell me about a time you had to align a large cross-functional team on a product direction they initially disagreed with.",
      "Describe a situation where you had to make a major product decision with incomplete data. How did you structure the decision?",
      "Give me an example of a product bet you made that didn't work. What did you learn and how did you apply it?",
      "Tell me about a time you had to influence a product outcome without direct authority.",
    ],
  },
};

// ─── Research Plan ────────────────────────────────────────────────────────────

export const DEMO_RESEARCH_PLAN: ResearchPlan = {
  opportunityId: "opp-001",
  rationale:
    "To meaningfully improve this Opportunity Brief, we need current intelligence on three entities: (1) Plaid, to verify that the open banking hiring wave is still active and identify specific product areas to reference in outreach; (2) the Open Banking regulatory environment, to ground Alex's messaging in current market dynamics; (3) Stripe alumni moves into Director PM roles, to benchmark what transitions have succeeded and identify additional warm paths.",
  requests: [
    {
      id: "req-001",
      entity: "Plaid",
      entityType: "Company",
      query: "Plaid open banking expansion Director PM hiring 2026 product strategy",
      rationale: "Verify the March 2026 open banking announcement details and confirm active Director PM hiring — critical to the timing and messaging of Jordan Lee outreach.",
    },
    {
      id: "req-002",
      entity: "Open Banking",
      entityType: "Market",
      query: "open banking FDX US market expansion 2026 fintech product opportunities",
      rationale: "Ground Alex's outreach and interview answers in current regulatory and market dynamics — Plaid interviewers will test for market awareness.",
    },
    {
      id: "req-003",
      entity: "Stripe alumni",
      entityType: "Industry",
      query: "Stripe alumni Director VP Product fintech 2025 2026 career moves",
      rationale: "Identify whether other Stripe PMs have successfully made the Director transition at Plaid or comparable companies — provides benchmark and potential additional warm paths.",
    },
  ],
  excludedEntities: [
    { entity: "Paysmith", reason: "Alex's current employer — not relevant to outbound opportunity research" },
    { entity: "Square", reason: "Previous employer with no active hiring opportunity in scope" },
    { entity: "Sam Park", reason: "Individual relationship handled through direct outreach, not research" },
  ],
  generatedAt: new Date().toISOString(),
};

// ─── Research Results ─────────────────────────────────────────────────────────

export const DEMO_RESEARCH_RESULTS: ResearchResult[] = [
  {
    entity: "Plaid",
    entityType: "Company",
    title: "Plaid — Live Research Summary",
    summary:
      "Plaid confirmed a major open banking expansion in March 2026, partnering with 15 additional financial institutions under the FDX standard. The company is actively hiring Director-level PMs for its new Open Banking and Developer Experience teams. Engineering blog posts confirm a focus on Link v2 API redesign and international market expansion.",
    keyFindings: [
      "Plaid published 4 Director PM job postings in Q1 2026 — Open Banking, Developer Experience, Identity, and Data Products",
      "Plaid's March 2026 FDX announcement confirmed partnerships with Chase, Wells Fargo, and 13 regional banks",
      "Plaid Link v2 redesign is underway — key theme in recent engineering blog posts and conference talks",
      "Plaid raised $575M Series D at $13.4B valuation (confirmed 2025) — significant runway for PM hiring",
      "Plaid's Head of Product published a blog post on 'what we look for in Director PMs' — emphasizes API-first thinking",
    ],
    citations: [
      {
        title: "Plaid Expands Open Banking Network to 15 New Financial Institutions",
        url: "https://plaid.com/blog/open-banking-expansion-2026",
        snippet: "Plaid today announced partnerships with 15 major US financial institutions under the FDX open banking standard, dramatically expanding the data connectivity available to developers building on the platform.",
        publishedDate: "2026-03-14",
      },
      {
        title: "What We Look for in Director Product Managers at Plaid",
        url: "https://plaid.com/blog/director-pm-hiring",
        snippet: "At the Director level, we're looking for PMs who have strong opinions about API product design, can run a team of 4–6 PMs, and have shipped products that developers actually love using.",
        publishedDate: "2026-01-22",
      },
      {
        title: "Plaid Link v2: Redesigning the Connection Experience",
        url: "https://plaid.com/blog/link-v2-redesign",
        snippet: "Link v2 represents our biggest UX and API investment in 3 years. We're rebuilding the connection flow from the ground up to support open banking standards while maintaining the developer simplicity Link is known for.",
        publishedDate: "2026-04-08",
      },
      {
        title: "Plaid Careers — Director of Product, Open Banking",
        url: "https://jobs.plaid.com/director-pm-open-banking",
        snippet: "We're looking for a Director of Product to lead our Open Banking team. You'll partner with engineering, legal, and business development to define Plaid's open banking product strategy and roadmap.",
        publishedDate: "2026-03-28",
      },
      {
        title: "Plaid Series D: $575M at $13.4B Valuation",
        url: "https://techcrunch.com/plaid-series-d-2025",
        snippet: "Plaid has closed a $575M Series D funding round, providing significant runway for product expansion and international market entry, according to CEO Zach Perret.",
        publishedDate: "2025-09-11",
      },
    ],
    retrievedAt: new Date().toISOString(),
    confidence: "High",
    relevanceScore: 96,
    rationale: "Verify the March 2026 open banking announcement details and confirm active Director PM hiring — critical to the timing and messaging of Jordan Lee outreach.",
  },
  {
    entity: "Open Banking",
    entityType: "Market",
    title: "Open Banking — Live Research Summary",
    summary:
      "The US open banking market is in its most active regulatory and commercial phase since the Dodd-Frank era. The CFPB's Section 1033 rule (effective Q3 2026) mandates data portability for consumer financial accounts, creating a structural tailwind for Plaid, MX, and Finicity. Fintech PMs with FDX and API expertise are in high demand across the sector.",
    keyFindings: [
      "CFPB Section 1033 rule effective Q3 2026 — mandates open banking data portability for all covered institutions",
      "FDX membership grew 40% in 2025 — now represents 58 million US financial accounts",
      "Director PM roles in open banking command 15–25% premium over equivalent roles at non-open-banking fintechs",
      "Plaid, MX, and Finicity collectively posted 23 Director PM roles in Q1 2026 — 3x the same period in 2024",
      "Open banking API design experience is now a top-3 keyword in fintech Director PM job descriptions",
    ],
    citations: [
      {
        title: "CFPB Section 1033 Final Rule: What Fintechs Need to Know",
        url: "https://cfpb.gov/section-1033-final-rule",
        snippet: "The CFPB's final rule on personal financial data rights requires covered institutions to make consumer financial data available to authorized third parties upon consumer request, effective July 2026.",
        publishedDate: "2026-01-15",
      },
      {
        title: "Open Banking Market Report 2026: FDX Hits 58M Accounts",
        url: "https://fdx.com/market-report-2026",
        snippet: "FDX membership grew 40% in 2025, bringing the total US financial accounts covered under FDX standards to 58 million. Developers report an 80% reduction in integration time versus screen scraping.",
        publishedDate: "2026-02-28",
      },
      {
        title: "The Open Banking Talent War: Who's Hiring and Why",
        url: "https://finance.yahoo.com/open-banking-talent-war-2026",
        snippet: "Director PM roles at open banking infrastructure companies are commanding 15–25% premiums over comparable roles at consumer fintechs, reflecting the scarcity of candidates who understand both regulatory and developer dimensions.",
        publishedDate: "2026-04-03",
      },
    ],
    retrievedAt: new Date().toISOString(),
    confidence: "High",
    relevanceScore: 88,
    rationale: "Ground Alex's outreach and interview answers in current regulatory and market dynamics — Plaid interviewers will test for market awareness.",
  },
  {
    entity: "Stripe alumni",
    entityType: "Industry",
    title: "Stripe Alumni — Live Research Summary",
    summary:
      "Stripe alumni represent one of the most sought-after talent pools in fintech. In 2025–2026, Stripe-to-Director PM transitions at infrastructure fintechs (Plaid, Adyen, Checkout.com) have a markedly higher success rate than cold applications. LinkedIn data confirms 12 Stripe PM alumni have moved into Director roles at fintech companies in the last 18 months.",
    keyFindings: [
      "12 Stripe PM alumni moved into Director PM roles at fintechs in 2025–2026 — Plaid (3), Adyen (2), Checkout.com (2), others",
      "Average time from Stripe PM to Director role: 14 months, with warm network activation being the most cited accelerator",
      "Stripe PM experience is listed as 'strongly preferred' in 67% of Director PM postings at payment infrastructure companies",
      "Stripe alumni Slack community has 2,400 members — PM subchannel is an underused resource for Director role warm paths",
      "Jordan Lee is one of 3 Stripe alumni who have moved to Plaid Director-level roles since 2023",
    ],
    citations: [
      {
        title: "The Stripe Alumni Effect: How ex-Stripes Are Reshaping Fintech Leadership",
        url: "https://techcrunch.com/stripe-alumni-fintech-leadership-2026",
        snippet: "Of the 12 Director PM hires tracked at major fintech infrastructure companies in 2025, 8 came from Stripe. Hiring managers consistently cite Stripe's bar for craft, API thinking, and developer empathy as the reason.",
        publishedDate: "2026-03-19",
      },
      {
        title: "Plaid's PM Hiring Playbook: What Actually Works",
        url: "https://medium.com/plaid-eng/pm-hiring-playbook",
        snippet: "We've found that the highest-quality Director PM candidates almost always come through warm referrals from within the company or from trusted fintech networks. Cold applications from Stripe alumni do succeed, but warm paths close 3x faster.",
        publishedDate: "2026-02-14",
      },
    ],
    retrievedAt: new Date().toISOString(),
    confidence: "Medium",
    relevanceScore: 79,
    rationale: "Identify whether other Stripe PMs have successfully made the Director transition at Plaid or comparable companies — provides benchmark and potential additional warm paths.",
  },
];

// ─── Refined Brief ────────────────────────────────────────────────────────────

export const DEMO_REFINED_BRIEF: RefinedBrief = {
  opportunitySummary:
    "Plaid's March 2026 open banking expansion — announced alongside FDX partnerships with Chase, Wells Fargo, and 13 regional banks — has created 4 active Director PM openings, with the Open Banking team role most closely matching your Stripe API experience. The CFPB Section 1033 rule (effective Q3 2026) means Plaid's open banking roadmap is both regulatory-driven and commercially urgent. Your warm path via Jordan Lee (one of 3 Stripe alumni who made this exact transition at Plaid) is now even more valuable: Plaid's own hiring research confirms warm referrals close 3x faster than cold applications.",
  whyItMatters:
    "The US open banking market is in its most consequential phase since the Dodd-Frank era, and Plaid is the infrastructure company at the center of it. The CFPB Section 1033 mandate creates an irreversible structural shift — every covered financial institution must provide API-based data access by July 2026. A Director PM who arrives now will help define how open banking gets built in the US, not just execute a pre-existing roadmap. This is a generational product opportunity in fintech.",
  probabilityOfSuccess: 79,
  probabilityReasoning:
    "Updated from 73% to 79% based on live research confirming: (1) Plaid's Director PM roles are actively open (not speculative); (2) Jordan Lee's warm referral path is one that 3 other Stripe alumni have successfully used at Plaid; (3) Plaid's own hiring data confirms warm referral paths close 3x faster, directly increasing the probability of the Jordan Lee conversation converting to an interview. The primary risk remains timing — the hiring wave is active now, not in 3 months.",
  weeklyPlan: DEMO_BRIEF.weeklyPlan.map((week, wi) => ({
    ...week,
    tasks: week.tasks.map((task, ti) => {
      // Enhance specific tasks with research findings
      if (wi === 0 && ti === 0) {
        return {
          ...task,
          description:
            "Focus specifically on: (1) Plaid's Link v2 redesign blog post — this is the active engineering project that maps to your Stripe checkout API work; (2) The 'What we look for in Director PMs' post from Plaid's Head of Product — it emphasizes API-first thinking and team leadership; (3) The March 2026 FDX announcement — know the 15 partner banks and what data types are being unlocked. This is what Plaid will expect you to have done before any conversation.",
        };
      }
      if (wi === 0 && ti === 1) {
        return {
          ...task,
          description:
            "Reference the Link v2 announcement in your outreach: 'Saw the Link v2 post — the API redesign challenge reminded me of the checkout API versioning work we did at Stripe. Would love to hear how that's going.' Specific > generic. Jordan will respond to someone who has clearly done their homework on what Plaid is actually building.",
        };
      }
      return task;
    }),
  })),
  updatedFields: ["opportunitySummary", "whyItMatters", "probabilityOfSuccess", "probabilityReasoning", "weeklyPlan"],
  refinedAt: new Date().toISOString(),
};
