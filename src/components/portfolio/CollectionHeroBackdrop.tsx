"use client";

import { FadeImage } from "@/components/ui/FadeImage";

interface CollectionHeroBackdropProps {
  coverImageUrl: string;
  progress: number;
}

function lerp(start: number, end: number, progress: number): number {
  return start + (end - start) * progress;
}

export function CollectionHeroBackdrop({
  coverImageUrl,
  progress,
}: CollectionHeroBackdropProps) {
  const clamped = Math.min(1, Math.max(0, progress));
  const brightness = lerp(1, 0.38, clamped);
  const contrast = lerp(1, 0.82, clamped);
  const imageOpacity = lerp(1, 0.46, clamped);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          opacity: imageOpacity,
          filter: `brightness(${brightness}) contrast(${contrast})`,
        }}
      >
        <FadeImage
          src={coverImageUrl}
          alt=""
          fill
          preload
          sizes="100vw"
          showSpinner
          imgClassName="object-cover"
        />
      </div>
      <div
        className="absolute inset-0 bg-overlay-hero"
        style={{ opacity: 1 - clamped }}
      />
      <div
        className="absolute inset-0 bg-overlay-hero-dimmed"
        style={{ opacity: lerp(0.35, 1, clamped) }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-bg-base/20 via-transparent to-bg-base" />
    </div>
  );
}
