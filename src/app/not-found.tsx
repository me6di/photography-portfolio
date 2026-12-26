import Link from "next/link";
import { PublicPageShell } from "@/components/portfolio/PublicPageShell";
import { FALLBACK_SITE_TITLE } from "@/lib/site";
import {
  getCachedCopyrightYear,
  getCachedPublicProfile,
} from "@/server/cache/public-portfolio";

export default async function NotFound() {
  const [profile, copyrightYear] = await Promise.all([
    getCachedPublicProfile(),
    getCachedCopyrightYear(),
  ]);

  return (
    <PublicPageShell
      siteTitle={profile?.siteTitle ?? FALLBACK_SITE_TITLE}
      headerTitle={profile?.headerTitle}
      ownerName={profile?.ownerName}
      userAgreement={profile?.userAgreement}
      faviconUrl={profile?.faviconUrl}
      copyrightYear={copyrightYear}
    >
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center overflow-x-hidden px-4 py-16 text-center sm:px-6">
        <p className="text-xs tracking-wide text-text-muted uppercase">404</p>
        <h1 className="mt-3 text-3xl font-medium tracking-tight text-public-accent">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-normal text-text-secondary sm:text-base">
          The page you requested is unavailable or has not been published.
        </p>
        <Link
          href="/"
          className="mt-8 text-sm tracking-wide text-text-primary underline decoration-border-strong underline-offset-4 transition-colors hover:text-public-accent-hover"
        >
          Return home
        </Link>
      </main>
    </PublicPageShell>
  );
}
