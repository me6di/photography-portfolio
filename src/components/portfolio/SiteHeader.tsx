"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

interface SiteHeaderProps {
  siteTitle: string;
}

function isCollectionsPath(pathname: string): boolean {
  return pathname === "/" || pathname.startsWith("/collections/");
}

function subscribeToHash(onStoreChange: () => void): () => void {
  function handlePossibleHashChange(): void {
    const notify = (): void => {
      onStoreChange();
    };

    notify();
    queueMicrotask(notify);
    window.setTimeout(notify, 0);
    window.setTimeout(notify, 50);
    window.setTimeout(notify, 150);
  }

  window.addEventListener("hashchange", onStoreChange);
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener("click", handlePossibleHashChange);

  return () => {
    window.removeEventListener("hashchange", onStoreChange);
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener("click", handlePossibleHashChange);
  };
}

function getHashSnapshot(): string {
  return window.location.hash;
}

function getServerHashSnapshot(): string {
  return "";
}

export function SiteHeader({ siteTitle }: SiteHeaderProps) {
  const pathname = usePathname();
  const hash = useSyncExternalStore(
    subscribeToHash,
    getHashSnapshot,
    getServerHashSnapshot,
  );
  const bioActive = pathname === "/" && hash === "#bio";
  const collectionsActive = isCollectionsPath(pathname) && !bioActive;

  return (
    <header className="sticky top-0 z-sticky border-b border-border-subtle bg-bg-base">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="min-w-0 truncate text-sm font-medium tracking-wide text-text-primary transition-colors hover:text-accent-hover sm:text-base"
        >
          {siteTitle}
        </Link>
        <nav aria-label="Primary" className="flex shrink-0 items-center gap-4 sm:gap-6">
          <Link
            href="/#collections"
            className={`text-sm tracking-wide transition-colors hover:text-accent-hover ${
              collectionsActive ? "text-accent-primary" : "text-text-secondary"
            }`}
            aria-current={collectionsActive ? "page" : undefined}
          >
            Collections
          </Link>
          <Link
            href="/#bio"
            className={`text-sm tracking-wide transition-colors hover:text-accent-hover ${
              bioActive ? "text-accent-primary" : "text-text-secondary"
            }`}
            aria-current={bioActive ? "page" : undefined}
          >
            Bio
          </Link>
        </nav>
      </div>
    </header>
  );
}
