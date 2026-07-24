import { memo, useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, TrendingDown, TrendingUp, Users } from "lucide-react";
import { CompanyLogo } from "./CompanyLogo";
import { isNullish, type CompanySummary } from "@/lib/companyData";
import { useCompany } from "@/context/CompanyContext";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  company: CompanySummary & { company_id: number };
}

const TYPE_STYLES: Record<string, string> = {
  "Super Dream": "bg-[#A78BFA]/15 text-[#A78BFA] border-[#A78BFA]/25",
  Dream: "bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/25",
  Standard: "bg-[#34D399]/15 text-[#34D399] border-[#34D399]/25",
  Regular: "bg-[#FBBF24]/15 text-[#FBBF24] border-[#FBBF24]/25",
};

function NotAvailable() {
  return <span className="italic text-muted-foreground text-xs">not publicly available</span>;
}

function CompanyCardImpl({ company }: Props) {
  const navigate = useNavigate();
  const { setSelected } = useCompany();

  const handleClick = useCallback(() => {
    setSelected({
      companyId: company.company_id,
      companyName: company.short_name || company.name,
      logoUrl: company.logo_url,
    });
    navigate({ to: "/company/intelligence" });
  }, [company, navigate, setSelected]);

  const growth = company.yoy_growth_rate;
  const isDown = growth?.trim().startsWith("-");
  const typeClass =
    TYPE_STYLES[company.company_type] ?? "bg-secondary text-secondary-foreground border-border";

  const tilt = useTilt(5, 1.02);

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ borderColor: "rgba(245,166,35,0.4)", boxShadow: "0 8px 30px rgba(245,166,35,0.08)" }}
      className="group relative flex h-full flex-col rounded-xl border border-border bg-card p-4 text-left"
      style={tilt.style}
      {...tilt.handlers}
    >
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      <div className="flex items-start justify-between relative z-10">
        <CompanyLogo
          name={company.name}
          fallbackUrl={company.logo_url}
          domain={(() => {
            try {
              return new URL(company.website_url).hostname.replace(/^www\./, "");
            } catch {
              return undefined;
            }
          })()}
          size={48}
        />
        <span
          className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-1 rounded-full border ${typeClass}`}
        >
          {company.company_type || "—"}
        </span>
      </div>

      <div className="mt-3 relative z-10">
        <h3 className="font-heading text-base font-semibold text-foreground leading-tight">
          {company.name}
        </h3>
        {company.short_name && company.short_name !== company.name && (
          <p className="text-xs text-muted-foreground">{company.short_name}</p>
        )}
      </div>

      <dl className="mt-3 space-y-1.5 text-xs text-muted-foreground flex-1 relative z-10">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {isNullish(company.headquarters_address) ? (
            <NotAvailable />
          ) : (
            <span className="truncate">{company.headquarters_address}</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 shrink-0" />
          {isNullish(company.employee_size) ? (
            <NotAvailable />
          ) : (
            <span className="truncate">{company.employee_size}</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {isDown ? (
            <TrendingDown className="h-3.5 w-3.5 shrink-0 text-red-600" />
          ) : (
            <TrendingUp className="h-3.5 w-3.5 shrink-0 text-green-600" />
          )}
          {isNullish(growth) ? (
            <NotAvailable />
          ) : (
            <span className={isDown ? "text-red-600" : ""}>{growth} YoY</span>
          )}
        </div>
      </dl>

      <motion.div
        initial={false}
        animate={{ x: 0 }}
        whileHover={{ x: 3 }}
        className="absolute bottom-4 right-4 z-10"
      >
        <ArrowRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-[#F5A623]" />
      </motion.div>
    </motion.button>
  );
}

export const CompanyCard = memo(CompanyCardImpl);
