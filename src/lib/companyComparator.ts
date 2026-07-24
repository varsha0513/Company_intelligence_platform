// ---------------------------------------------------------------------------
// Smart Company Comparator — service layer
// ---------------------------------------------------------------------------

import type { DashboardSkill } from "./companyData";
import { extractCompanyScores, computeWeightedScore, ATTRIBUTES, DEFAULT_WEIGHTS } from "./decisionMatrix";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ComparisonInput {
  companyA: {
    id: number;
    name: string;
    shortName: string;
    logoUrl: string;
    profile: Record<string, unknown>;
    skills: DashboardSkill[];
  };
  companyB: {
    id: number;
    name: string;
    shortName: string;
    logoUrl: string;
    profile: Record<string, unknown>;
    skills: DashboardSkill[];
  };
}

export interface ComparisonResult {
  overview: OverviewComparison;
  workCulture: WorkCultureComparison;
  careerGrowth: CareerGrowthComparison;
  technology: TechnologyComparison;
  skillDifficulty: SkillDifficultyComparison;
  interviewDifficulty: InterviewDifficultyComparison;
  preparationEffort: PreparationEffortComparison;
  workFlexibility: WorkFlexibilityComparison;
  learningOpportunities: LearningOpportunitiesComparison;
  brandReputation: BrandReputationComparison;
  esgStability: ESGStabilityComparison;
  prosCons: ProsConsResult;
  bestFor: BestForResult;
  smartRecommendation: SmartRecommendation;
  decisionMatrix: DecisionMatrixComparison;
  interviewReadinessDiff: InterviewReadinessDiffResult;
  resumeMatchDiff: ResumeMatchDiffResult;
  finalDecision: FinalDecision;
}

// ─── 1. Company Overview ─────────────────────────────────────────────────────

export interface OverviewComparison {
  rows: { label: string; valueA: string; valueB: string; diff: boolean }[];
}

function compareOverview(a: Record<string, unknown>, b: Record<string, unknown>): OverviewComparison {
  const get = (p: Record<string, unknown>, key: string) => p[key] != null ? String(p[key]) : "N/A";
  const keys: { label: string; keyA: string; keyB?: string }[] = [
    { label: "Industry", keyA: "industry" },
    { label: "Company Type", keyA: "company_type" },
    { label: "Headquarters", keyA: "headquarters_address" },
    { label: "Employee Size", keyA: "employee_size" },
    { label: "Founded Year", keyA: "incorporation_year" },
    { label: "Operating Countries", keyA: "operating_countries" },
  ];
  const rows = keys.map(({ label, keyA, keyB }) => {
    const va = get(a, keyA);
    const vb = get(b, keyB ?? keyA);
    return { label, valueA: va, valueB: vb, diff: va !== vb };
  });
  return { rows };
}

// ─── 2. Work Culture ─────────────────────────────────────────────────────────

export interface WorkCultureComparison {
  rows: { label: string; scoreA: number; scoreB: number; noteA: string; noteB: string }[];
}

function parseScore(val: unknown): number {
  if (val == null) return 5;
  const s = String(val).toLowerCase();
  const map: Record<string, number> = {
    excellent: 10, outstanding: 10, "very high": 9, high: 8, "above average": 7,
    good: 6, moderate: 5, average: 5, "below average": 4, low: 3, "very low": 2, poor: 2,
  };
  for (const [k, v] of Object.entries(map)) if (s.includes(k)) return v;
  const num = parseFloat(s.replace(/[^0-9.]/g, ""));
  if (!isNaN(num)) return Math.min(10, Math.max(1, Math.round(num / 10)));
  return 5;
}

