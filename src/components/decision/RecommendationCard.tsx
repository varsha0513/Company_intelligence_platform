import { motion } from "framer-motion";
import { CompanyLogo } from "@/components/CompanyLogo";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  name: string;
  logoUrl: string;
  matchPercent: number;
  reason: string;
}

export function RecommendationCard({ name, logoUrl, matchPercent, reason }: Props) {
  const tilt = useTilt(4, 1.01);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="rounded-xl border border-border bg-card p-5 text-center relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/3 via-transparent to-transparent pointer-events-none" />
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3 relative z-10">
        Top Recommendation
      </p>
      <div className="flex flex-col items-center gap-3 relative z-10">
        <CompanyLogo name={name} fallbackUrl={logoUrl} size={56} />
        <h2 className="font-heading text-lg font-semibold text-foreground">{name}</h2>
        <div className="flex items-center gap-2">
          <div className="h-2 w-28 rounded-full bg-secondary overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${matchPercent}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <span className="text-sm font-bold text-foreground tabular-nums">
            {Math.round(matchPercent)}%
          </span>
        </div>
        <p className="text-xs text-muted-foreground max-w-xs">{reason}</p>
      </div>
    </motion.div>
  );
}
