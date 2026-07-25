/**
 * ChiefOfStaffReport.ts
 *
 * Output type for the AI Chief of Staff analysis.
 * Produced by the /api/analyse route and returned to the client.
 * Schema matches the JSON structure requested in the system prompt.
 */

export interface HighestLeverageAction {
  title: string;
  description: string;
  reason: string;
  expectedImpact: string;
  confidence: number;
}

export interface ChiefOfStaffReport {
  executiveSummary: string;
  highestLeverageAction: HighestLeverageAction;
  strengths: string[];
  blindSpots: string[];
  careerNarrative: string;
  recommendedProjects: string[];
  companiesToTarget: string[];
  networkStrategy: string[];
}
