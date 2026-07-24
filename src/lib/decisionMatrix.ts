import { isNullish } from "./companyData";

export interface DecisionAttribute {
  key: string;
  label: string;
  icon: string;
  extract: (profile: Record<string, unknown>) => number;
}

function parseGrade(value: unknown): number | null {
  if (isNullish(value)) return null;
  const s = String(value).trim().toLowerCase();

  const scoreMap: Record<string, number> = {
    excellent: 10, outstanding: 10, "very high": 9, high: 8,
    "above average": 7, good: 6, average: 5, moderate: 5,
    "below average": 4, low: 3, "very low": 2, poor: 2, minimal: 1,
  };
  for (const [k, v] of Object.entries(scoreMap)) {
    if (s.includes(k)) return v;
  }

  const numeric = parseFloat(s.replace(/[^0-9.]/g, ""));
  if (!isNaN(numeric)) {
    if (numeric >= 90) return 10;
    if (numeric >= 75) return 8;
    if (numeric >= 60) return 6;
    if (numeric >= 40) return 4;
    if (numeric >= 20) return 2;
    return 1;
  }

  return null;
}

function avgNumeric(...vals: (string | undefined | null)[]): number {
  const nums = vals
    .filter((v): v is string => !isNullish(v))
    .map((v) => parseFloat(v.replace(/[^0-9.]/g, "")))
    .filter((n) => !isNaN(n));
  if (nums.length === 0) return 5;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

function countPositive(...vals: (string | undefined | null)[]): number {
  const positive = vals
    .filter((v): v is string => !isNullish(v))
    .filter((v) => {
      const s = v.toLowerCase();
      return s.includes("yes") || s.includes("strong") || s.includes("high") ||
             s.includes("good") || s.includes("excellent") || s.includes("extensive") ||
             s.includes("supportive") || s.includes("robust") || s.includes("available");
    }).length;
  if (positive === 0) return 3;
  return Math.min(10, positive * 2 + 3);
}

function listScore(key: string, profile: Record<string, unknown>): number {
  const v = profile[key];
  if (isNullish(v)) return 5;
  const items = String(v).split(/[\n;•]|(?<=[a-z0-9)])\.\s+/i).filter(Boolean);
  return Math.min(10, Math.max(1, items.length + 3));
}

function booleanScore(...keys: string[]): (profile: Record<string, unknown>) => number {
  return (profile) => {
    let score = 5;
    for (const key of keys) {
      const v = profile[key];
      if (isNullish(v)) continue;
      const s = String(v).toLowerCase();
      if (s.includes("yes") || s.includes("true") || s.includes("available") ||
          s.includes("supportive") || s.includes("excellent") || s.includes("strong")) {
        score += 1;
      } else if (s.includes("no") || s.includes("false") || s.includes("poor") ||
                 s.includes("high") || s.includes("frequent") || s.includes("significant")) {
        if (key.includes("burnout") || key.includes("risk") || key.includes("layoff")) {
          score -= 1;
        }
      }
    }
    return Math.min(10, Math.max(1, score));
  };
}

