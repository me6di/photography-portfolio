"use client";

import { useCallback, useEffect, useState } from "react";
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
  const [direction, setDirection] = useState<-1 | 0 | 1>(0);

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const showPrevious = useCallback(() => {
    setDirection(-1);
    setActiveIndex((current) =>
      current === null ? current : wrapIndex(current - 1, photos.length),
    );
  }, [photos.length]);

  const showNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((current) =>
      current === null ? current : wrapIndex(current + 1, photos.length),
    );
  }, [photos.length]);

  const selectPhoto = useCallback((index: number) => {
    setActiveIndex((current) => {
      if (current === null) {
        setDirection(0);
      } else if (index !== current) {
        setDirection(index > current ? 1 : -1);
      }
      return index;
    });
  }, []);

  useEffect(() => {
    for (const photo of photos) {
      const image = new window.Image();
      image.src = photo.imageUrl;
    }
  }, [photos]);

  return (
    <>
      <CollectionPhotoGrid photos={photos} onPhotoSelect={selectPhoto} />
      {activeIndex !== null ? (
        <LightboxModal
          photos={photos}
          activeIndex={activeIndex}
          direction={direction}
          onClose={closeLightbox}
          onPrevious={showPrevious}
          onNext={showNext}
          onSelect={selectPhoto}
        />
      ) : null}
    </>
  );
}
