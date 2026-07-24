import { motion } from "framer-motion";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import type { ProsConsResult } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  proscons: ProsConsResult;
}

export function ProsCons({ nameA, nameB, proscons }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        Pros & Cons
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company A */}
        <div>
          <p className="text-xs font-semibold text-primary mb-3">{nameA}</p>
          <div className="space-y-3">
            <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <ThumbsUp className="h-3.5 w-3.5 text-emerald-400" />
                <p className="text-[10px] font-semibold text-emerald-400">Pros</p>
              </div>
              <ul className="space-y-1">
                {proscons.prosA.map((p, i) => (
                  <li key={i} className="text-[10px] text-foreground flex items-start gap-1.5">
                    <span className="text-emerald-400 mt-0.5">✓</span> {p}
                  </li>
                ))}
                {proscons.prosA.length === 0 && (
                  <li className="text-[10px] text-muted-foreground">No specific pros identified</li>
                )}
              </ul>
            </div>
            <div className="rounded-lg border border-red-400/20 bg-red-400/5 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <ThumbsDown className="h-3.5 w-3.5 text-red-400" />
                <p className="text-[10px] font-semibold text-red-400">Cons</p>
              </div>
              <ul className="space-y-1">
                {proscons.consA.map((c, i) => (
                  <li key={i} className="text-[10px] text-foreground flex items-start gap-1.5">
                    <span className="text-red-400 mt-0.5">•</span> {c}
                  </li>
                ))}
                {proscons.consA.length === 0 && (
                  <li className="text-[10px] text-muted-foreground">No specific cons identified</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Company B */}
        <div>
          <p className="text-xs font-semibold text-blue-400 mb-3">{nameB}</p>
          <div className="space-y-3">
            <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <ThumbsUp className="h-3.5 w-3.5 text-emerald-400" />
                <p className="text-[10px] font-semibold text-emerald-400">Pros</p>
              </div>
              <ul className="space-y-1">
                {proscons.prosB.map((p, i) => (
                  <li key={i} className="text-[10px] text-foreground flex items-start gap-1.5">
                    <span className="text-emerald-400 mt-0.5">✓</span> {p}
                  </li>
                ))}
                {proscons.prosB.length === 0 && (
                  <li className="text-[10px] text-muted-foreground">No specific pros identified</li>
                )}
              </ul>
            </div>
            <div className="rounded-lg border border-red-400/20 bg-red-400/5 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <ThumbsDown className="h-3.5 w-3.5 text-red-400" />
                <p className="text-[10px] font-semibold text-red-400">Cons</p>
              </div>
              <ul className="space-y-1">
                {proscons.consB.map((c, i) => (
                  <li key={i} className="text-[10px] text-foreground flex items-start gap-1.5">
                    <span className="text-red-400 mt-0.5">•</span> {c}
                  </li>
                ))}
                {proscons.consB.length === 0 && (
                  <li className="text-[10px] text-muted-foreground">No specific cons identified</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
