import { SEED_COMPANIES } from "@/data/seedCompanies";

export interface CompanySummary {
  company_id: number;
  name: string;
  short_name: string;
  logo_url: string;
  category: string;
  company_type: string;
  incorporation_year: number | string;
  employee_size: string;
  headquarters_address: string;
  operating_countries: string;
  office_locations: string;
  yoy_growth_rate: string;
  website_url: string;
}

export interface CompanyProfile extends CompanySummary {
  [key: string]: unknown;
}

export interface DashboardSkill {
  id: number;
  name: string;
  requiredLevel: number;
  proficiency: string;
  bloom: "CU" | "AP" | "AS" | "EV" | "CR";
  criticality: "Critical" | "Important" | "Baseline";
  score: number;
}

export const asString = (v: unknown): string => (v == null ? "" : String(v));
export const asRecord = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" ? (v as Record<string, unknown>) : {};

const NULL_TOKENS = new Set(["na", "n/a", "none", "-", "null", "undefined", ""]);
export const isNullish = (v: unknown): boolean => {
  if (v == null) return true;
  const s = String(v).trim().toLowerCase();
  return NULL_TOKENS.has(s);
};

export const splitItems = (v: unknown): string[] => {
  const s = asString(v);
  if (!s) return [];
  return s
    .split(/[\n;•]|(?<=[a-z0-9)])\.\s+/i)
    .map((x) => x.trim())
    .filter(Boolean);
};

export const titleCaseFromCode = (s: string): string =>
  s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export function proficiencyToBloom(level: number): DashboardSkill["bloom"] {
  if (level <= 2) return "CU";
  if (level <= 4) return "AP";
  if (level <= 6) return "AS";
  if (level <= 8) return "EV";
  return "CR";
}

export function scoreToCriticality(score: number): DashboardSkill["criticality"] {
  if (score >= 7) return "Critical";
  if (score >= 5) return "Important";
  return "Baseline";
}

export function scoreToDifficulty(score: number): "EXPERT" | "ADVANCED" | "PRO" | "BEGINNER" {
  if (score >= 8) return "EXPERT";
  if (score >= 6) return "ADVANCED";
  if (score >= 4) return "PRO";
  return "BEGINNER";
}

export function normalizeCompanySummary(short: Record<string, unknown>): CompanySummary {
  return {
    company_id: Number(short.company_id ?? 0),
    name: asString(short.name),
    short_name: asString(short.short_name),
    logo_url: asString(short.logo_url),
    category: asString(short.category),
    company_type: asString(short.company_type),
    incorporation_year: (short.incorporation_year as number) ?? "",
    employee_size: asString(short.employee_size),
    headquarters_address: asString(short.headquarters_address),
    operating_countries: asString(short.operating_countries),
    office_locations: asString(short.office_locations),
    yoy_growth_rate: asString(short.yoy_growth_rate),
    website_url: asString(short.website_url),
  };
}

export function normalizeCompanyProfile(
  full: Record<string, unknown>,
  short: Record<string, unknown>,
): CompanyProfile {
  const summary = normalizeCompanySummary({ ...short });
  return { ...summary, ...full } as CompanyProfile;
}

export function normalizeDashboardSkills(
  skills: Array<{
    skill_set_id: number;
    skill_set_name: string;
    required_level: number;
    required_proficiency: string;
  }>,
): DashboardSkill[] {
  return skills
    .map((s) => ({
      id: s.skill_set_id,
      name: s.skill_set_name,
      requiredLevel: s.required_level,
      proficiency: s.required_proficiency,
      bloom: proficiencyToBloom(s.required_level),
      criticality: scoreToCriticality(s.required_level),
      score: s.required_level,
    }))
    .sort((a, b) => b.score - a.score);
}

export function getAllCompanySummaries(): Array<CompanySummary & { company_id: number }> {
  return SEED_COMPANIES.map((c) =>
    normalizeCompanySummary({ ...c.short_json, company_id: c.company_id }),
  );
}

export function getCompanyById(id: number) {
  const row = SEED_COMPANIES.find((c) => c.company_id === id);
  if (!row) return null;
  return {
    profile: normalizeCompanyProfile(
      { ...row.full_json },
      { ...row.short_json, company_id: row.company_id },
    ),
    skills: normalizeDashboardSkills(row.skill_levels),
  };
}
