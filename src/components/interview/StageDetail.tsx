import { motion } from "framer-motion";
import { Star, Clock, Users, Lightbulb, AlertTriangle, BookOpen, HelpCircle } from "lucide-react";
import type { InterviewStage } from "@/data/interviewJourney";

interface Props {
  stage: InterviewStage;
}

export function StageDetail({ stage }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="space-y-4 px-1"
    >
      {/* Purpose */}
      <div className="rounded-lg bg-secondary/20 p-3">
        <div className="flex items-center gap-1.5 mb-1.5">
          <Lightbulb className="h-3 w-3 text-primary" />
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Purpose</p>
        </div>
        <p className="text-xs text-foreground leading-relaxed">{stage.purpose}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div className="rounded-lg bg-secondary/20 p-2.5 text-center" whileHover={{ y: -2, scale: 1.03 }}>
          <div className="flex items-center justify-center gap-0.5 mb-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`h-3 w-3 ${s <= stage.difficulty ? "text-primary fill-primary" : "text-muted-foreground/30"}`}
              />
            ))}
          </div>
          <p className="text-[9px] text-muted-foreground">Difficulty</p>
        </motion.div>
        <motion.div className="rounded-lg bg-secondary/20 p-2.5 text-center" whileHover={{ y: -2, scale: 1.03 }}>
          <Clock className="h-3.5 w-3.5 text-muted-foreground mx-auto mb-0.5" />
          <p className="text-[10px] font-semibold text-foreground tabular-nums">{stage.estimatedDuration}</p>
          <p className="text-[9px] text-muted-foreground">Duration</p>
        </motion.div>
        <motion.div className="rounded-lg bg-secondary/20 p-2.5 text-center" whileHover={{ y: -2, scale: 1.03 }}>
          <Users className="h-3.5 w-3.5 text-muted-foreground mx-auto mb-0.5" />
          <p className="text-[10px] font-semibold text-foreground tabular-nums">{stage.eliminationRate}%</p>
          <p className="text-[9px] text-muted-foreground">Elimination</p>
        </motion.div>
      </div>

      {/* Elimination bar */}
      <div>
        <div className="flex items-center justify-between text-[10px] mb-1">
          <span className="text-muted-foreground">Elimination Rate</span>
          <span className="font-bold text-foreground tabular-nums">{stage.eliminationRate}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-red-500"
            initial={{ width: 0 }}
            animate={{ width: `${stage.eliminationRate}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Topics */}
      {stage.topics.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            Topics Covered
          </p>
          <div className="flex flex-wrap gap-1.5">
            {stage.topics.map((topic) => (
              <span
                key={topic}
                className="rounded-full border border-primary/20 bg-primary/5 px-2.5 py-0.5 text-[10px] font-medium text-primary"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Questions */}
      {stage.questions.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <HelpCircle className="h-3 w-3 text-muted-foreground" />
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Frequently Asked Questions
            </p>
          </div>
          <div className="space-y-1">
            {stage.questions.map((q, qi) => (
              <div
                key={qi}
                className="rounded-md bg-secondary/15 px-3 py-1.5 text-xs text-foreground border-l-2 border-primary/40"
              >
                {q}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expectations */}
      {stage.expectations.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <BookOpen className="h-3 w-3 text-emerald-400" />
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Interviewer's Expectations
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {stage.expectations.map((exp) => (
              <span
                key={exp}
                className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-[10px] font-medium text-emerald-400"
              >
                {exp}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Mistakes */}
      {stage.mistakes.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <AlertTriangle className="h-3 w-3 text-red-400" />
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Common Rejection Reasons
            </p>
          </div>
          <div className="space-y-1">
            {stage.mistakes.map((m, mi) => (
              <div
                key={mi}
                className="flex items-center gap-2 rounded-md bg-red-500/10 px-3 py-1.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-red-400 shrink-0" />
                <span className="text-[11px] text-red-300">{m}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preparation */}
      {stage.preparation.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            How to Prepare
          </p>
          <div className="space-y-1">
            {stage.preparation.map((p, pi) => (
              <div key={pi} className="flex items-center gap-2 text-xs text-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                {p}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resources */}
      {stage.resources.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            Recommended Resources
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {stage.resources.map((res, ri) => (
              <motion.div
                key={ri}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: ri * 0.06, duration: 0.2 }}
                whileHover={{ y: -2, boxShadow: "0 4px 12px rgba(0,0,0,0.2)" }}
                className="rounded-lg border border-border bg-secondary/15 p-2.5"
              >
                <p className="text-xs font-semibold text-foreground">{res.title}</p>
                <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                  <span>{res.platform}</span>
                  <span>·</span>
                  <span>{res.estimatedTime}</span>
                  <span>·</span>
                  <span>{res.difficulty}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
