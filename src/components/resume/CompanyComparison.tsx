import { motion } from "framer-motion";
import { ArrowLeftRight, CheckCircle2, XCircle } from "lucide-react";
import type { CompanyComparison as CompanyComparisonType } from "@/lib/resumeAnalysis";

interface Props {
  comparison: CompanyComparisonType;
}

export function CompanyComparison({ comparison }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <ArrowLeftRight className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Resume vs Company Requirements
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 pr-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Company Requirement
              </th>
              <th className="py-2 pl-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Resume Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {comparison.rows.map((row, i) => (
              <motion.tr
                key={row.requirement}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03, duration: 0.15 }}
                className={`${row.highlight ? "bg-red-400/5" : ""}`}
              >
                <td className="py-2.5 pr-4">
                  <span className="text-[11px] text-foreground">{row.requirement}</span>
                </td>
                <td className="py-2.5 pl-4">
                  <div className="flex items-center gap-1.5">
                    {row.highlight ? (
                      <XCircle className="h-3 w-3 text-red-400 shrink-0" />
                    ) : (
                      <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                    )}
                    <span className={`text-[11px] font-medium ${
                      row.highlight ? "text-red-400" : "text-emerald-400"
                    }`}>
                      {row.resumeStatus}
                    </span>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
