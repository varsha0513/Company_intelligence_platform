import { motion } from "framer-motion";
import { useTilt } from "@/hooks/useTilt";

interface CriticalSkill {
  name: string;
  importance: string;
  difficulty: string;
  criticality: string;
}

interface Props {
  skills: CriticalSkill[];
  loading: boolean;
}

const criticalityStyles: Record<string, string> = {
  Critical: "bg-red-500/15 text-red-400 border-red-500/25",
  Important: "bg-amber-500/15 text-amber-400 border-amber-500/25",
  Baseline: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
};

export function SkillMapping({ skills, loading }: Props) {
  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card p-4">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
          Company Skill Mapping
        </p>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 rounded-lg bg-secondary/40 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const tilt = useTilt(2, 1.005);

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
        Company Skill Mapping
      </p>
      <div className="space-y-2">
        {skills.length === 0 ? (
          <p className="text-xs text-muted-foreground">No skill data available.</p>
        ) : (
          skills.map((skill, i) => (
            <motion.div
              key={skill.name}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, duration: 0.2 }}
              className="flex items-center justify-between rounded-lg bg-secondary/20 px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-foreground">{skill.name}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] text-muted-foreground">{skill.importance}</span>
                <span className="text-[9px] text-muted-foreground">·</span>
                <span className="text-[9px] text-muted-foreground">{skill.difficulty}</span>
                <span
                  className={`rounded border px-1.5 py-0.5 text-[9px] font-semibold ${
                    criticalityStyles[skill.criticality] ?? "bg-secondary/40 text-muted-foreground"
                  }`}
                >
                  {skill.criticality}
                </span>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}
