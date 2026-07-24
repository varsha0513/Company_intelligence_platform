import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import type { BestForResult } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  bestFor: BestForResult;
}

export function BestFor({ nameA, nameB, bestFor }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        Best For Recommendations
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-xs font-semibold text-primary mb-3">
            Choose {nameA} if you:
          </p>
          <ul className="space-y-2">
            {bestFor.chooseA.map((item, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08, duration: 0.2 }}
                className="flex items-start gap-2"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <span className="text-[11px] text-foreground">{item}</span>
              </motion.li>
            ))}
            {bestFor.chooseA.length === 0 && (
              <li className="text-[10px] text-muted-foreground">No specific recommendations</li>
            )}
          </ul>
        </div>
        <div className="rounded-xl border border-blue-400/20 bg-blue-400/5 p-4">
          <p className="text-xs font-semibold text-blue-400 mb-3">
            Choose {nameB} if you:
          </p>
          <ul className="space-y-2">
            {bestFor.chooseB.map((item, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08, duration: 0.2 }}
                className="flex items-start gap-2"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-400 shrink-0 mt-0.5" />
                <span className="text-[11px] text-foreground">{item}</span>
              </motion.li>
            ))}
            {bestFor.chooseB.length === 0 && (
              <li className="text-[10px] text-muted-foreground">No specific recommendations</li>
            )}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
