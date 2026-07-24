import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { useAIMentor } from "@/context/AIMentorContext";
import { AiMentorPanel } from "./AiMentorPanel";

export function AiMentorButton() {
  const { isOpen, toggle } = useAIMentor();

  return (
    <>
      <AiMentorPanel />

      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={toggle}
            className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl hover:opacity-90 transition-opacity"
          >
            <Sparkles className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {isOpen && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 0.8 }}
          onClick={toggle}
          className="fixed bottom-4 right-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-muted-foreground/30 text-muted-foreground hover:bg-muted-foreground/50 transition-colors backdrop-blur-sm"
        >
          <X className="h-4 w-4" />
        </motion.button>
      )}
    </>
  );
}
