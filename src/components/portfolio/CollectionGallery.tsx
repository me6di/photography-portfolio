"use client";

import { useCallback, useState } from "react";
import { CollectionPhotoGrid } from "@/components/portfolio/CollectionPhotoGrid";
import { LightboxModal } from "@/components/portfolio/LightboxModal";
import type { PublicPhoto } from "@/components/portfolio/types";

interface CollectionGalleryProps {
  photos: PublicPhoto[];
}

function wrapIndex(index: number, length: number): number {
  return (index + length) % length;
}

export function CollectionGallery({ photos }: CollectionGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const showPrevious = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? current : wrapIndex(current - 1, photos.length),
    );
  }, [photos.length]);

  const showNext = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? current : wrapIndex(current + 1, photos.length),
    );
  }, [photos.length]);

  return (
    <>
      <CollectionPhotoGrid photos={photos} onPhotoSelect={setActiveIndex} />
      {activeIndex !== null ? (
        <LightboxModal
          photos={photos}
          activeIndex={activeIndex}
          onClose={closeLightbox}
          onPrevious={showPrevious}
          onNext={showNext}
          onSelect={setActiveIndex}
        />
      ) : null}
    </>
  );
}
