import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, Linkedin, RefreshCw } from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { useCompany, readStoredCompany } from "@/context/CompanyContext";
import { useCompanyProfile } from "@/lib/companyApi";
import { isNullish, splitItems } from "@/lib/companyData";
import { buildIntelligenceSections } from "@/data/intelligenceData";

export const Route = createFileRoute("/company/intelligence")({
  component: CompanyIntelligence,
});

function NotAvailablePill() {
  return (
    <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
      Not Available
    </span>
  );
}

function Pill({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground border border-accent-foreground/15">
      {text}
    </span>
  );
}

function renderValue(value: unknown, kind: string | undefined) {
  if (isNullish(value)) return <NotAvailablePill />;
  const s = String(value);

  if (kind === "url") {
    return (
      <a
        href={s}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-sm text-[#0EA5E9] hover:underline break-all"
      >
        {s} <ExternalLink className="h-3 w-3" />
      </a>
    );
  }
  if (kind === "video") {
    return (
      <a
        href={s}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-sm text-[#0EA5E9] hover:underline"
      >
        Watch video <ExternalLink className="h-3 w-3" />
      </a>
    );
  }
  if (kind === "rating") {
    return <span className="text-sm font-semibold text-foreground">★ {s}</span>;
  }
  if (kind === "list") {
    const items = splitItems(s);
    if (items.length === 0) return <span className="text-sm text-foreground">{s}</span>;
    return (
      <div className="flex flex-wrap gap-1.5">
        {items.map((it, i) => (
          <Pill key={i} text={it} />
        ))}
      </div>
    );
  }
  if (kind === "paragraph") {
    return <p className="text-sm leading-relaxed text-foreground">{s}</p>;
  }

  // auto detect
  if (/[;,]/.test(s) && s.split(/[;,]/).length >= 3 && s.length < 400) {
    const items = splitItems(s);
    return (
      <div className="flex flex-wrap gap-1.5">
        {items.map((it, i) => (
          <Pill key={i} text={it} />
        ))}
      </div>
    );
  }
  return <span className="text-sm text-foreground">{s}</span>;
}

function FieldRow({
  label,
  value,
  kind,
}: {
  label: string;
  value: unknown;
  kind?: string;
}) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-4 py-2.5 border-b border-border last:border-0">
      <dt className="sm:w-1/3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="sm:w-2/3 min-w-0">{renderValue(value, kind)}</dd>
    </div>
  );
}

function CompanyIntelligence() {
  const navigate = useNavigate();
  const { selected, setSelected } = useCompany();
  const [hydrated, setHydrated] = useState(false);
  const sectionRefs = useRef<Array<HTMLElement | null>>([]);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const isScrollingRef = useRef(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const companyId = selected?.companyId ?? null;
  const { data, isLoading, isError, error, refetch } = useCompanyProfile(companyId);

  useEffect(() => {
    if (!selected) {
      const stored = readStoredCompany();
      if (stored) setSelected(stored);
      else navigate({ to: "/" });
    }
    setHydrated(true);
  }, [selected, setSelected, navigate]);

  const sections = useMemo(
    () => buildIntelligenceSections(data?.profile as Record<string, unknown> | undefined),
    [data],
  );

  useEffect(() => {
    if (!data) return;
    const onScroll = () => {
      if (isScrollingRef.current) return;
      const offset = 180;
      let current = 0;
      for (let i = 0; i < sectionRefs.current.length; i++) {
        const el = sectionRefs.current[i];
        if (el && el.getBoundingClientRect().top - offset <= 0) current = i;
      }
      setActiveIdx(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [data]);

  useEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs) return;
    const active = tabs.querySelector<HTMLElement>(`[data-tab-idx="${activeIdx}"]`);
    if (active) {
      const left = active.offsetLeft - tabs.clientWidth / 2 + active.clientWidth / 2;
      tabs.scrollTo({ left, behavior: "smooth" });
    }
  }, [activeIdx]);

  const scrollToSection = (idx: number) => {
    const el = sectionRefs.current[idx];
    if (!el) return;
    isScrollingRef.current = true;
    const y = el.getBoundingClientRect().top + window.scrollY - 130;
    window.scrollTo({ top: y, behavior: "smooth" });
    setActiveIdx(idx);
    setTimeout(() => (isScrollingRef.current = false), 700);
  };

  if (!hydrated) {
    return (
      <div className="p-6">
        <div className="h-24 rounded-xl bg-secondary/40 animate-pulse" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-red-600 font-medium">Failed to load company profile</p>
          <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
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

  if (isLoading || !data) {
    return (
      <div className="p-6 space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-48 rounded-xl bg-secondary/40 animate-pulse" />
        ))}
      </div>
    );
  }

  const profile = data.profile;
  const industry = String(profile.category ?? profile.nature_of_company ?? "");

  return (
    <div className="bg-background">
      {/* Sticky info bar */}
      <div className="sticky top-0 z-30 border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <CompanyLogo
              name={String(profile.name)}
              fallbackUrl={String(profile.logo_url ?? "")}
              size={40}
            />
            <div className="min-w-0">
              <h1 className="font-heading text-base font-semibold text-foreground truncate">
                {String(profile.name)}
              </h1>
              {industry && (
                <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">
                  {industry}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {!isNullish(profile.website_url) && (
              <a
                href={String(profile.website_url)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium hover:bg-secondary"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Website
              </a>
            )}
            {!isNullish(profile.linkedin_url) && (
              <a
                href={String(profile.linkedin_url)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium hover:bg-secondary"
              >
                <Linkedin className="h-3.5 w-3.5" /> LinkedIn
              </a>
            )}
          </div>
        </div>
        {/* Sticky tabs */}
        <div
          ref={tabsRef}
          className="border-t border-border overflow-x-auto scrollbar-none"
        >
          <div className="mx-auto max-w-6xl flex gap-1 px-2 py-2 whitespace-nowrap">
            {sections.map((s, i) => (
              <button
                key={s.id}
                data-tab-idx={i}
                onClick={() => scrollToSection(i)}
                className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  activeIdx === i
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-secondary"
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
        {sections.map((section, i) => {
          const Icon = section.icon;
          const populated = section.fields.filter(
            (f) => !isNullish((profile as Record<string, unknown>)[f.key]),
          ).length;
          return (
            <section
              key={section.id}
              ref={(el) => {
                sectionRefs.current[i] = el;
              }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <header className="flex items-center justify-between mb-3 pb-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-accent-foreground">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="font-heading text-base font-semibold text-foreground">
                    {section.title}
                  </h2>
                </div>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {populated}/{section.fields.length}
                </span>
              </header>
              <dl>
                {section.fields.map((f) => (
                  <FieldRow
                    key={f.key}
                    label={f.label}
                    value={(profile as Record<string, unknown>)[f.key]}
                    kind={f.kind}
                  />
                ))}
              </dl>
            </section>
          );
        })}
      </div>
    </div>
  );
}
