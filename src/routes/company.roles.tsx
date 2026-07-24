import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { RefreshCw } from "lucide-react";
import { useCompany } from "@/context/CompanyContext";
import { useCompanyProfile } from "@/lib/companyApi";
import { getRolesForCompany } from "@/data/companyRoles";
import { RoleCard } from "@/components/roles/RoleCard";
import { CompanyLogo } from "@/components/CompanyLogo";

export const Route = createFileRoute("/company/roles")({
  component: RolesPage,
});

function RolesPage() {
  const { selected } = useCompany();
  const { data, isLoading, isError, error, refetch } = useCompanyProfile(selected?.companyId ?? null);

  const profile = data?.profile as unknown as Record<string, unknown> | undefined;

  const roles = useMemo(
    () => (selected ? getRolesForCompany(selected.companyId) : []),
    [selected],
  );

  const companyName = selected?.companyName ?? profile?.name ?? "this company";
  const logoUrl = selected?.logoUrl ?? (profile as Record<string, string> | undefined)?.logo_url ?? "";

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-12 w-12 rounded-lg bg-secondary/40 animate-pulse" />
          <div className="space-y-2">
            <div className="h-6 w-48 rounded bg-secondary/40 animate-pulse" />
            <div className="h-3 w-72 rounded bg-secondary/40 animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-72 rounded-xl bg-secondary/40 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-red-600 font-medium">Failed to load company data</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {error instanceof Error ? error.message : "Unknown error"}
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="flex items-center gap-4 mb-6">
        <CompanyLogo name={String(companyName)} fallbackUrl={logoUrl} size={44} />
        <div>
          <h1 className="font-heading text-xl font-semibold text-foreground">
            {String(companyName)}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Recommended Career Roles
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            Discover the best career paths available within this company and understand what skills each role requires.
          </p>
        </div>
      </div>

      {roles.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <p className="text-sm font-medium text-foreground">No roles available.</p>
          <p className="text-xs text-muted-foreground mt-1">Please check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {roles.map((role, i) => (
            <RoleCard key={role.id} role={role} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
