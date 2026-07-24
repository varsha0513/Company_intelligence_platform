import { memo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import { CompanyLogo } from "@/components/CompanyLogo";
import { TopReason } from "./TopReason";
import { getTopReasons, type CompanyScores } from "@/lib/decisionMatrix";
import { ComparisonDrawer } from "./ComparisonDrawer";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  ranked: CompanyScores[];
  weights: Record<string, number>;
}

function RankingRow({
  company,
  weights,
  index,
  onCompare,
}: {
  company: CompanyScores;
  weights: Record<string, number>;
  index: number;
  onCompare: (id: number) => void;
}) {
  const reasons = getTopReasons(company.scores, weights, 3);
  const pct = Math.round((company.weightedScore / 10) * 100);
  const tilt = useTilt(3, 1.01, false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.25 }}
      className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-secondary/40"
      style={tilt.style}
      {...tilt.handlers}
    >
      <span className="w-5 text-center text-xs font-bold text-muted-foreground tabular-nums">
        {index + 1}
      </span>
      <CompanyLogo name={company.name} fallbackUrl={company.logoUrl} size={28} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground truncate">{company.name}</span>
          <span className="text-xs font-bold text-foreground tabular-nums">
            {pct}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden mt-1">
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.6, ease: "easeOut", delay: index * 0.04 }}
          />
        </div>
        <TopReason reasons={reasons} />
      </div>
      <button
        onClick={() => onCompare(company.companyId)}
        className="shrink-0 rounded-md px-2 py-1 text-[10px] font-medium text-muted-foreground border border-border hover:bg-secondary hover:text-foreground transition-colors"
      >
        Compare
      </button>
    </motion.div>
  );
}

export const RankingTable = memo(function RankingTableInner({ ranked, weights }: Props) {
  const [compareId, setCompareId] = useState<number | null>(null);

  const chartData = ranked.slice(0, 10).map((c) => ({
    name: c.shortName || c.name,
    match: Math.round((c.weightedScore / 10) * 100),
  })).reverse();

  const topRec = ranked[0];
  const compareTarget = compareId != null
    ? ranked.find((c) => c.companyId === compareId) ?? null
    : null;

  return (
    <div className="space-y-4">
      {ranked.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            Match Overview — Top 10
          </p>
          <div className="h-40">
            <ResponsiveContainer>
              <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 9, fill: "var(--color-foreground)" }} />
                <Bar dataKey="match" radius={[0, 3, 3, 0]}>
                  <LabelList
                    dataKey="match"
                    position="right"
                    style={{ fontSize: 10, fill: "var(--color-foreground)" }}
                    formatter={(v: number) => `${v}%`}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border bg-card divide-y divide-border">
        {ranked.map((c, i) => (
          <RankingRow
            key={c.companyId}
            company={c}
            weights={weights}
            index={i}
            onCompare={setCompareId}
          />
        ))}
        {ranked.length === 0 && (
          <div className="p-6 text-center text-xs text-muted-foreground">
            No companies loaded. Select a company first.
          </div>
        )}
      </div>

      {compareTarget && topRec && (
        <ComparisonDrawer
          companyA={topRec}
          companyB={compareTarget}
          open={compareId != null}
          onClose={() => setCompareId(null)}
        />
      )}
    </div>
  );
});
