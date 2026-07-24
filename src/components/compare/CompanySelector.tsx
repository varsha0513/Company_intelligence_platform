import { useCallback } from "react";
import { ChevronDown, Building2 } from "lucide-react";
import type { CompanySummary } from "@/lib/companyData";

interface Props {
  companies: (CompanySummary & { company_id: number })[];
  selectedId: number | null;
  onChange: (id: number | null) => void;
  placeholder: string;
  side: "A" | "B";
}

export function CompanySelector({ companies, selectedId, onChange, placeholder, side }: Props) {
  const handleChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    onChange(val ? parseInt(val, 10) : null);
  }, [onChange]);

  const selected = companies.find((c) => c.company_id === selectedId);

  return (
    <div className="relative">
      <div className={`rounded-xl border ${side === "A" ? "border-primary/30 bg-primary/5" : "border-blue-400/30 bg-blue-400/5"} p-4`}>
        <div className="flex items-center gap-2 mb-2">
          <Building2 className={`h-4 w-4 ${side === "A" ? "text-primary" : "text-blue-400"}`} />
          <span className={`text-[10px] font-semibold uppercase tracking-wider ${side === "A" ? "text-primary" : "text-blue-400"}`}>
            Company {side}
          </span>
        </div>
        <div className="relative">
          <select
            value={selectedId ?? ""}
            onChange={handleChange}
            className="w-full appearance-none rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
          >
            <option value="" disabled>{placeholder}</option>
            {companies
              .filter((c) => c.company_id !== (side === "A" ? null : undefined))
              .map((c) => (
                <option key={c.company_id} value={c.company_id}>
                  {c.name}
                </option>
              ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        {selected && (
          <div className="flex items-center gap-2 mt-2">
            <span className="text-[10px] text-muted-foreground">{selected.company_type}</span>
            <span className="text-[10px] text-muted-foreground">·</span>
            <span className="text-[10px] text-muted-foreground">{selected.headquarters_address}</span>
          </div>
        )}
      </div>
    </div>
  );
}
