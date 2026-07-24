import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AlertTriangle, Briefcase, GraduationCap, LayoutGrid, ListChecks, Crosshair, Waypoints, FileText } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const items = [
  { title: "Company Intelligence", url: "/company/intelligence", icon: Briefcase },
  { title: "Skill Intelligence", url: "/company/skills", icon: GraduationCap },
  { title: "Recommended Roles", url: "/company/roles", icon: Crosshair },
  { title: "Interview Journey", url: "/company/interview", icon: Waypoints },
  { title: "Resume Analysis", url: "/company/resume", icon: FileText },
  { title: "Decision Matrix", url: "/company/decision-matrix", icon: ListChecks },
  { title: "Failure Analysis", url: "/company/failure-analysis", icon: AlertTriangle },
];

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (p: string) => pathname === p;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#F5A623] text-[#1A2332] font-heading text-sm font-bold">
            K
          </div>
          <span className="font-heading text-sm font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
            KITS Hub
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50">Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item, i) => (
                <motion.div
                  key={item.url}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3, ease: "easeOut" }}
                >
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={isActive(item.url)}>
                      <Link to={item.url} className="flex items-center gap-2 group/sidebar-link">
                        <item.icon className="h-4 w-4 transition-transform duration-200 group-hover/sidebar-link:scale-110 group-hover/sidebar-link:text-primary" />
                        <span className="transition-colors duration-200">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </motion.div>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link to="/" className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4" />
                <span>All Companies</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
