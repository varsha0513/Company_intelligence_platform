import { useState, useRef, useCallback } from "react";
import { User } from "lucide-react";
import { useProfile } from "@/context/ProfileContext";
import { ProfileDropdown } from "./ProfileDropdown";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function ProfileAvatar() {
  const { profile, hasProfile } = useProfile();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const initials = profile
    ? profile.fullName
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : null;

  const score = profile?.overallScore;

  const handleToggle = useCallback(() => setOpen((p) => !p), []);

  const handleClose = useCallback(() => setOpen(false), []);

  const hasProfile_ = hasProfile && profile;

  return (
    <div ref={ref} className="relative">
      {!hasProfile_ ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={handleToggle}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors"
            >
              <User className="h-5 w-5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Create AI Profile</TooltipContent>
        </Tooltip>
      ) : (
        <button
          onClick={handleToggle}
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary font-semibold text-sm hover:bg-primary/20 transition-colors"
        >
          {initials}
          {score != null && (
            <span className="absolute -bottom-1 -right-1 flex h-4 min-w-[1.25rem] items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground leading-none">
              {score}
            </span>
          )}
        </button>
      )}

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={handleClose} />
          <div className="absolute right-0 top-12 z-50 w-72">
            <ProfileDropdown onAction={handleClose} />
          </div>
        </>
      )}
    </div>
  );
}
