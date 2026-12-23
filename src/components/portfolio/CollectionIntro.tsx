"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CollectionGallery } from "@/components/portfolio/CollectionGallery";
import { CollectionHeroBackdrop } from "@/components/portfolio/CollectionHeroBackdrop";
import type { PublicPhoto } from "@/components/portfolio/types";
import { FINE_ART_EASE } from "@/components/ui/MotionPrimitives";

interface CollectionIntroProps {
  title: string;
  description: string | null;
  coverImageUrl: string;
  photos: PublicPhoto[];
}

const HERO_DIM_DELAY_MS = 1000;

export function CollectionIntro({
  title,
  description,
  coverImageUrl,
  photos,
}: CollectionIntroProps) {
  const reduceMotion = useReducedMotion();
  const [timedDimmed, setTimedDimmed] = useState(false);
  const dimmed = Boolean(reduceMotion) || timedDimmed;

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setTimedDimmed(true);
    }, HERO_DIM_DELAY_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [reduceMotion]);

  return (
    <div className="relative overflow-x-hidden">
      <div className="relative min-h-[min(100svh,52rem)] sm:min-h-[100svh]">
        <CollectionHeroBackdrop
          title={title}
          description={description}
          coverImageUrl={coverImageUrl}
          dimmed={dimmed}
        />
      </div>
      <motion.div
        className="relative z-10 -mt-[28svh] px-4 pb-16 sm:-mt-[32svh] sm:px-6 sm:pb-20"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{
          opacity: dimmed || reduceMotion ? 1 : 0,
          y: dimmed || reduceMotion ? 0 : 24,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.9,
          ease: FINE_ART_EASE,
        }}
      >
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center">
          <Link
            href="/#collections"
            className="text-sm tracking-wide text-text-secondary transition-colors hover:text-accent-hover"
          >
            Back to collections
          </Link>
          <div className="mt-8 w-full sm:mt-10">
            <CollectionGallery photos={photos} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