export const ATTRIBUTES: DecisionAttribute[] = [
  {
    key: "learning",
    label: "Learning",
    icon: "GraduationCap",
    extract: (p) => {
      const grades = [
        parseGrade(p.training_spend),
        parseGrade(p.learning_culture),
        parseGrade(p.onboarding_quality),
        parseGrade(p.mentorship_availability),
        parseGrade(p.cross_functional_exposure),
      ].filter((n): n is number => n !== null);
      if (grades.length === 0) return listScore("learning_culture", p);
      return Math.round(grades.reduce((a, b) => a + b, 0) / grades.length);
    },
  },
  {
    key: "salary",
    label: "Salary Potential",
    icon: "BadgeDollarSign",
    extract: (p) => {
      const grades = [
        parseGrade(p.annual_revenue),
        parseGrade(p.yoy_growth_rate),
        parseGrade(p.valuation),
        parseGrade(p.profitability_status),
        parseGrade(p.bonus_predictability),
      ].filter((n): n is number => n !== null);
      if (grades.length === 0) return avgNumeric(p.annual_revenue, p.valuation);
      return Math.round(grades.reduce((a, b) => a + b, 0) / grades.length);
    },
  },
  {
    key: "brand",
    label: "Brand Reputation",
    icon: "Star",
    extract: (p) => {
      const grades = [
        parseGrade(p.brand_value),
        parseGrade(p.brand_sentiment_score),
        parseGrade(p.external_recognition),
        parseGrade(p.glassdoor_rating),
        parseGrade(p.indeed_rating),
        parseGrade(p.google_rating),
      ].filter((n): n is number => n !== null);
      if (grades.length === 0) return listScore("awards_recognitions", p);
      return Math.round(grades.reduce((a, b) => a + b, 0) / grades.length);
    },
  },
  {
    key: "workLife",
    label: "Work Life Balance",
    icon: "HeartHandshake",
    extract: (p) => {
      const burnout = parseGrade(p.burnout_risk);
      const typical = parseGrade(p.typical_hours);
      const weekend = parseGrade(p.weekend_work);
      const psych = parseGrade(p.psychological_safety);
      const culture = parseGrade(p.work_culture_summary);
      const diversity = parseGrade(p.diversity_inclusion_score);
      const ethics = parseGrade(p.ethical_standards);
      const grades = [burnout, typical, weekend, psych, culture, diversity, ethics]
        .filter((n): n is number => n !== null);
      if (grades.length === 0) return countPositive("work_culture_summary", "psychological_safety", "diversity_inclusion_score");
      return Math.round(grades.reduce((a, b) => a + b, 0) / grades.length);
    },
  },
  {
    key: "remote",
    label: "Remote Flexibility",
    icon: "Globe",
    extract: (p) => {
      const grades = [
        parseGrade(p.remote_policy_details),
        parseGrade(p.flexibility_level),
        parseGrade(p.location_centrality),
      ].filter((n): n is number => n !== null);
      if (grades.length === 0) return countPositive("remote_policy_details", "flexibility_level");
      return Math.round(grades.reduce((a, b) => a + b, 0) / grades.length);
    },
  },
  {
    key: "careerGrowth",
    label: "Career Growth",
    icon: "TrendingUp",
    extract: (p) => {
      const grades = [
        parseGrade(p.internal_mobility),
        parseGrade(p.promotion_clarity),
        parseGrade(p.role_clarity),
        parseGrade(p.early_ownership),
        parseGrade(p.work_impact),
        parseGrade(p.exit_opportunities),
        parseGrade(p.skill_relevance),
      ].filter((n): n is number => n !== null);
      if (grades.length === 0) return listScore("exit_opportunities", p);
      return Math.round(grades.reduce((a, b) => a + b, 0) / grades.length);
    },
  },
  {
    key: "tech",
    label: "Technology Exposure",
    icon: "Cpu",
    extract: (p) => {
      const grades = [
        parseGrade(p.tech_adoption_rating),
        parseGrade(p.ai_ml_adoption_level),
        parseGrade(p.r_and_d_investment),
        parseGrade(p.cybersecurity_posture),
      ].filter((n): n is number => n !== null);
      if (grades.length === 0) return listScore("tech_stack", p);
      return Math.round(grades.reduce((a, b) => a + b, 0) / grades.length);
    },
  },
  {
    key: "innovation",
    label: "Innovation",
    icon: "Lightbulb",
    extract: (p) => {
      const grades = [
        parseGrade(p.innovation_roadmap),
        parseGrade(p.unique_differentiators),
        parseGrade(p.competitive_advantages),
        parseGrade(p.r_and_d_investment),
      ].filter((n): n is number => n !== null);
      if (grades.length === 0) return listScore("innovation_roadmap", p);
      return Math.round(grades.reduce((a, b) => a + b, 0) / grades.length);
    },
  },
  {
    key: "global",
    label: "Global Exposure",
    icon: "Globe2",
    extract: (p) => {
      const grades = [
        parseGrade(p.global_exposure),
        parseGrade(p.office_count),
        parseGrade(p.operating_countries),
      ].filter((n): n is number => n !== null);
      if (grades.length === 0) {
        const ops = p.operating_countries;
        if (!isNullish(ops)) {
          const countries = String(ops).split(/[,;]/).length;
          return Math.min(10, Math.max(1, countries * 2));
        }
        return 5;
      }
      return Math.round(grades.reduce((a, b) => a + b, 0) / grades.length);
    },
  },
  {
    key: "benefits",
    label: "Benefits",
    icon: "Gift",
    extract: (p) => {
      const grades = [
        parseGrade(p.esops_incentives),
        parseGrade(p.family_health_insurance),
        parseGrade(p.leave_policy),
        parseGrade(p.lifestyle_benefits),
        parseGrade(p.relocation_support),
      ].filter((n): n is number => n !== null);
      if (grades.length === 0) {
        const fields = ["esops_incentives", "family_health_insurance", "leave_policy", "lifestyle_benefits", "relocation_support"];
        const filled = fields.filter((f) => !isNullish(p[f])).length;
        return Math.min(10, Math.max(1, filled * 2 + 2));
      }
      return Math.round(grades.reduce((a, b) => a + b, 0) / grades.length);
    },
  },
  {
    key: "stability",
    label: "Job Stability",
    icon: "Shield",
    extract: (p) => {
      const grades = [
        parseGrade(p.employee_size),
        parseGrade(p.layoff_history),
        parseGrade(p.churn_rate),
        parseGrade(p.crisis_behavior),
        parseGrade(p.incorporation_year),
      ].filter((n): n is number => n !== null);
      if (grades.length === 0) {
        const size = avgNumeric(p.employee_size);
        return Math.min(10, Math.max(1, size));
      }
      return Math.round(grades.reduce((a, b) => a + b, 0) / grades.length);
    },
  },
];

