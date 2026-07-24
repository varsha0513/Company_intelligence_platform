import { motion } from "framer-motion";
import { Globe, Award } from "lucide-react";
import type { WorkFlexibilityComparison as FlexType } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  flexibility: FlexType;
}

export function WorkFlexibilityComparison({ nameA, nameB, flexibility }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Globe className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Work Flexibility
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 pr-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Attribute</th>
              <th className="py-2 px-4 text-[10px] font-semibold uppercase tracking-wider text-primary">{nameA}</th>
              <th className="py-2 pl-4 text-[10px] font-semibold uppercase tracking-wider text-blue-400">{nameB}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {flexibility.rows.map((row, i) => (
              <motion.tr
                key={row.label}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, duration: 0.15 }}
              >
                <td className="py-2.5 pr-4">
                  <span className="text-[11px] text-muted-foreground">{row.label}</span>
                </td>
                <td className="py-2.5 px-4">
                  <span className={`text-[11px] ${row.winner === "A" ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                    {row.valueA}
                  </span>
                  {row.winner === "A" && <Award className="h-3 w-3 text-emerald-400 inline ml-1" />}
                </td>
                <td className="py-2.5 pl-4">
                  <span className={`text-[11px] ${row.winner === "B" ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                    {row.valueB}
                  </span>
                  {row.winner === "B" && <Award className="h-3 w-3 text-emerald-400 inline ml-1" />}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
