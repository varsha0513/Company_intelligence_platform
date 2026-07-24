import type { CompanySummary } from "@/lib/companyData";
import type { SortField, SortDir } from "./SmartSortBar";

const TIER_ORDER: Record<string, number> = {
  "Super Dream": 5,
  "Dream": 4,
  "Standard": 3,
  "Regular": 2,
};

function tierValue(c: CompanySummary): number {
  return TIER_ORDER[c.company_type] ?? 1;
}

function parseEmployeeCount(s: string): number {
  const m = s.match(/[\d,.]+/);
  if (!m) return 0;
  return parseFloat(m[0].replace(/,/g, ""));
}

function countCountries(s: string): number {
  return s.split(";").filter(Boolean).length;
}

function parseGrowthRate(s: string): number {
  const m = s.match(/[\d.]+/);
  return m ? parseFloat(m[0]) : 0;
}

// --- Sort value extractors ---

function salarySortVal(c: CompanySummary): number {
  return tierValue(c) * 20 + parseGrowthRate(c.yoy_growth_rate);
}

function learningSortVal(c: CompanySummary): number {
  return parseEmployeeCount(c.employee_size) * 0.01 + countCountries(c.operating_countries) * 5;
}

function resumeMatchSortVal(c: CompanySummary, studentSkills: string[]): number {
  if (studentSkills.length === 0) return 0;
  const text = [c.name, c.short_name, c.category, c.company_type, c.headquarters_address]
    .join(" ")
    .toLowerCase();
  const matched = studentSkills.filter((sk) => text.includes(sk.toLowerCase()));
  return (matched.length / studentSkills.length) * 100;
}

export function computeResumeMatchScores(companies: CompanySummary[], studentSkills: string[]): Map<number, number> {
  const map = new Map<number, number>();
  for (const c of companies) {
    map.set(c.company_id, resumeMatchSortVal(c, studentSkills));
  }
  return map;
}

function interviewDifficultySortVal(c: CompanySummary): number {
  return tierValue(c) * 10 + parseEmployeeCount(c.employee_size) * 0.005;
}

function popularitySortVal(c: CompanySummary): number {
  const emp = parseEmployeeCount(c.employee_size) * 0.001;
  const countries = countCountries(c.operating_countries) * 3;
  const growth = parseGrowthRate(c.yoy_growth_rate) * 2;
  return emp + countries + growth;
}

function recentlyAddedSortVal(c: CompanySummary): number {
  return c.company_id;
}

// --- Main sort function ---

export function sortCompanies(
  companies: CompanySummary[],
  sortField: SortField | null,
  sortDir: SortDir,
  resumeMatchScores: Map<number, number> | null,
): CompanySummary[] {
  if (!sortField) return companies;

  const sorted = [...companies];
  const dir = sortDir === "desc" ? -1 : 1;

  sorted.sort((a, b) => {
    let va: number;
    let vb: number;

    switch (sortField) {
      case "salary":
        va = salarySortVal(a);
        vb = salarySortVal(b);
        break;
      case "learning":
        va = learningSortVal(a);
        vb = learningSortVal(b);
        break;
      case "resumeMatch":
        va = resumeMatchScores?.get(a.company_id) ?? 0;
        vb = resumeMatchScores?.get(b.company_id) ?? 0;
        break;
      case "interviewDifficulty":
        va = interviewDifficultySortVal(a);
        vb = interviewDifficultySortVal(b);
        break;
      case "popularity":
        va = popularitySortVal(a);
        vb = popularitySortVal(b);
        break;
      case "recentlyAdded":
        va = recentlyAddedSortVal(a);
        vb = recentlyAddedSortVal(b);
        break;
      default:
        return 0;
    }

    return va < vb ? -dir : va > vb ? dir : 0;
  });

  return sorted;
}
