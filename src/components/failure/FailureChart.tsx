import { memo } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LabelList, Cell,
} from "recharts";
import type { FailureCategory } from "@/lib/failureAnalysis";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  categories: FailureCategory[];
}

export const FailureChart = memo(function FailureChartInner({ categories }: Props) {
  const data = categories.slice(0, 10).map((c) => ({
    name: c.title,
    score: c.score,
    color: c.color,
  })).reverse();
  const tilt = useTilt(3, 1.01);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-4 relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
        Risk Profile — Top 10
      </p>
      <div className="h-64">
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
            <XAxis type="number" domain={[0, 100]} hide />
            <YAxis
              dataKey="name"
              type="category"
              width={110}
              tick={{ fontSize: 9, fill: "var(--color-foreground)" }}
            />
            <Bar dataKey="score" radius={[0, 3, 3, 0]}>
              <LabelList
                dataKey="score"
                position="right"
                style={{ fontSize: 10, fill: "var(--color-foreground)" }}
                formatter={(v: number) => `${v}%`}
              />
              {data.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} fillOpacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
});
