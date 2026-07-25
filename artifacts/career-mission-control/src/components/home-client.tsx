"use client";

/**
 * home-client.tsx
 *
 * Full pipeline:
 *   upload      → hero + upload card (with Demo Mode option)
 *   goal        → career goal input
 *   analysing   → staged AI reasoning loading screen
 *   report      → OpportunityDashboard  OR  OpportunityBrief
 *
 * Demo Mode: skips upload + analysis and loads pre-built fictional data
 * from src/data/demoData.ts — zero API calls, instant full experience.
 */

import { useState } from "react";
import { SiteNav } from "@/components/site-nav";
import { HeroSection } from "@/components/hero-section";
import { UploadCard } from "@/components/upload-card";
import { GoalInput } from "@/components/goal-input";
import { LoadingScreen } from "@/components/LoadingScreen";
import { OpportunityDashboard } from "@/components/OpportunityDashboard";
import { OpportunityBrief } from "@/components/OpportunityBrief";
import { analyseCareer } from "@/services/career/careerInsights";
import { analyseWithAI } from "@/services/openai/chiefOfStaff";
import { buildRelationshipProfiles } from "@/services/relationships/relationshipEngine";
import { buildOpportunities, type OpportunityEngineOutput } from "@/services/opportunities/opportunityEngine";
import {
  DEMO_GOAL, DEMO_MEMORY, DEMO_INSIGHTS, DEMO_RELATIONSHIPS,
  DEMO_REPORT, DEMO_ENGINE_OUTPUT, DEMO_BRIEF, DEMO_RESEARCH_PLAN,
  DEMO_RESEARCH_RESULTS, DEMO_REFINED_BRIEF,
} from "@/data/demoData";
import type { CareerMemory } from "@/types";
import type { CareerInsights } from "@/types/CareerInsights";
import type { ChiefOfStaffReport } from "@/types/ChiefOfStaffReport";
import type { RelationshipProfile } from "@/types/RelationshipProfile";
import type { Opportunity } from "@/types/Opportunity";

// ─── Loading stages ───────────────────────────────────────────────────────────

const ANALYSING_STAGES = [
  "Understanding your career journey…",
  "Mapping your professional network…",
  "Identifying hidden opportunities…",
  "Evaluating career leverage…",
  "Preparing executive briefing…",
  "Prioritising highest-impact actions…",
] as const;

// ─── Types ────────────────────────────────────────────────────────────────────

type Phase = "upload" | "goal" | "analysing" | "report";

// ─── Component ────────────────────────────────────────────────────────────────