function compareWorkCulture(a: Record<string, unknown>, b: Record<string, unknown>): WorkCultureComparison {
  const dimensions = [
    "work_culture_summary", "manager_quality", "diversity_inclusion_score",
    "learning_culture", "internal_mobility", "psychological_safety",
  ];

  const labels: Record<string, string> = {
    work_culture_summary: "Work Culture",
    manager_quality: "Manager Quality",
    diversity_inclusion_score: "Diversity",
    learning_culture: "Learning Culture",
    internal_mobility: "Internal Mobility",
    psychological_safety: "Psychological Safety",
  };

  const rows = dimensions.map((key) => ({
    label: labels[key] ?? key,
    scoreA: parseScore(a[key]),
    scoreB: parseScore(b[key]),
    noteA: a[key] != null ? String(a[key]).slice(0, 60) : "N/A",
    noteB: b[key] != null ? String(b[key]).slice(0, 60) : "N/A",
  }));

  // Burnout risk — inverted (lower is better)
  const burnoutA = parseScore(a.burnout_risk);
  const burnoutB = parseScore(b.burnout_risk);
  rows.push({
    label: "Burnout Risk (lower is better)",
    scoreA: 11 - burnoutA,
    scoreB: 11 - burnoutB,
    noteA: a.burnout_risk != null ? String(a.burnout_risk) : "N/A",
    noteB: b.burnout_risk != null ? String(b.burnout_risk) : "N/A",
  });

  return { rows };
}

// ─── 3. Career Growth ────────────────────────────────────────────────────────

export interface CareerGrowthComparison {
  rows: { label: string; scoreA: number; scoreB: number; winner: "A" | "B" | "tie" }[];
}

function compareCareerGrowth(a: Record<string, unknown>, b: Record<string, unknown>): CareerGrowthComparison {
  const dimensions = ["mentorship_availability", "promotion_clarity", "global_exposure",
    "client_quality", "exit_opportunities", "skill_relevance"];
  const labels: Record<string, string> = {
    mentorship_availability: "Mentorship",
    promotion_clarity: "Promotion",
    global_exposure: "Global Exposure",
    client_quality: "Client Quality",
    exit_opportunities: "Exit Opportunities",
    skill_relevance: "Skill Relevance",
  };
  const rows = dimensions.map((key) => {
    const sa = parseScore(a[key]);
    const sb = parseScore(b[key]);
    return { label: labels[key] ?? key, scoreA: sa, scoreB: sb, winner: sa > sb ? "A" as const : sb > sa ? "B" as const : "tie" as const };
  });
  return { rows };
}

// ─── 4. Technology Comparison ────────────────────────────────────────────────

export interface TechnologyComparison {
  rows: { label: string; valueA: string; valueB: string; winner: "A" | "B" | "tie" }[];
}

function compareTech(a: Record<string, unknown>, b: Record<string, unknown>): TechnologyComparison {
  const dims = [
    { label: "Tech Stack", key: "tech_stack" },
    { label: "AI Adoption", key: "ai_ml_adoption_level" },
    { label: "R&D Investment", key: "r_and_d_investment" },
    { label: "Technology Partners", key: "technology_partners" },
    { label: "Innovation Roadmap", key: "innovation_roadmap" },
  ];
  const rows = dims.map(({ label, key }) => {
    const va = a[key] != null ? String(a[key]) : "N/A";
    const vb = b[key] != null ? String(b[key]) : "N/A";
    const sa = parseScore(a[key]);
    const sb = parseScore(b[key]);
    return { label, valueA: va, valueB: vb, winner: sa > sb ? "A" as const : sb > sa ? "B" as const : "tie" as const };
  });
  return { rows };
}

// ─── 5. Skill Difficulty Comparison ──────────────────────────────────────────

export interface SkillDifficultyComparison {
  skillsA: DashboardSkill[];
  skillsB: DashboardSkill[];
  criticalA: DashboardSkill[];
  criticalB: DashboardSkill[];
  missingA: string[];
  missingB: string[];
}

function compareSkillDifficulty(skillsA: DashboardSkill[], skillsB: DashboardSkill[]): SkillDifficultyComparison {
  const criticalA = skillsA.filter((s) => s.criticality === "Critical");
  const criticalB = skillsB.filter((s) => s.criticality === "Critical");
  const namesA = skillsA.map((s) => s.name.toLowerCase());
  const namesB = skillsB.map((s) => s.name.toLowerCase());
  const missingA = namesB.filter((n) => !namesA.includes(n)).map(cap);
  const missingB = namesA.filter((n) => !namesB.includes(n)).map(cap);
  return { skillsA, skillsB, criticalA, criticalB, missingA, missingB };
}

// ─── 6. Interview Difficulty ─────────────────────────────────────────────────

