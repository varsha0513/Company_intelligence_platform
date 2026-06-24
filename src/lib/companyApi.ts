import { useQuery } from "@tanstack/react-query";
import { supabase } from "./supabaseClient";
import {
  normalizeCompanySummary,
  normalizeCompanyProfile,
  normalizeDashboardSkills,
  type CompanySummary,
  type CompanyProfile,
  type DashboardSkill,
} from "./companyData";

export function useCompanies() {
  return useQuery({
    queryKey: ["companies"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("company_json")
        .select("company_id, short_json");

      if (error) throw error;

      return (data ?? []).map((row) =>
        normalizeCompanySummary({
          ...(row.short_json as Record<string, unknown>),
          company_id: row.company_id,
        }),
      ) as (CompanySummary & { company_id: number })[];
    },
  });
}

export function useCompanyProfile(id: number | null) {
  return useQuery({
    queryKey: ["company", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("company_json")
        .select("company_id, short_json, full_json")
        .eq("company_id", id!)
        .single();

      if (error) throw error;

      return {
        profile: normalizeCompanyProfile(
          data.full_json as Record<string, unknown>,
          { ...(data.short_json as Record<string, unknown>), company_id: data.company_id },
        ) as CompanyProfile,
      };
    },
    enabled: id != null,
  });
}

export function useCompanySkills(id: number | null) {
  return useQuery({
    queryKey: ["company-skills", id],
    queryFn: async () => {
      const [companyRes, skillsRes, namesRes, profRes, topicsRes] = await Promise.all([
        supabase
          .from("company_json")
          .select("company_id, short_json")
          .eq("company_id", id!)
          .single(),
        supabase
          .from("company_skill_levels")
          .select("skill_set_id, required_level, required_proficiency_level_id")
          .eq("company_id", id!),
        supabase.from("skill_set_master").select("skill_set_id, skill_set_name"),
        supabase.from("proficiency_levels").select("proficiency_level_id, proficiency_name"),
        supabase
          .from("skill_set_topics")
          .select("*")
          .order("skill_set_id", { ascending: true })
          .order("level_number", { ascending: true }),
      ]);

      if (companyRes.error) throw companyRes.error;
      if (skillsRes.error) throw skillsRes.error;
      if (namesRes.error) throw namesRes.error;
      if (profRes.error) throw profRes.error;
      if (topicsRes.error) throw topicsRes.error;

      const nameMap = new Map(
        (namesRes.data ?? []).map((s) => [s.skill_set_id, s.skill_set_name]),
      );
      const profMap = new Map(
        (profRes.data ?? []).map((p) => [p.proficiency_level_id, p.proficiency_name]),
      );

      const rawSkills = (skillsRes.data ?? []).map((s) => ({
        skill_set_id: s.skill_set_id,
        skill_set_name: nameMap.get(s.skill_set_id) ?? `Skill ${s.skill_set_id}`,
        required_level: s.required_level,
        required_proficiency: profMap.get(s.required_proficiency_level_id) ?? "Unknown",
      }));

      const skills = normalizeDashboardSkills(rawSkills);

      const topics: Record<number, string[]> = {};
      for (const t of topicsRes.data ?? []) {
        if (!topics[t.skill_set_id]) topics[t.skill_set_id] = [];
        topics[t.skill_set_id][t.level_number - 1] = t.topics;
      }

      return {
        profile: normalizeCompanySummary({
          ...(companyRes.data.short_json as Record<string, unknown>),
          company_id: companyRes.data.company_id,
        }) as CompanySummary & { company_id: number },
        skills,
        topics,
      };
    },
    enabled: id != null,
  });
}
