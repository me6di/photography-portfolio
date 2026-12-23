import type { ReactNode } from "react";
import { SiteFooter } from "@/components/portfolio/SiteFooter";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import {
  FALLBACK_SITE_TITLE,
} from "@/lib/site";

interface PublicPageShellProps {
  siteTitle?: string | null;
  ownerName?: string | null;
  userAgreement?: string | null;
  copyrightYear: number;
  children: ReactNode;
}

export function PublicPageShell({
  siteTitle,
  ownerName,
  userAgreement,
  copyrightYear,
  children,
}: PublicPageShellProps) {
  const resolvedTitle = siteTitle?.trim() || FALLBACK_SITE_TITLE;

  return (
    <>
      <SiteHeader siteTitle={resolvedTitle} />
      {children}
      <SiteFooter
        siteTitle={resolvedTitle}
        ownerName={ownerName ?? ""}
        userAgreement={userAgreement ?? ""}
        copyrightYear={copyrightYear}
      />
    </>
  );
}
