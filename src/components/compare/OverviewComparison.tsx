import { motion } from "framer-motion";
import { Building2, MapPin, Users, Calendar, Globe } from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import type { OverviewComparison as OverviewType } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  logoA: string;
  logoB: string;
  overview: OverviewType;
}

const iconMap: Record<string, React.ElementType> = {
  Industry: Building2,
  "Company Type": Building2,
  Headquarters: MapPin,
  "Employee Size": Users,
  "Founded Year": Calendar,
  "Operating Countries": Globe,
};

export function OverviewComparison({ nameA, nameB, logoA, logoB, overview }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        Company Overview
      </p>

      {/* Header logos */}
      <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center mb-5">
        <div className="text-center">
          <CompanyLogo name={nameA} fallbackUrl={logoA} size={48} />
          <p className="text-sm font-semibold text-foreground mt-2">{nameA}</p>
        </div>
        <div className="flex items-center justify-center">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">VS</span>
        </div>
        <div className="text-center">
          <CompanyLogo name={nameB} fallbackUrl={logoB} size={48} />
          <p className="text-sm font-semibold text-foreground mt-2">{nameB}</p>
        </div>
      </div>

      {/* Comparison rows */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 pr-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground w-[120px]">Attribute</th>
              <th className="py-2 px-4 text-[10px] font-semibold uppercase tracking-wider text-primary">{nameA}</th>
              <th className="py-2 pl-4 text-[10px] font-semibold uppercase tracking-wider text-blue-400">{nameB}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {overview.rows.map((row, i) => {
              const Icon = iconMap[row.label] ?? Building2;
              return (
                <motion.tr
                  key={row.label}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.15 }}
                  className={row.diff ? "bg-accent/20" : ""}
                >
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-1.5">
                      <Icon className="h-3 w-3 text-muted-foreground shrink-0" />
                      <span className="text-[11px] text-muted-foreground">{row.label}</span>
                    </div>
                  </td>
                  <td className={`py-2.5 px-4 text-[11px] ${row.diff ? "text-foreground font-medium" : "text-foreground"}`}>
                    {row.valueA}
                  </td>
                  <td className={`py-2.5 pl-4 text-[11px] ${row.diff ? "text-foreground font-medium" : "text-foreground"}`}>
                    {row.valueB}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
