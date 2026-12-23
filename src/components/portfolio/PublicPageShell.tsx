import type { ReactNode } from "react";
import { SiteFooter } from "@/components/portfolio/SiteFooter";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import { FALLBACK_HEADER_TITLE, FALLBACK_SITE_TITLE } from "@/lib/site";

interface PublicPageShellProps {
  siteTitle?: string | null;
  headerTitle?: string | null;
  ownerName?: string | null;
  userAgreement?: string | null;
  faviconUrl?: string | null;
  copyrightYear: number;
  children: ReactNode;
}

export function PublicPageShell({
  siteTitle,
  headerTitle,
  ownerName,
  userAgreement,
  faviconUrl,
  copyrightYear,
  children,
}: PublicPageShellProps) {
  const resolvedTitle = siteTitle?.trim() || FALLBACK_SITE_TITLE;
  const resolvedHeaderTitle =
    headerTitle?.trim() || resolvedTitle || FALLBACK_HEADER_TITLE;

  return (
    <>
      <SiteHeader headerTitle={resolvedHeaderTitle} />
      {children}
      <SiteFooter
        siteTitle={resolvedTitle}
        ownerName={ownerName ?? ""}
        userAgreement={userAgreement ?? ""}
        copyrightYear={copyrightYear}
        faviconUrl={faviconUrl}
      />
    </>
  );
}
