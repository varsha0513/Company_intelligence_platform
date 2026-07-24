import { useQuery } from "@tanstack/react-query";
import { supabase } from "./supabaseClient";
import { asRecord } from "./companyData";

export function useAllCompanyProfiles() {
  return useQuery({
    queryKey: ["all-company-profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("company_json")
        .select("company_id, short_json, full_json");

      if (error) throw error;

      return (data ?? []).map((row) => {
        const short = asRecord(row.short_json);
        const full = asRecord(row.full_json);
        return {
          companyId: row.company_id,
          name: String(short.name ?? ""),
          shortName: String(short.short_name ?? short.name ?? ""),
          logoUrl: String(short.logo_url ?? ""),
          profile: { ...short, ...full },
        };
      });
    },
  });
}
