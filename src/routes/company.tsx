import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useCompany } from "@/context/CompanyContext";

export const Route = createFileRoute("/company")({
  component: CompanyLayout,
});

function CompanyLayout() {
  const { selected } = useCompany();
  const navigate = useNavigate();
  const { location } = useRouterState();

  useEffect(() => {
    // Hydrate complete; if still no selection after a tick, send home.
    const t = setTimeout(() => {
      if (typeof window === "undefined") return;
      const raw = window.localStorage.getItem("selected-company");
      if (!raw) navigate({ to: "/" });
    }, 50);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 flex items-center gap-2 border-b border-border bg-card px-3">
            <SidebarTrigger />
            <nav className="text-xs text-muted-foreground truncate">
              <span>Companies</span>
              {selected && (
                <>
                  <span className="mx-1.5">/</span>
                  <span className="text-foreground font-medium">{selected.companyName}</span>
                </>
              )}
            </nav>
          </header>
          <main className="flex-1 overflow-x-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
