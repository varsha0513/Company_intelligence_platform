import { useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import type { CompanyRole } from "@/data/companyRoles";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  role: CompanyRole;
  index: number;
}

export function RoleCard({ role, index }: Props) {
  const navigate = useNavigate();

  const handleInterviewJourney = useCallback(() => {
    localStorage.setItem(
      "selected-role",
      JSON.stringify({
        roleId: role.id,
        roleName: role.roleName,
        companyId: role.companyId,
      }),
    );
    navigate({ to: "/company/interview" });
  }, [role, navigate]);

  const matchColor =
    role.matchScore >= 90
      ? "text-emerald-400"
      : role.matchScore >= 70
        ? "text-blue-400"
        : role.matchScore >= 50
          ? "text-orange-400"
          : "text-gray-400";

  const matchBarColor =
    role.matchScore >= 90
      ? "bg-emerald-400"
      : role.matchScore >= 70
        ? "bg-blue-400"
        : role.matchScore >= 50
          ? "bg-orange-400"
          : "bg-gray-400";

  const demandColor: Record<string, string> = {
    "Very High": "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    High: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    Medium: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    Low: "bg-gray-500/15 text-gray-400 border-gray-500/30",
  };

  const growthSteps = role.careerGrowth.split(" → ");

  const tilt = useTilt(3, 1.01);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.35 }}
      className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/30 relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-bold text-foreground truncate">{role.roleName}</h3>
            <span className="shrink-0 rounded-md border border-border bg-secondary/40 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
              {role.category}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{role.description}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className={`text-2xl font-bold tabular-nums ${matchColor}`}>{role.matchScore}%</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">{role.averageExperience}</p>
        </div>
      </div>

      <div className="h-2 w-full rounded-full bg-secondary overflow-hidden mb-4">
        <motion.div
          className={`h-full rounded-full ${matchBarColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${role.matchScore}%` }}
          transition={{ duration: 0.7, ease: "easeOut", delay: index * 0.08 + 0.2 }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              className={`h-3.5 w-3.5 ${
                s <= role.difficulty
                  ? "text-primary fill-primary"
                  : "text-muted-foreground/30"
              }`}
            />
          ))}
          <span className="ml-1.5 text-[10px] text-muted-foreground">Difficulty</span>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
            demandColor[role.futureDemand] ?? "bg-secondary/40 text-muted-foreground"
          }`}
        >
          {role.futureDemand} Demand
        </span>
        <span className="text-[10px] text-muted-foreground tabular-nums">
          {role.salaryBand}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {role.requiredSkills.map((skill) => (
          <span
            key={skill}
            className="rounded-full border border-primary/20 bg-primary/5 px-2.5 py-0.5 text-[10px] font-medium text-primary"
          >
            {skill}
          </span>
        ))}
        {role.recommendedSkills.map((skill) => (
          <span
            key={skill}
            className="rounded-full border border-border bg-secondary/40 px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="mb-4">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
          Career Growth
        </p>
        <div className="flex flex-wrap items-center gap-1">
          {growthSteps.map((step, si) => (
            <span key={si} className="flex items-center gap-1">
              <span className="text-[11px] text-foreground font-medium">{step}</span>
              {si < growthSteps.length - 1 && (
                <ArrowRight className="h-2.5 w-2.5 text-muted-foreground/50 shrink-0" />
              )}
            </span>
          ))}
        </div>
      </div>

      <button
        onClick={handleInterviewJourney}
        className="btn-glow w-full inline-flex items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
      >
        View Interview Journey
        <ArrowRight className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
