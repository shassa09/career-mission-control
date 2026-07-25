"use client";

/**
 * OpportunityBrief.tsx
 *
 * Full-screen premium brief for a single opportunity.
 * Fetches the execution plan from /api/brief on mount.
 *
 * Research Live (optional enrichment):
 *   1. POST /api/research-plan  — AI determines what to research
 *   2. POST /api/research-live  — You.com fetches + normalisation
 *   3. POST /api/brief-refine   — AI enhances (not replaces) the brief
 *   Sections updated by research show "Updated with Live Intelligence".
 *   Research is always additive. The original brief is always preserved.
 */

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Download,
  Printer,
  AlertCircle,
  Copy,
  Check,
  FlaskConical,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PreparationChecklist } from "@/components/PreparationChecklist";
import { ExecutionTimeline } from "@/components/ExecutionTimeline";
import { ResearchTimeline } from "@/components/ResearchTimeline";
import { LiveIntelligencePanel } from "@/components/LiveIntelligencePanel";
import type { Opportunity } from "@/types/Opportunity";
import type { CareerMemory } from "@/types";
import type { CareerInsights } from "@/types/CareerInsights";
import type { RelationshipProfile } from "@/types/RelationshipProfile";
import type { ExecutionPlan } from "@/types/ExecutionPlan";
import type { ResearchPlan } from "@/types/ResearchPlan";
import type { ResearchResult } from "@/types/ResearchResult";
import type { RefinedBrief } from "@/types/RefinedBrief";

// ─── Props ────────────────────────────────────────────────────────────────────

interface OpportunityBriefProps {
  opportunity: Opportunity;
  memory: CareerMemory;
  insights: CareerInsights;
  goal: string;
  relationships: RelationshipProfile[];
  onBack: () => void;
  onReset?: () => void;
  /** When true, all API calls are skipped and demo* props are used instead */
  isDemoMode?: boolean;
  demoPlan?: ExecutionPlan;
  demoResearchPlan?: ResearchPlan;
  demoResearchResults?: ResearchResult[];
  demoRefinedBrief?: RefinedBrief;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function formatAsMarkdown(plan: ExecutionPlan, opp: Opportunity): string {
  const lines: string[] = [];
  const date = new Date(plan.generatedAt).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });
  lines.push(`# Opportunity Brief: ${plan.opportunityTitle}`);
  lines.push(`\n**Type:** ${plan.opportunityType}  **Score:** ${opp.score}/100  **Generated:** ${date}\n`);
  lines.push(`---\n`);
  lines.push(`## Opportunity Summary\n${plan.opportunitySummary}\n`);
  lines.push(`## Why This Matters\n${plan.whyItMatters}\n`);
  lines.push(`## Probability of Success\n**${plan.probabilityOfSuccess}%** — ${plan.probabilityReasoning}\n`);
  lines.push(`## Potential Risks`);
  plan.potentialRisks.forEach((r) => lines.push(`- ${r}`));
  lines.push(``);
  lines.push(`## Timeline & Expected Outcome\n**Timeline:** ${plan.suggestedTimeline}\n\n**Outcome:** ${plan.expectedOutcome}\n`);
  lines.push(`## Preparation Checklist`);
  plan.preparationChecklist.forEach((item) =>
    lines.push(`- [ ] [${item.priority.toUpperCase()}] ${item.label}`),
  );
  lines.push(``);
  lines.push(`## 30-Day Execution Plan`);
  plan.weeklyPlan.forEach((week) => {
    lines.push(`\n### ${week.label}: ${week.focus}`);
    week.tasks.forEach((task) => {
      lines.push(`\n**${task.title}** _(${task.category} · ~${task.estimatedHours}h · ${task.priority})_\n${task.description}`);
    });
  });
  return lines.join("\n");
}