export interface InterviewDifficultyComparison {
  levelA: "Easy" | "Medium" | "Hard" | "Very Hard";
  levelB: "Easy" | "Medium" | "Hard" | "Very Hard";
  explanationA: string;
  explanationB: string;
  scoreA: number;
  scoreB: number;
}

function estimateInterviewDifficulty(profile: Record<string, unknown>, skills: DashboardSkill[]): { level: InterviewDifficultyComparison["levelA"]; explanation: string; score: number } {
  const avgSkillLevel = skills.length > 0 ? skills.reduce((s, sk) => s + sk.score, 0) / skills.length : 5;
  const brandScore = parseScore(profile.brand_value) || parseScore(profile.external_recognition) || 5;
  const companySize = parseScore(profile.employee_size) || 5;
  const techScore = parseScore(profile.tech_adoption_rating) || 5;

  const raw = avgSkillLevel * 0.35 + brandScore * 0.3 + companySize * 0.15 + techScore * 0.2;
  const score = Math.min(100, Math.round(raw * 10));

  let level: InterviewDifficultyComparison["levelA"];
  if (score >= 80) level = "Very Hard";
  else if (score >= 60) level = "Hard";
  else if (score >= 40) level = "Medium";
  else level = "Easy";

  const name = profile.name != null ? String(profile.name) : "Company";
  const explanation =
    level === "Very Hard" ? `${name} has a demanding interview process with high skill requirements (avg ${avgSkillLevel.toFixed(1)}/10) and strong brand reputation.` :
    level === "Hard" ? `${name} requires solid preparation across multiple areas with moderately high expectations.` :
    level === "Medium" ? `${name} follows a standard interview process with fair expectations.` :
    `${name} has a relatively accessible interview process.`;

  return { level, explanation, score };
}

// ─── 7. Preparation Effort ───────────────────────────────────────────────────

export interface PreparationEffortComparison {
  weeksA: number;
  weeksB: number;
}

function estimatePrepWeeks(profile: Record<string, unknown>, skills: DashboardSkill[]): number {
  const difficulty = estimateInterviewDifficulty(profile, skills);
  return Math.max(2, Math.min(16, Math.round(difficulty.score / 12)));
}

// ─── 8. Work Flexibility ─────────────────────────────────────────────────────

export interface WorkFlexibilityComparison {
  rows: { label: string; valueA: string; valueB: string; winner: "A" | "B" | "tie" }[];
}

function compareFlexibility(a: Record<string, unknown>, b: Record<string, unknown>): WorkFlexibilityComparison {
  const dims = [
    { label: "Remote Policy", key: "remote_policy_details" },
    { label: "Hybrid Options", key: "hybrid_work_details" },
    { label: "Office Type", key: "office_type" },
    { label: "Working Hours", key: "typical_hours" },
    { label: "Weekend Work", key: "weekend_work" },
    { label: "Overtime", key: "overtime_policy" },
  ];
  const rows = dims.map(({ label, key }) => {
    const va = a[key] != null ? String(a[key]) : "N/A";
    const vb = b[key] != null ? String(b[key]) : "N/A";
    const sa = parseScore(a[key]);
    const sb = parseScore(b[key]);
    return { label, valueA: va, valueB: vb, winner: sa > sb ? "A" as const : sb > sa ? "B" as const : "tie" as const };
  });
  return { rows };
}

// ─── 9. Learning Opportunities ───────────────────────────────────────────────

export interface LearningOpportunitiesComparison {
  rows: { label: string; valueA: string; valueB: string; winner: "A" | "B" | "tie" }[];
}

function compareLearning(a: Record<string, unknown>, b: Record<string, unknown>): LearningOpportunitiesComparison {
  const dims = [
    { label: "Training Programs", key: "training_spend" },
    { label: "Certifications", key: "certification_support" },
    { label: "Internal LMS", key: "internal_lms_quality" },
    { label: "Cross-functional Exposure", key: "cross_functional_exposure" },
  ];
  const rows = dims.map(({ label, key }) => {
    const va = a[key] != null ? String(a[key]) : "N/A";
    const vb = b[key] != null ? String(b[key]) : "N/A";
    const sa = parseScore(a[key]);
    const sb = parseScore(b[key]);
    return { label, valueA: va, valueB: vb, winner: sa > sb ? "A" as const : sb > sa ? "B" as const : "tie" as const };
  });
  return { rows };
}

