"use client";

import Link from "next/link";
import { useState } from "react";
import { UserAgreementModal } from "@/components/portfolio/UserAgreementModal";
import { FadeImage } from "@/components/ui/FadeImage";
import { hasUserAgreement, resolveCopyrightName } from "@/lib/legal";

interface SiteFooterProps {
  siteTitle: string;
  ownerName: string;
  userAgreement: string;
  copyrightYear: number;
  faviconUrl?: string | null;
}

export function SiteFooter({
  siteTitle,
  ownerName,
  userAgreement,
  copyrightYear,
  faviconUrl,
}: SiteFooterProps) {
  const [agreementOpen, setAgreementOpen] = useState(false);
  const copyrightName = resolveCopyrightName(ownerName, siteTitle);
  const showAgreement = hasUserAgreement(userAgreement);
  const logoUrl = faviconUrl?.trim() ?? "";

  return (
    <footer className="relative z-20 mt-auto bg-bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-5 overflow-x-hidden px-4 py-10 text-center sm:gap-6 sm:px-6 sm:py-12">
        <p className="max-w-full text-sm font-medium tracking-widest text-public-accent uppercase sm:text-base">
          {siteTitle}
        </p>
        <nav
          aria-label="Footer"
          className="flex items-center justify-center gap-6 sm:gap-8"
        >
          <Link
            href="/#collections"
            className="text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-public-accent"
          >
            Collections
          </Link>
          <Link
            href="/#bio"
            className="text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-public-accent"
          >
            Bio
          </Link>
        </nav>
        <p className="max-w-full text-xs tracking-wide text-text-muted uppercase">
          All content copyright © {copyrightYear} {copyrightName}
        </p>
        {showAgreement ? (
          <button
            type="button"
            onClick={() => {
              setAgreementOpen(true);
            }}
            className="text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-public-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-accent"
          >
            User Agreement
          </button>
        ) : null}
        {logoUrl.length > 0 ? (
          <div className="mt-1 flex size-[4.5rem] items-center justify-center rounded-lg border border-border-subtle bg-bg-elevated p-2.5 sm:size-20">
            <FadeImage
              src={logoUrl}
              alt={`${siteTitle} logo`}
              width={64}
              height={64}
              imgClassName="size-12 object-contain sm:size-14"
            />
          </div>
        ) : null}
      </div>
      {showAgreement ? (
        <UserAgreementModal
          agreement={userAgreement}
          open={agreementOpen}
          onClose={() => {
            setAgreementOpen(false);
          }}
        />
      ) : null}
    </footer>
  );
}
