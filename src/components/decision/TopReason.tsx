import { motion } from "framer-motion";

interface Props {
  reasons: string[];
}

export function TopReason({ reasons }: Props) {
  if (reasons.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mt-1.5">
      {reasons.map((r, i) => (
        <motion.span
          key={r}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.08, duration: 0.2 }}
          className="inline-flex items-center rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-accent-foreground"
        >
          {r}
        </motion.span>
      ))}
    </div>
  );
}
