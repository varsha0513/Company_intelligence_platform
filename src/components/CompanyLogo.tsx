import { useEffect, useRef, useState } from "react";

interface CompanyLogoProps {
  name: string;
  fallbackUrl?: string;
  domain?: string;
  size?: number;
  className?: string;
}

const VALID_DOMAIN_RE = /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

function deriveDomain(websiteUrl?: string): string | null {
  if (!websiteUrl) return null;
  try {
    const u = new URL(websiteUrl);
    const host = u.hostname.replace(/^www\./, "");
    if (!VALID_DOMAIN_RE.test(host)) return null;
    return host;
  } catch {
    return null;
  }
}

function isValidUrl(s: string): boolean {
  try {
    new URL(s);
    return true;
  } catch {
    return false;
  }
}

function preloadImage(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

export function CompanyLogo({
  name,
  fallbackUrl,
  domain,
  size = 48,
  className = "",
}: CompanyLogoProps) {
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const mountedRef = useRef(true);

  const apiKey = (import.meta as unknown as { env?: Record<string, string> }).env
    ?.VITE_LOGO_DEV_PUBLISHABLE_KEY;
  const host =
    domain && VALID_DOMAIN_RE.test(domain)
      ? domain
      : deriveDomain(fallbackUrl);

  useEffect(() => {
    mountedRef.current = true;
    setImgSrc(null);

    const sources: string[] = [];
    if (host && apiKey) {
      sources.push(`https://img.logo.dev/${host}?token=${apiKey}`);
    }
    if (fallbackUrl && isValidUrl(fallbackUrl)) {
      sources.push(fallbackUrl);
    }

    let cancelled = false;

    async function trySources() {
      for (const url of sources) {
        if (cancelled) return;
        const ok = await preloadImage(url);
        if (ok && !cancelled) {
          setImgSrc(url);
          return;
        }
      }
    }

    trySources();

    return () => {
      cancelled = true;
      mountedRef.current = false;
    };
  }, [host, apiKey, fallbackUrl]);

  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={`${name} logo`}
        width={size}
        height={size}
        className={`rounded-md object-contain bg-card ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  const initial = (name || "?").trim().charAt(0).toUpperCase();
  return (
    <div
      className={`flex items-center justify-center rounded-md bg-secondary text-secondary-foreground font-heading font-semibold ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      aria-label={`${name} logo`}
    >
      {initial}
    </div>
  );
}

export { deriveDomain };
