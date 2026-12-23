"use client";

import Image from "next/image";
import type { PublicPhoto } from "@/components/portfolio/types";

interface CollectionPhotoGridProps {
  photos: PublicPhoto[];
  onPhotoSelect: (index: number) => void;
}

export function CollectionPhotoGrid({
  photos,
  onPhotoSelect,
}: CollectionPhotoGridProps) {
  if (photos.length === 0) {
    return (
      <p className="text-sm leading-normal text-text-secondary sm:text-base">
        No photographs have been added to this collection yet.
      </p>
    );
  }

  return (
    <div className="columns-1 gap-4 sm:columns-2 sm:gap-5 lg:columns-3">
      {photos.map((photo, index) => (
        <button
          key={photo.id}
          type="button"
          onClick={() => {
            onPhotoSelect(index);
          }}
          className="mb-4 block w-full break-inside-avoid overflow-hidden rounded-sm bg-bg-surface text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary sm:mb-5"
        >
          <Image
            src={photo.imageUrl}
            alt={photo.title}
            width={photo.width}
            height={photo.height}
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
            className="h-auto w-full object-contain"
          />
          <span className="sr-only">{photo.title}</span>
        </button>
      ))}
    </div>
  );
}