function downloadMarkdown(plan: ExecutionPlan, opp: Opportunity) {
  const md = formatAsMarkdown(plan, opp);
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `opportunity-brief-${plan.opportunityId}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── Count-up hook ────────────────────────────────────────────────────────────

function useCountUp(target: number, duration = 900): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    setValue(0);
    let start: number | null = null;
    function step(ts: number) {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(eased * target));
      if (p < 1) requestAnimationFrame(step);
    }
    const raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

// ─── Live Intelligence badge ──────────────────────────────────────────────────

function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-emerald-500/20 bg-emerald-500/[0.08] px-1.5 py-0.5 text-[9px] font-medium text-emerald-400">
      <span className="h-1 w-1 rounded-full bg-emerald-500" />
      Updated with Live Intelligence
    </span>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({
  label,
  accent,
  delay = 0,
  badge,
  children,
}: {
  label: string;
  accent?: string;
  delay?: number;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="animate-fade-in-up space-y-3" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.05] pb-2.5">
        {accent && <div className={cn("h-3 w-0.5 rounded-full", accent)} />}
        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600">{label}</p>
        {badge}
      </div>
      {children}
    </div>
  );
}

// ─── Copy button ──────────────────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function handleCopy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1 rounded border border-white/[0.06] px-2 py-1 text-[10px] text-zinc-600 transition-colors hover:text-zinc-400"
    >
      {copied ? (
        <><Check className="h-3 w-3 text-emerald-500" strokeWidth={1.5} /> Copied</>
      ) : (
        <><Copy className="h-3 w-3" strokeWidth={1.5} /> Copy</>
      )}
    </button>
  );
}

// ─── Outreach section ─────────────────────────────────────────────────────────

function OutreachSection({ outreach }: { outreach: NonNullable<ExecutionPlan["outreach"]> }) {
  return (
    <Section label="Outreach Draft" accent="bg-violet-500" delay={440}>
      <div className="space-y-5">
        <p className="text-xs text-zinc-600">
          Drafted for{" "}
          <span className="font-medium text-zinc-400">{outreach.targetName}</span>{" "}
          ({outreach.targetTitle} at {outreach.targetCompany})
        </p>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">
              LinkedIn Message <span className="font-normal normal-case text-zinc-800">(≤ 300 chars)</span>
            </p>
            <CopyButton text={outreach.linkedInMessage} />
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
            <p className="text-sm leading-relaxed text-zinc-300">{outreach.linkedInMessage}</p>
            <p className="mt-2 text-right font-mono text-[10px] text-zinc-700">{outreach.linkedInMessage.length} / 300</p>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">Email</p>
            <CopyButton text={`Subject: ${outreach.emailSubject}\n\n${outreach.emailBody}`} />
          </div>
          <div className="space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
            <div>
              <p className="mb-1 text-[9px] uppercase tracking-widest text-zinc-700">Subject</p>
              <p className="text-sm font-medium text-zinc-300">{outreach.emailSubject}</p>
            </div>
            <div className="border-t border-white/[0.05] pt-3">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-400">{outreach.emailBody}</p>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">Conversation Starters</p>
          <ol className="space-y-2">
            {outreach.conversationStarters.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-zinc-500">
                <span className="shrink-0 font-mono text-zinc-700">{String(i + 1).padStart(2, "0")}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">Shared Context</p>
          <p className="text-xs italic leading-relaxed text-zinc-600">{outreach.sharedContext}</p>
        </div>
      </div>
    </Section>
  );
}

// ─── Interview prep ───────────────────────────────────────────────────────────

function SubList({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">{label}</p>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-zinc-500">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-700" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function InterviewPrepSection({ prep }: { prep: NonNullable<ExecutionPlan["interviewPrep"]> }) {
  return (
    <Section label={`Interview Preparation — ${prep.targetCompany}`} accent="bg-rose-500" delay={480}>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <SubList label="Interview Themes" items={prep.likelyThemes} />
          <SubList label="Key Products & Business Lines" items={prep.keyProducts} />
          <SubList label="Recent Initiatives" items={prep.recentInitiatives} />
        </div>
        <div className="space-y-4">
          <SubList label="Suggested Stories from Your Background" items={prep.suggestedStories} />
          <SubList label="Behavioural Examples" items={prep.behavioralExamples} />
        </div>
      </div>
    </Section>
  );
}

// ─── Project recommendation ───────────────────────────────────────────────────

function ProjectSection({ project }: { project: NonNullable<ExecutionPlan["projectRecommendation"]> }) {
  return (
    <Section label="Project Recommendation" accent="bg-amber-500" delay={480}>
      <div className="space-y-5">
        <div>
          <h3 className="text-base font-bold text-white">{project.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-zinc-500">{project.problemStatement}</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">MVP Scope</p>
            <ul className="space-y-1.5">
              {project.mvpScope.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-zinc-500">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">Tech Stack</p>
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech, i) => (
                  <span key={i} className="rounded border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-400">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">Estimated Completion</p>
              <p className="font-mono text-sm text-zinc-400">{project.estimatedCompletionWeeks} weeks</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-4">
          <p className="mb-1 text-[9px] font-semibold uppercase tracking-widest text-amber-600">Portfolio Value</p>
          <p className="text-sm leading-relaxed text-zinc-400">{project.portfolioValue}</p>
        </div>
      </div>
    </Section>
  );
}

// ─── Dev block ────────────────────────────────────────────────────────────────

function DevBlock({ label, data }: { label: string; data: unknown }) {
  return (
    <div className="space-y-2">
      <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-700">{label}</p>
      <pre className="overflow-x-auto rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 font-mono text-[11px] leading-relaxed text-zinc-600">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function OpportunityBrief({
  opportunity,
  memory,
  insights,
  goal,
  relationships,
  onBack,
  onReset,
  isDemoMode = false,
  demoPlan,
  demoResearchPlan,
  demoResearchResults,
  demoRefinedBrief,
}: OpportunityBriefProps) {
  // ── Brief state ──────────────────────────────────────────────────────────
  const [plan, setPlan] = useState<ExecutionPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [devOpen, setDevOpen] = useState(false);

  // ── Research Live state ───────────────────────────────────────────────────
  const [researchPlan, setResearchPlan] = useState<ResearchPlan | null>(null);
  const [researchResults, setResearchResults] = useState<ResearchResult[] | null>(null);
  const [refinedBrief, setRefinedBrief] = useState<RefinedBrief | null>(null);
  const [researching, setResearching] = useState(false);
  const [researchStage, setResearchStage] = useState(0);
  const [researchError, setResearchError] = useState<string | null>(null);
  const [researchedAt, setResearchedAt] = useState<Date | null>(null);

  // ── Effective plan (original + any refined fields) ────────────────────────
  const effectivePlan = useMemo(() => {
    if (!plan) return null;
    if (!refinedBrief) return plan;
    return {
      ...plan,
      opportunitySummary: refinedBrief.opportunitySummary ?? plan.opportunitySummary,
      whyItMatters: refinedBrief.whyItMatters ?? plan.whyItMatters,
      probabilityOfSuccess: refinedBrief.probabilityOfSuccess ?? plan.probabilityOfSuccess,
      probabilityReasoning: refinedBrief.probabilityReasoning ?? plan.probabilityReasoning,
      weeklyPlan: refinedBrief.weeklyPlan ?? plan.weeklyPlan,
    };
  }, [plan, refinedBrief]);

  const isUpdated = (field: string) =>
    refinedBrief?.updatedFields?.includes(field) ?? false;

  // ── Count-up for probability ──────────────────────────────────────────────
  const displayPct = useCountUp(effectivePlan?.probabilityOfSuccess ?? 0);

  // ── Fetch initial brief (or load demo data) ───────────────────────────────
  useEffect(() => {
    // Demo mode: skip all API calls and use pre-built data immediately
    if (isDemoMode) {
      if (demoPlan) {
        setPlan(demoPlan);
        if (demoResearchPlan) setResearchPlan(demoResearchPlan);
        if (demoResearchResults) setResearchResults(demoResearchResults);
        if (demoRefinedBrief) setRefinedBrief(demoRefinedBrief);
        if (demoResearchResults) setResearchedAt(new Date());
      }
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    // Strip large arrays not used by the brief prompt.
    const { connections: _c, messages: _m, ...memorySlim } = memory;
    fetch("/api/brief", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        opportunity,
        memory: memorySlim,
        insights,
        goal,
        relationships: relationships.slice(0, 10),
        research: [],
      }),
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok)
          return res.json().then((d) => { throw new Error(d.error ?? `HTTP ${res.status}`); });
        return res.json() as Promise<ExecutionPlan>;
      })
      .then((data) => { setPlan(data); setLoading(false); })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message);
        setLoading(false);
      });

    return () => controller.abort();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opportunity.id, isDemoMode]);

  // ── Research Live handler ─────────────────────────────────────────────────
  async function handleResearchLive() {
    if (!plan || researching) return;
    setResearching(true);
    setResearchError(null);
    // Clear previous session cache for a refresh
    setResearchPlan(null);
    setResearchResults(null);
    setRefinedBrief(null);
    setResearchStage(0);

    try {
      // Stage 0 — Understanding what requires research
      await sleep(400);
      setResearchStage(1); // Planning research strategy

      const planRes = await fetch("/api/research-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunity, brief: plan, insights, goal }),
      });
      if (!planRes.ok) throw new Error("Research planning failed");
      const rPlan: ResearchPlan = await planRes.json();
      setResearchPlan(rPlan);

      setResearchStage(2); // Researching trusted sources
      await sleep(250);
      setResearchStage(3); // Reviewing recent developments

      const liveRes = await fetch("/api/research-live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requests: rPlan.requests,
          opportunityId: opportunity.id,
        }),
      });
      if (!liveRes.ok) throw new Error("Live research failed");
      const results: ResearchResult[] = await liveRes.json();
      setResearchResults(results);

      setResearchStage(4); // Connecting findings
      await sleep(250);
      setResearchStage(5); // Updating briefing

      if (results.length > 0) {
        const refineRes = await fetch("/api/brief-refine", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            opportunity,
            brief: plan,
            insights,
            goal,
            relationships: relationships.slice(0, 5),
            researchResults: results,
          }),
        });
        if (refineRes.ok) {
          const refined: RefinedBrief = await refineRes.json();
          setRefinedBrief(refined);
        }
        // Refine failure is non-blocking — research results still shown
      }

      setResearchedAt(new Date());
    } catch (err) {
      setResearchError(
        err instanceof Error
          ? err.message
          : "Live research is temporarily unavailable.",
      );
    } finally {
      setResearching(false);
      setResearchStage(-1);
    }
  }

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4">
        <div className="relative h-14 w-14">
          <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
            <circle cx="18" cy="18" r="15.9" fill="none" strokeWidth="1.5" stroke="rgba(255,255,255,0.05)" />
            <circle
              cx="18" cy="18" r="15.9" fill="none" strokeWidth="1.5" strokeLinecap="round"
              stroke="#7c3aed"
              style={{ strokeDasharray: 100, strokeDashoffset: 75, animation: "loading-spin 1.4s linear infinite" }}
            />
          </svg>
        </div>
        <div className="space-y-1 text-center">
          <p className="text-base font-semibold text-white">Preparing your briefing</p>
          <p className="text-sm text-zinc-600">{opportunity.title}</p>
        </div>
      </div>
    );
  }

  // ── Error ─────────────────────────────────────────────────────────────────
  if (error || !effectivePlan) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <AlertCircle className="h-10 w-10 text-red-500" strokeWidth={1.5} />
        <div className="space-y-1">
          <p className="text-sm font-medium text-red-400">Briefing failed</p>
          <p className="max-w-sm text-xs text-zinc-600">{error ?? "An unexpected error occurred."}</p>
        </div>
        <button
          onClick={onBack}
          className="mt-2 rounded-lg border border-white/[0.07] bg-white/[0.03] px-4 py-2 text-sm text-zinc-400 transition-colors hover:text-white"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const pctColor =
    effectivePlan.probabilityOfSuccess >= 70
      ? "text-emerald-400"
      : effectivePlan.probabilityOfSuccess >= 50
        ? "text-amber-400"
        : "text-rose-400";
  const barColor =
    effectivePlan.probabilityOfSuccess >= 70
      ? "bg-emerald-500"
      : effectivePlan.probabilityOfSuccess >= 50
        ? "bg-amber-500"
        : "bg-rose-500";

  const hasResearched = researchResults !== null;
  const entityNames = researchPlan?.requests.map((r) => r.entity);

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl space-y-10 px-4 pb-28 pt-24">

      {/* ── Demo banner ──────────────────────────────────────────────────────── */}
      {isDemoMode && (
        <div className="animate-fade-in flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/[0.05] px-4 py-2.5 print:hidden">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            <p className="text-xs text-amber-400/80">
              Demo Mode — Fictional data for Alex Rivera. Research results are pre-loaded.
            </p>
          </div>
          {onReset && (
            <button
              onClick={onReset}
              className="text-[10px] text-zinc-600 underline underline-offset-2 transition-colors hover:text-zinc-400"
            >
              Use your own data →
            </button>
          )}
        </div>
      )}

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="animate-fade-in-up flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-zinc-600 transition-colors hover:text-zinc-300"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          Back to Dashboard
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Research Live button — hidden in demo mode (research is pre-loaded) */}
          {!isDemoMode && !hasResearched && !researching && (
            <button
              onClick={handleResearchLive}
              className="flex items-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/[0.07] px-3 py-2 text-xs font-medium text-violet-300 transition-all hover:border-violet-500/50 hover:bg-violet-500/[0.12] active:scale-[0.98]"
            >
              <FlaskConical className="h-3.5 w-3.5" strokeWidth={1.5} />
              Research Live
            </button>
          )}
          {!isDemoMode && researching && (
            <span className="flex items-center gap-1.5 rounded-lg border border-violet-500/20 bg-violet-500/[0.05] px-3 py-2 text-xs text-violet-500">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-500" />
              Gathering intelligence…
            </span>
          )}
          {(hasResearched || isDemoMode) && !researching && (
            <span className="flex items-center gap-1 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2 text-xs text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {isDemoMode ? "Live Research Included" : "Researched"}
            </span>
          )}

          <button
            onClick={() => effectivePlan && downloadMarkdown(effectivePlan, opportunity)}
            className="flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-zinc-500 transition-colors hover:text-zinc-300"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
            Export
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-zinc-500 transition-colors hover:text-zinc-300"
          >
            <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
            Print
          </button>
        </div>
      </div>

      {/* ── Title block ─────────────────────────────────────────────────────── */}
      <div className="animate-fade-in-up space-y-2" style={{ animationDelay: "40ms" }}>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">
          Opportunity Brief
        </p>
        <h1 className="text-2xl font-bold leading-snug tracking-tight text-white">
          {effectivePlan.opportunityTitle}
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
          <span className="rounded border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[10px]">
            {effectivePlan.opportunityType}
          </span>
          <span>Score {opportunity.score}/100</span>
          <span>·</span>
          <span>{opportunity.timeHorizon}</span>
          <span>·</span>
          <span>
            {new Date(effectivePlan.generatedAt).toLocaleDateString("en-US", {
              month: "short", day: "numeric", year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* ── Research Timeline (shown during research) ─────────────────────── */}
      {researching && (
        <div className="flex justify-center">
          <ResearchTimeline activeStage={researchStage} entityNames={entityNames} />
        </div>
      )}

      {/* ── Research error (non-blocking) ─────────────────────────────────── */}
      {researchError && !researching && (
        <div className="animate-fade-in flex items-start gap-3 rounded-xl border border-amber-500/15 bg-amber-500/[0.05] px-4 py-3">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" strokeWidth={1.5} />
          <div className="min-w-0">
            <p className="text-sm font-medium text-amber-300">Live research is temporarily unavailable</p>
            <p className="mt-0.5 text-xs text-amber-400/70">
              Your existing Chief of Staff Briefing remains fully available below.
            </p>
            <button
              onClick={handleResearchLive}
              className="mt-2 text-xs text-zinc-500 underline underline-offset-2 hover:text-zinc-300"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* ── Executive Confidence ─────────────────────────────────────────────── */}
      <div
        className="animate-fade-in-up overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5"
        style={{ animationDelay: "80ms" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">
              Executive Confidence
            </p>
            <p className="max-w-xs text-xs leading-relaxed text-zinc-600">
              Based on your experience, relationships, and current opportunity analysis.
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-mono text-4xl font-bold tabular-nums text-white">
              {opportunity.confidence}%
            </p>
          </div>
        </div>
        <div className="mt-4 h-1 w-full rounded-full bg-white/[0.04]">
          <div
            className="h-1 rounded-full bar-fill bg-gradient-to-r from-violet-500 to-indigo-500"
            style={{ width: `${opportunity.confidence}%` }}
          />
        </div>
      </div>

      {/* ── Opportunity Summary ──────────────────────────────────────────────── */}
      <Section
        label="Opportunity Summary"
        accent="bg-violet-500"
        delay={120}
        badge={isUpdated("opportunitySummary") ? <LiveBadge /> : undefined}
      >
        <p className="text-sm leading-relaxed text-zinc-400">{effectivePlan.opportunitySummary}</p>
      </Section>

      {/* ── Why It Matters ──────────────────────────────────────────────────── */}
      <Section
        label="Why This Opportunity Matters"
        accent="bg-blue-500"
        delay={160}
        badge={isUpdated("whyItMatters") ? <LiveBadge /> : undefined}
      >
        <p className="text-sm leading-relaxed text-zinc-400">{effectivePlan.whyItMatters}</p>
      </Section>

      {/* ── Probability of Success ───────────────────────────────────────────── */}
      <Section
        label="Probability of Success"
        accent="bg-emerald-500"
        delay={200}
        badge={isUpdated("probabilityOfSuccess") ? <LiveBadge /> : undefined}
      >
        <div className="space-y-3">
          <div className="flex items-end gap-2">
            <span className={cn("font-mono text-5xl font-bold tabular-nums", pctColor)}>
              {displayPct}
            </span>
            <span className="mb-1 font-mono text-xl text-zinc-700">%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/[0.04]">
            <div
              className={cn("h-1.5 rounded-full bar-fill", barColor)}
              style={{ width: `${effectivePlan.probabilityOfSuccess}%` }}
            />
          </div>
          <p className="text-sm leading-relaxed text-zinc-500">{effectivePlan.probabilityReasoning}</p>
        </div>
      </Section>

      {/* ── Risks ────────────────────────────────────────────────────────────── */}
      <Section label="Potential Risks" accent="bg-rose-500" delay={240}>
        <ul className="space-y-2">
          {effectivePlan.potentialRisks.map((risk, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-zinc-500">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600" />
              {risk}
            </li>
          ))}
        </ul>
      </Section>

      {/* ── Timeline & Outcome ───────────────────────────────────────────────── */}
      <Section label="Timeline & Expected Outcome" accent="bg-sky-500" delay={280}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">Suggested Timeline</p>
            <p className="font-mono text-xl font-bold text-white">{effectivePlan.suggestedTimeline}</p>
          </div>
          <div className="space-y-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700">Expected Outcome</p>
            <p className="text-sm leading-relaxed text-zinc-400">{effectivePlan.expectedOutcome}</p>
          </div>
        </div>
      </Section>

      {/* ── Preparation Checklist ────────────────────────────────────────────── */}
      {effectivePlan.preparationChecklist.length > 0 && (
        <Section label="Preparation Checklist" accent="bg-teal-500" delay={320}>
          <PreparationChecklist items={effectivePlan.preparationChecklist} />
        </Section>
      )}

      {/* ── 30-Day Execution Plan ────────────────────────────────────────────── */}
      {effectivePlan.weeklyPlan.length > 0 && (
        <Section
          label="30-Day Execution Plan"
          accent="bg-amber-500"
          delay={360}
          badge={isUpdated("weeklyPlan") ? <LiveBadge /> : undefined}
        >
          <ExecutionTimeline weeklyPlan={effectivePlan.weeklyPlan} />
        </Section>
      )}

      {/* ── Conditional sections ─────────────────────────────────────────────── */}
      {effectivePlan.outreach && <OutreachSection outreach={effectivePlan.outreach} />}
      {effectivePlan.interviewPrep && <InterviewPrepSection prep={effectivePlan.interviewPrep} />}
      {effectivePlan.projectRecommendation && <ProjectSection project={effectivePlan.projectRecommendation} />}

      {/* ── Live Intelligence Panel ──────────────────────────────────────────── */}
      {hasResearched && researchPlan && researchedAt && (
        <Section label="Live Intelligence" accent="bg-emerald-500">
          <LiveIntelligencePanel
            results={researchResults!}
            plan={researchPlan}
            researchedAt={researchedAt}
            onRefresh={handleResearchLive}
            isRefreshing={researching}
          />
        </Section>
      )}

      {/* ── Developer mode ───────────────────────────────────────────────────── */}
      <div className="space-y-3 print:hidden">
        <button
          onClick={() => setDevOpen((v) => !v)}
          className="font-mono text-xs text-zinc-700 transition-colors hover:text-zinc-500"
          aria-expanded={devOpen}
        >
          {devOpen ? "▲" : "▼"} developer mode
        </button>

        {devOpen && (
          <div className="animate-fade-in space-y-4">
            <DevBlock label="Execution JSON" data={effectivePlan} />
            <DevBlock label="30-Day Roadmap" data={effectivePlan.weeklyPlan} />
            {effectivePlan.outreach && <DevBlock label="Generated Outreach" data={effectivePlan.outreach} />}

            {/* Research dev blocks */}
            {researchPlan && (
              <>
                <DevBlock
                  label="Research Decision — Why These Entities"
                  data={{
                    rationale: researchPlan.rationale,
                    selectedEntities: researchPlan.requests.map((r) => ({
                      entity: r.entity,
                      type: r.entityType,
                      rationale: r.rationale,
                      query: r.query,
                    })),
                  }}
                />
                <DevBlock
                  label="Research Decision — Why Other Entities Were Excluded"
                  data={researchPlan.excludedEntities}
                />
              </>
            )}
            {researchResults && <DevBlock label="Normalized Research Results" data={researchResults} />}
            {refinedBrief && (
              <DevBlock
                label="Refined Brief — Updated Fields"
                data={{
                  updatedFields: refinedBrief.updatedFields,
                  refinedAt: refinedBrief.refinedAt,
                  changes: refinedBrief,
                }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