// ─── 10. Brand Reputation ────────────────────────────────────────────────────

export interface BrandReputationComparison {
  rows: { label: string; valueA: string; valueB: string; winner: "A" | "B" | "tie" }[];
}

function compareBrand(a: Record<string, unknown>, b: Record<string, unknown>): BrandReputationComparison {
  const dims = [
    { label: "Awards & Recognition", key: "awards_recognitions" },
    { label: "Global Recognition", key: "global_recognition" },
    { label: "Brand Value", key: "brand_value" },
    { label: "Social Presence", key: "social_presence" },
    { label: "Brand Sentiment", key: "brand_sentiment_score" },
  ];
  const rows = dims.map(({ label, key }) => {
    const va = a[key] != null ? String(a[key]) : "N/A";
    const vb = b[key] != null ? String(b[key]) : "N/A";
    const sa = parseScore(a[key]);
    const sb = parseScore(b[key]);
    return { label, valueA: va, valueB: vb, winner: sa > sb ? "A" as const : sb > sa ? "B" as const : "tie" as const };
  });
  return { rows };
}

// ─── 11. ESG & Stability ─────────────────────────────────────────────────────

export interface ESGStabilityComparison {
  rows: { label: string; valueA: string; valueB: string; winner: "A" | "B" | "tie" }[];
}

function compareESG(a: Record<string, unknown>, b: Record<string, unknown>): ESGStabilityComparison {
  const dims = [
    { label: "Sustainability", key: "sustainability_initiatives" },
    { label: "Ethics & Compliance", key: "ethical_standards" },
    { label: "Compliance", key: "compliance_certifications" },
    { label: "Financial Stability", key: "profitability_status" },
    { label: "Growth Rate", key: "yoy_growth_rate" },
  ];
  const rows = dims.map(({ label, key }) => {
    const va = a[key] != null ? String(a[key]) : "N/A";
    const vb = b[key] != null ? String(b[key]) : "N/A";
    const sa = parseScore(a[key]);
    const sb = parseScore(b[key]);
    return { label, valueA: va, valueB: vb, winner: sa > sb ? "A" as const : sb > sa ? "B" as const : "tie" as const };
  });
  return { rows };
}

// ─── 12. Pros & Cons ─────────────────────────────────────────────────────────

export interface ProsConsResult {
  prosA: string[];
  consA: string[];
  prosB: string[];
  consB: string[];
}

function generateProsCons(name: string, profile: Record<string, unknown>, skills: DashboardSkill[]): { pros: string[]; cons: string[] } {
  const pros: string[] = [];
  const cons: string[] = [];

  const scores = extractCompanyScores(profile, 0, name, name, "");
  for (const attr of ATTRIBUTES) {
    const s = scores[attr.key] ?? 5;
    if (s >= 7) {
      const templates: Record<string, string[]> = {
        learning: [`Excellent learning & development`, `Strong training programs`],
        salary: [`Competitive compensation`, `Good salary potential`],
        brand: [`Strong brand reputation`, `Prestigious employer`],
        workLife: [`Good work-life balance`, `Healthy work culture`],
        remote: [`Excellent remote flexibility`, `Modern work arrangements`],
        careerGrowth: [`Clear career progression`, `Strong growth opportunities`],
        tech: [`Cutting-edge technology stack`, `Modern tech environment`],
        innovation: [`Highly innovative culture`, `Forward-thinking`],
        global: [`Strong global exposure`, `International opportunities`],
        benefits: [`Comprehensive benefits`, `Great perks`],
        stability: [`High job stability`, `Strong market position`],
      };
      const t = templates[attr.key];
      if (t) pros.push(t[0]);
    } else if (s <= 4) {
      const templates: Record<string, string[]> = {
        learning: [`Limited learning & development`],
        salary: [`Lower compensation potential`],
        brand: [`Weaker brand recognition`],
        workLife: [`Poor work-life balance`, `High burnout risk`],
        remote: [`Limited remote flexibility`],
        careerGrowth: [`Slow career progression`, `Limited growth`],
        tech: [`Outdated technology stack`],
        innovation: [`Less innovative environment`],
        global: [`Limited global exposure`],
        benefits: [`Minimal benefits`],
        stability: [`Lower job stability`],
      };
      const t = templates[attr.key];
      if (t) cons.push(t[0]);
    }
  }

  // Skill-based
  if (skills.length > 8) pros.push(`Wide range of required skills (${skills.length})`);
  else if (skills.length <= 3) cons.push(`Limited required skill set (${skills.length})`);

  // Size-based
  const size = profile.employee_size;
  if (size != null) {
    const s = String(size).toLowerCase();
    if (s.includes("10000") || s.includes("50000") || s.includes("100000")) pros.push(`Large organization with stability`);
    else cons.push(`Large organization — may feel bureaucratic`);
  }

  return { pros: [...new Set(pros)].slice(0, 6), cons: [...new Set(cons)].slice(0, 6) };
}

