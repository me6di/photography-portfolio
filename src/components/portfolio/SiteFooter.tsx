"use client";

import Link from "next/link";
import { useState } from "react";
import { UserAgreementModal } from "@/components/portfolio/UserAgreementModal";
import { hasUserAgreement, resolveCopyrightName } from "@/lib/legal";

interface SiteFooterProps {
  siteTitle: string;
  ownerName: string;
  userAgreement: string;
  copyrightYear: number;
}

export function SiteFooter({
  siteTitle,
  ownerName,
  userAgreement,
  copyrightYear,
}: SiteFooterProps) {
  const [agreementOpen, setAgreementOpen] = useState(false);
  const copyrightName = resolveCopyrightName(ownerName, siteTitle);
  const showAgreement = hasUserAgreement(userAgreement);

  return (
    <footer className="mt-auto bg-bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-5 overflow-x-hidden px-4 py-10 text-center sm:gap-6 sm:px-6 sm:py-12">
        <p className="max-w-full text-sm font-medium tracking-widest text-accent-primary uppercase sm:text-base">
          {siteTitle}
        </p>
        <nav
          aria-label="Footer"
          className="flex items-center justify-center gap-6 sm:gap-8"
        >
          <Link
            href="/#collections"
            className="text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-accent-hover"
          >
            Collections
          </Link>
          <Link
            href="/#bio"
            className="text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-accent-hover"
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
            className="text-xs tracking-wide text-text-secondary uppercase transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          >
            User Agreement
          </button>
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
