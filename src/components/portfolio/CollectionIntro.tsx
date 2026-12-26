"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CollectionGallery } from "@/components/portfolio/CollectionGallery";
import { CollectionHeroBackdrop } from "@/components/portfolio/CollectionHeroBackdrop";
import type { PublicPhoto } from "@/components/portfolio/types";

interface CollectionIntroProps {
  title: string;
  description: string | null;
  coverImageUrl: string;
  photos: PublicPhoto[];
}

export function CollectionIntro({
  title,
  description,
  coverImageUrl,
  photos,
}: CollectionIntroProps) {
  const galleryRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frameId = 0;

    function updateProgress(): void {
      const gallery = galleryRef.current;
      const headerHeight =
        document.querySelector("header")?.getBoundingClientRect().height ?? 0;

      if (!gallery) {
        setProgress(0);
        return;
      }

      const galleryDocumentTop =
        gallery.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(galleryDocumentTop - headerHeight, 1);
      setProgress(Math.min(1, Math.max(0, window.scrollY / travel)));
    }

    function handleScroll(): void {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(updateProgress);
    }

    updateProgress();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <div className="relative overflow-x-hidden">
      <CollectionHeroBackdrop coverImageUrl={coverImageUrl} progress={progress} />
      <div className="relative z-10">
        <header className="flex min-h-[calc(100dvh-7.5rem)] flex-col items-center justify-center px-4 pt-14 pb-10 text-center sm:px-6">
          <Link
            href="/#collections"
            className="text-sm tracking-wide text-text-secondary transition-colors hover:text-public-accent"
          >
            Back to collections
          </Link>
          <h1 className="mt-4 max-w-3xl text-3xl font-medium tracking-tight text-public-accent sm:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="mx-auto mt-4 max-w-2xl whitespace-pre-line text-sm leading-normal text-text-secondary sm:text-base">
              {description}
            </p>
          ) : null}
        </header>
        <div ref={galleryRef} className="px-4 pb-16 sm:px-6 sm:pb-20">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center">
            <CollectionGallery photos={photos} />
          </div>
        </div>
      </div>
    </div>
  );
}