// ─── 13. Best For ────────────────────────────────────────────────────────────

export interface BestForResult {
  chooseA: string[];
  chooseB: string[];
}

function generateBestFor(a: Record<string, unknown>, b: Record<string, unknown>): BestForResult {
  const aScores = extractCompanyScores(a, 0, "", "", "");
  const bScores = extractCompanyScores(b, 0, "", "", "");

  const chooseA: string[] = [];
  const chooseB: string[] = [];

  const comparisons: { attr: string; ifA: string; ifB: string }[] = [
    { attr: "learning", ifA: "Prioritize learning & development", ifB: "Prefer hands-on learning" },
    { attr: "brand", ifA: "Value brand reputation", ifB: "Prefer less corporate environment" },
    { attr: "workLife", ifA: "Need good work-life balance", ifB: "Okay with demanding schedules" },
    { attr: "remote", ifA: "Want remote/hybrid flexibility", ifB: "Prefer office environment" },
    { attr: "careerGrowth", ifA: "Want fast career growth", ifB: "Prefer stable, steady progression" },
    { attr: "tech", ifA: "Want cutting-edge technology", ifB: "Prefer established tech stack" },
    { attr: "innovation", ifA: "Thrive in innovative environments", ifB: "Prefer structured processes" },
    { attr: "global", ifA: "Want international exposure", ifB: "Prefer local/domestic focus" },
    { attr: "stability", ifA: "Need high job stability", ifB: "Open to higher risk/reward" },
  ];

  for (const c of comparisons) {
    const diff = (aScores[c.attr] ?? 5) - (bScores[c.attr] ?? 5);
    if (diff >= 2) chooseA.push(c.ifA);
    else if (diff <= -2) chooseB.push(c.ifB);
  }

  return {
    chooseA: [...new Set(chooseA)].slice(0, 5),
    chooseB: [...new Set(chooseB)].slice(0, 5),
  };
}

// ─── 14. Smart Recommendation ────────────────────────────────────────────────

export interface SmartRecommendation {
  winner: "A" | "B" | "tie";
  winnerName: string;
  confidence: number;
  reasons: string[];
  overallScoreA: number;
  overallScoreB: number;
}

function generateSmartRecommendation(
  nameA: string, nameB: string,
  a: Record<string, unknown>, b: Record<string, unknown>,
): SmartRecommendation {
  const scoresA = extractCompanyScores(a, 0, nameA, nameA, "");
  const scoresB = extractCompanyScores(b, 0, nameB, nameB, "");

  const weights = DEFAULT_WEIGHTS;
  const overallA = computeWeightedScore(scoresA, weights) * 10;
  const overallB = computeWeightedScore(scoresB, weights) * 10;

  const diff = Math.abs(overallA - overallB);
  const confidence = Math.min(98, Math.round(50 + diff * 2));

  const reasons: string[] = [];
  for (const attr of ATTRIBUTES) {
    const sa = scoresA[attr.key] ?? 5;
    const sb = scoresB[attr.key] ?? 5;
    if (sa - sb >= 1.5) reasons.push(`Better ${attr.label.toLowerCase()}`);
    else if (sb - sa >= 1.5) reasons.push(`Better ${attr.label.toLowerCase()}`);
  }

  const winner = overallA > overallB ? "A" as const : overallB > overallA ? "B" as const : "tie" as const;
  const winnerName = winner === "A" ? nameA : winner === "B" ? nameB : "Tie";

  return {
    winner,
    winnerName,
    confidence,
    reasons: reasons.slice(0, 5),
    overallScoreA: Math.round(overallA),
    overallScoreB: Math.round(overallB),
  };
}

