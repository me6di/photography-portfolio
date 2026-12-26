"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

interface SiteHeaderProps {
  headerTitle: string;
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

export function SiteHeader({ headerTitle }: SiteHeaderProps) {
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
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 overflow-x-hidden px-4 py-4 sm:px-6 sm:py-5">
        <Link
          href="/"
          className="max-w-full text-center text-sm font-medium tracking-widest text-text-primary uppercase transition-colors hover:text-public-accent-hover sm:text-base"
        >
          {headerTitle}
        </Link>
        <nav
          aria-label="Primary"
          className="flex items-center justify-center gap-6 sm:gap-8"
        >
          <Link
            href="/#collections"
            className={`text-xs tracking-wide uppercase transition-colors hover:text-public-accent sm:text-sm ${
              collectionsActive ? "text-public-accent" : "text-text-secondary"
            }`}
            aria-current={collectionsActive ? "page" : undefined}
          >
            Collections
          </Link>
          <Link
            href="/#bio"
            className={`text-xs tracking-wide uppercase transition-colors hover:text-public-accent sm:text-sm ${
              bioActive ? "text-public-accent" : "text-text-secondary"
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
