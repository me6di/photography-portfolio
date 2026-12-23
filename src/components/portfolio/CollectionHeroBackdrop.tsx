"use client";

import { motion, useReducedMotion } from "framer-motion";
import { FadeImage } from "@/components/ui/FadeImage";
import { FINE_ART_EASE } from "@/components/ui/MotionPrimitives";

interface CollectionHeroBackdropProps {
  title: string;
  description: string | null;
  coverImageUrl: string;
  dimmed: boolean;
}

export function CollectionHeroBackdrop({
  title,
  description,
  coverImageUrl,
  dimmed,
}: CollectionHeroBackdropProps) {
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? 0 : 1;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-[min(100svh,52rem)] overflow-hidden sm:h-[100svh]">
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{
          opacity: dimmed ? 0.46 : 1,
          filter: dimmed
            ? "brightness(0.38) contrast(0.82)"
            : "brightness(1) contrast(1)",
        }}
        transition={{ duration, ease: FINE_ART_EASE }}
      >
        <FadeImage
          src={coverImageUrl}
          alt=""
          fill
          preload
          sizes="100vw"
          imgClassName="object-cover"
        />
      </motion.div>
      <motion.div
        className="absolute inset-0 bg-overlay-hero"
        initial={false}
        animate={{ opacity: dimmed ? 0 : 1 }}
        transition={{ duration, ease: FINE_ART_EASE }}
      />
      <motion.div
        className="absolute inset-0 bg-overlay-hero-dimmed"
        initial={false}
        animate={{ opacity: dimmed ? 1 : 0.35 }}
        transition={{ duration, ease: FINE_ART_EASE }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-bg-base/20 via-transparent to-bg-base" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center sm:px-6">
        <motion.h1
          className="max-w-3xl text-3xl font-medium tracking-tight text-text-primary sm:text-5xl"
          initial={false}
          animate={{ opacity: dimmed ? 0.88 : 1, y: dimmed ? -8 : 0 }}
          transition={{ duration, ease: FINE_ART_EASE }}
        >
          {title}
        </motion.h1>
        {description ? (
          <motion.p
            className="mx-auto mt-4 max-w-2xl whitespace-pre-line text-sm leading-normal text-text-secondary sm:text-base"
            initial={false}
            animate={{ opacity: dimmed ? 0.8 : 1 }}
            transition={{ duration, ease: FINE_ART_EASE }}
          >
            {description}
          </motion.p>
        ) : null}
      </div>
    </div>
  );
}