export function HomeClient() {
  const [phase, setPhase] = useState<Phase>("upload");
  const [demoMode, setDemoMode] = useState(false);
  const [memory, setMemory] = useState<CareerMemory | null>(null);
  const [insights, setInsights] = useState<CareerInsights | null>(null);
  const [relationships, setRelationships] = useState<RelationshipProfile[]>([]);
  const [goal, setGoal] = useState("");
  const [report, setReport] = useState<ChiefOfStaffReport | null>(null);
  const [engineOutput, setEngineOutput] = useState<OpportunityEngineOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pursuedOpportunity, setPursuedOpportunity] = useState<Opportunity | null>(null);

  // ── Demo Mode ─────────────────────────────────────────────────────────────

  function handleLaunchDemo() {
    setDemoMode(true);
    setMemory(DEMO_MEMORY);
    setInsights(DEMO_INSIGHTS);
    setRelationships(DEMO_RELATIONSHIPS);
    setGoal(DEMO_GOAL);
    setReport(DEMO_REPORT);
    setEngineOutput(DEMO_ENGINE_OUTPUT);
    setError(null);
    setPursuedOpportunity(null);
    setPhase("report");
  }

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleParseComplete = (mem: CareerMemory) => {
    const derived = analyseCareer(mem);
    const profiles = buildRelationshipProfiles(mem, derived);
    setMemory(mem);
    setInsights(derived);
    setRelationships(profiles);
    setPhase("goal");
  };

  const handleGoalSubmit = async (submittedGoal: string) => {
    if (!memory || !insights) return;
    setGoal(submittedGoal);
    setError(null);
    setPhase("analysing");

    try {
      const briefReport = await analyseWithAI(
        memory,
        insights,
        submittedGoal,
        relationships.slice(0, 5),
      );
      const output = buildOpportunities(insights, relationships, briefReport, submittedGoal);
      setReport(briefReport);
      setEngineOutput(output);
      setPhase("report");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Briefing failed. Please try again.",
      );
      setPhase("goal");
    }
  };

  const handleReset = () => {
    setDemoMode(false);
    setMemory(null);
    setInsights(null);
    setRelationships([]);
    setGoal("");
    setReport(null);
    setEngineOutput(null);
    setError(null);
    setPursuedOpportunity(null);
    setPhase("upload");
  };

  // ── Goal input ─────────────────────────────────────────────────────────────

  if (phase === "goal" && memory && insights) {
    return (
      <>
        <SiteNav />
        {error && (
          <div className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}
        <GoalInput
          name={memory.name}
          insights={insights}
          onSubmit={handleGoalSubmit}
          onReset={handleReset}
        />
      </>
    );
  }

  // ── Analysing ──────────────────────────────────────────────────────────────

  if (phase === "analysing") {
    return (
      <>
        <SiteNav />
        <div className="flex min-h-screen flex-col items-center justify-center">
          <LoadingScreen
            stages={ANALYSING_STAGES as unknown as string[]}
            color="violet"
            stageInterval={1800}
            sublabel={
              relationships.length > 0
                ? `${relationships.length.toLocaleString()} relationships scored`
                : undefined
            }
          />
        </div>
      </>
    );
  }

  // ── Opportunity Brief ──────────────────────────────────────────────────────

  if (phase === "report" && pursuedOpportunity && memory && insights) {
    return (
      <>
        <SiteNav />
        <OpportunityBrief
          opportunity={pursuedOpportunity}
          memory={memory}
          insights={insights}
          goal={goal}
          relationships={relationships}
          onBack={() => setPursuedOpportunity(null)}
          isDemoMode={demoMode}
          demoPlan={demoMode ? DEMO_BRIEF : undefined}
          demoResearchPlan={demoMode ? DEMO_RESEARCH_PLAN : undefined}
          demoResearchResults={demoMode ? DEMO_RESEARCH_RESULTS : undefined}
          demoRefinedBrief={demoMode ? DEMO_REFINED_BRIEF : undefined}
          onReset={handleReset}
        />
      </>
    );
  }

  // ── Dashboard ──────────────────────────────────────────────────────────────

  if (phase === "report" && memory && report && engineOutput) {
    return (
      <>
        <SiteNav />
        <OpportunityDashboard
          memory={memory}
          goal={goal}
          engineOutput={engineOutput}
          report={report}
          relationships={relationships}
          onReset={handleReset}
          onPursue={setPursuedOpportunity}
          isDemoMode={demoMode}
        />
      </>
    );
  }

  // ── Upload ─────────────────────────────────────────────────────────────────

  return (
    <>
      <SiteNav />
      <main
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 pb-24 pt-32"
        aria-label="Career Mission Control — import your LinkedIn archive"
      >
        {/* Background decoration */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.15]"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.5) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />
          <div
            className="absolute left-1/2 top-1/3 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(109,40,217,0.10) 0%, rgba(79,70,229,0.05) 50%, transparent 75%)",
              filter: "blur(60px)",
            }}
          />
          <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-[#080810] to-transparent" />
        </div>

        <div className="relative z-10 flex flex-col items-center gap-12">
          <HeroSection />
          <UploadCard onComplete={handleParseComplete} onDemo={handleLaunchDemo} />
          <p className="animate-fade-in-up text-xs tracking-wide text-zinc-700" style={{ animationDelay: "320ms" }}>
            No account required&nbsp;&nbsp;·&nbsp;&nbsp;Parsed locally&nbsp;&nbsp;·&nbsp;&nbsp;Zero retention
          </p>
        </div>
      </main>
    </>
  );
}