// ─── 15. Decision Matrix ─────────────────────────────────────────────────────

export interface DecisionMatrixComparison {
  scoresA: Record<string, number>;
  scoresB: Record<string, number>;
  weightedA: number;
  weightedB: number;
  weights: Record<string, number>;
}

function computeDecisionMatrix(
  a: Record<string, unknown>, b: Record<string, unknown>,
  nameA: string, nameB: string,
  weights: Record<string, number>,
): DecisionMatrixComparison {
  const scoresA = extractCompanyScores(a, 0, nameA, nameA, "");
  const scoresB = extractCompanyScores(b, 0, nameB, nameB, "");
  const weightedA = computeWeightedScore(scoresA, weights) * 10;
  const weightedB = computeWeightedScore(scoresB, weights) * 10;
  return { scoresA, scoresB, weightedA: Math.round(weightedA), weightedB: Math.round(weightedB), weights };
}

// ─── 16. Interview Readiness Difference ──────────────────────────────────────

export interface InterviewReadinessDiffResult {
  skillsA: { name: string; rating: number }[];
  skillsB: { name: string; rating: number }[];
}

function interviewReadinessDiff(skillsA: DashboardSkill[], skillsB: DashboardSkill[]): InterviewReadinessDiffResult {
  const toRating = (skill: DashboardSkill): number => Math.min(5, Math.max(1, Math.round(skill.score / 2)));
  return {
    skillsA: skillsA.map((s) => ({ name: s.name, rating: toRating(s) })),
    skillsB: skillsB.map((s) => ({ name: s.name, rating: toRating(s) })),
  };
}

// ─── 17. Resume Match Difference ─────────────────────────────────────────────

export interface ResumeMatchDiffResult {
  available: boolean;
  matchA?: number;
  matchB?: number;
  reasons?: string[];
  betterCompany?: string;
}

function computeResumeMatchDiff(
  resumeSkills: string[] | null,
  skillsA: DashboardSkill[],
  skillsB: DashboardSkill[],
  nameA: string, nameB: string,
): ResumeMatchDiffResult {
  if (!resumeSkills || resumeSkills.length === 0) {
    return { available: false };
  }

  const lower = resumeSkills.map((s) => s.toLowerCase());
  const matchA = skillsA.length > 0 ? Math.round(skillsA.filter((s) => lower.includes(s.name.toLowerCase())).length / skillsA.length * 100) : 0;
  const matchB = skillsB.length > 0 ? Math.round(skillsB.filter((s) => lower.includes(s.name.toLowerCase())).length / skillsB.length * 100) : 0;

  const reasons: string[] = [];
  const betterCompany = matchA > matchB ? nameA : matchB > matchA ? nameB : null;

  const betterSkills = matchA > matchB ? skillsA : skillsB;
  const matchedBetter = betterSkills.filter((s) => lower.includes(s.name.toLowerCase()));
  matchedBetter.slice(0, 4).forEach((s) => reasons.push(`${s.name}`));

  return { available: true, matchA, matchB, reasons: reasons.length > 0 ? [`Your resume aligns better with ${betterCompany} because:`, ...reasons.map((r) => `✓ ${r}`)] : [], betterCompany: betterCompany ?? undefined };
}

// ─── 18. Final Decision ──────────────────────────────────────────────────────

export interface FinalDecision {
  winner: "A" | "B" | "tie";
  winnerName: string;
  overallScoreA: number;
  overallScoreB: number;
  bestLearning: "A" | "B";
  bestWorkLife: "A" | "B";
  bestTech: "A" | "B";
  bestCareerGrowth: "A" | "B";
}