export interface CompanyScores {
  companyId: number;
  name: string;
  shortName: string;
  logoUrl: string;
  scores: Record<string, number>;
  weightedScore: number;
}

export function extractCompanyScores(
  profile: Record<string, unknown>,
  companyId: number,
  name: string,
  shortName: string,
  logoUrl: string,
): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const attr of ATTRIBUTES) {
    scores[attr.key] = attr.extract(profile);
  }
  return scores;
}

export function computeWeightedScore(
  companyScores: Record<string, number>,
  weights: Record<string, number>,
): number {
  let numerator = 0;
  let denominator = 0;
  for (const attr of ATTRIBUTES) {
    const w = weights[attr.key] ?? 5;
    if (w === 0) continue;
    numerator += w * (companyScores[attr.key] ?? 5);
    denominator += w;
  }
  if (denominator === 0) return 0;
  return numerator / denominator;
}

export function rankCompanies(
  companies: Array<{
    companyId: number;
    name: string;
    shortName: string;
    logoUrl: string;
    scores: Record<string, number>;
  }>,
  weights: Record<string, number>,
): CompanyScores[] {
  return companies
    .map((c) => ({
      companyId: c.companyId,
      name: c.name,
      shortName: c.shortName,
      logoUrl: c.logoUrl,
      scores: c.scores,
      weightedScore: computeWeightedScore(c.scores, weights),
    }))
    .sort((a, b) => b.weightedScore - a.weightedScore);
}

export function getTopReasons(
  companyScores: Record<string, number>,
  weights: Record<string, number>,
  count: number = 3,
): string[] {
  const weighted = ATTRIBUTES.map((attr) => ({
    key: attr.key,
    label: attr.label,
    contribution: (companyScores[attr.key] ?? 5) * (weights[attr.key] ?? 5),
    score: companyScores[attr.key] ?? 5,
    weight: weights[attr.key] ?? 5,
  }))
    .filter((a) => a.weight > 0 && a.score >= 6)
    .sort((a, b) => b.contribution - a.contribution);

  const reasonTemplates: Record<string, string[]> = {
    learning: ["Strong learning culture", "Excellent mentorship", "Great skill development"],
    salary: ["Top compensation", "High earning potential", "Competitive salary"],
    brand: ["Strong brand reputation", "Prestigious employer", "Excellent market standing"],
    workLife: ["Great work-life balance", "Healthy culture", "Supportive environment"],
    remote: ["Excellent remote policy", "Flexible work options", "Remote-friendly"],
    careerGrowth: ["Strong career growth", "Clear promotion path", "Great advancement opportunities"],
    tech: ["Cutting-edge tech stack", "Modern tools", "Latest technologies"],
    innovation: ["Highly innovative", "Pacesetter in industry", "Forward-thinking"],
    global: ["Global opportunities", "International exposure", "Worldwide presence"],
    benefits: ["Excellent benefits", "Great perks", "Comprehensive benefits"],
    stability: ["High job stability", "Strong market position", "Stable employer"],
  };

  return weighted.slice(0, count).map((a) => {
    const templates = reasonTemplates[a.key] ?? [`Strong ${a.label.toLowerCase()}`];
    return templates[0];
  });
}

export function generateExplanation(
  companyName: string,
  companyScores: Record<string, number>,
  weights: Record<string, number>,
): string {
  const sorted = ATTRIBUTES.map((attr) => ({
    key: attr.key,
    label: attr.label,
    weight: weights[attr.key] ?? 5,
    score: companyScores[attr.key] ?? 5,
  }))
    .filter((a) => a.weight > 0)
    .sort((a, b) => b.weight - a.weight);

  const topWeights = sorted.slice(0, 2);
  const topScores = [...sorted]
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  if (topWeights.length === 0) {
    return `${companyName} offers a well-rounded experience across multiple dimensions.`;
  }

  const priorityAreas = topWeights.map((a) => a.label.toLowerCase()).join(" and ");
  const strengthAreas = topScores.map((a) => a.label.toLowerCase());

  const strengthFragments: string[] = [];
  for (const area of topWeights) {
    const s = area.score;
    if (s >= 8) strengthFragments.push(`excels in ${area.label.toLowerCase()}`);
    else if (s >= 6) strengthFragments.push(`performs well in ${area.label.toLowerCase()}`);
  }

  if (strengthFragments.length === 0) {
    return `We recommend ${companyName} because your highest priorities are ${priorityAreas}. ${companyName} offers competitive offerings across these dimensions.`;
  }

  return `We recommend ${companyName} because your highest priorities are ${priorityAreas}. ${companyName} ${strengthFragments.join(", ")}, making it a strong match for your preferences.`;
}

const STORAGE_KEY = "decision-matrix-preferences";

export function loadPreferences(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

export function savePreferences(weights: Record<string, number>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(weights));
  } catch {
  }
}

export const DEFAULT_WEIGHTS: Record<string, number> = Object.fromEntries(
  ATTRIBUTES.map((a) => [a.key, 5]),
);