function computeFinalDecision(
  nameA: string, nameB: string,
  a: Record<string, unknown>, b: Record<string, unknown>,
): FinalDecision {
  const aScores = extractCompanyScores(a, 0, nameA, nameA, "");
  const bScores = extractCompanyScores(b, 0, nameB, nameB, "");
  const weights = DEFAULT_WEIGHTS;
  const overallA = Math.round(computeWeightedScore(aScores, weights) * 10);
  const overallB = Math.round(computeWeightedScore(bScores, weights) * 10);

  const winner = overallA > overallB ? "A" as const : overallB > overallA ? "B" as const : "tie" as const;

  const best = (key: string): "A" | "B" =>
    (aScores[key] ?? 5) >= (bScores[key] ?? 5) ? "A" : "B";

  return {
    winner,
    winnerName: winner === "A" ? nameA : winner === "B" ? nameB : "Tie",
    overallScoreA: overallA,
    overallScoreB: overallB,
    bestLearning: best("learning"),
    bestWorkLife: best("workLife"),
    bestTech: best("tech"),
    bestCareerGrowth: best("careerGrowth"),
  };
}

// ─── Main orchestrator ───────────────────────────────────────────────────────

export function compareCompanies(input: ComparisonInput): ComparisonResult {
  const { companyA, companyB } = input;

  return {
    overview: compareOverview(companyA.profile, companyB.profile),
    workCulture: compareWorkCulture(companyA.profile, companyB.profile),
    careerGrowth: compareCareerGrowth(companyA.profile, companyB.profile),
    technology: compareTech(companyA.profile, companyB.profile),
    skillDifficulty: compareSkillDifficulty(companyA.skills, companyB.skills),
    interviewDifficulty: (() => {
      const diffA = estimateInterviewDifficulty(companyA.profile, companyA.skills);
      const diffB = estimateInterviewDifficulty(companyB.profile, companyB.skills);
      return {
        levelA: diffA.level, explanationA: diffA.explanation, scoreA: diffA.score,
        levelB: diffB.level, explanationB: diffB.explanation, scoreB: diffB.score,
      };
    })(),
    preparationEffort: {
      weeksA: estimatePrepWeeks(companyA.profile, companyA.skills),
      weeksB: estimatePrepWeeks(companyB.profile, companyB.skills),
    },
    workFlexibility: compareFlexibility(companyA.profile, companyB.profile),
    learningOpportunities: compareLearning(companyA.profile, companyB.profile),
    brandReputation: compareBrand(companyA.profile, companyB.profile),
    esgStability: compareESG(companyA.profile, companyB.profile),
    prosCons: (() => {
      const pa = generateProsCons(companyA.name, companyA.profile, companyA.skills);
      const pb = generateProsCons(companyB.name, companyB.profile, companyB.skills);
      return { prosA: pa.pros, consA: pa.cons, prosB: pb.pros, consB: pb.cons };
    })(),
    bestFor: generateBestFor(companyA.profile, companyB.profile),
    smartRecommendation: generateSmartRecommendation(
      companyA.name, companyB.name,
      companyA.profile, companyB.profile,
    ),
    decisionMatrix: computeDecisionMatrix(
      companyA.profile, companyB.profile,
      companyA.name, companyB.name,
      DEFAULT_WEIGHTS,
    ),
    interviewReadinessDiff: interviewReadinessDiff(companyA.skills, companyB.skills),
    resumeMatchDiff: { available: false },
    finalDecision: computeFinalDecision(companyA.name, companyB.name, companyA.profile, companyB.profile),
  };
}

export function recalcDecisionMatrix(
  result: ComparisonResult,
  weights: Record<string, number>,
): ComparisonResult {
  const aScores = result.decisionMatrix.scoresA;
  const bScores = result.decisionMatrix.scoresB;
  return {
    ...result,
    decisionMatrix: {
      scoresA: aScores,
      scoresB: bScores,
      weightedA: Math.round(computeWeightedScore(aScores, weights) * 10),
      weightedB: Math.round(computeWeightedScore(bScores, weights) * 10),
      weights,
    },
  };
}

export function updateResumeMatch(
  result: ComparisonResult,
  resumeSkills: string[],
  nameA: string, nameB: string,
  skillsA: DashboardSkill[], skillsB: DashboardSkill[],
): ComparisonResult {
  return {
    ...result,
    resumeMatchDiff: computeResumeMatchDiff(resumeSkills, skillsA, skillsB, nameA, nameB),
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function cap(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}
