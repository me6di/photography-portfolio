"use client";

import type { PublicPhoto } from "@/components/portfolio/types";
import { FadeImage } from "@/components/ui/FadeImage";
import { Stagger, StaggerItem } from "@/components/ui/MotionPrimitives";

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
      <p className="text-center text-sm leading-normal text-text-secondary sm:text-base">
        No photographs have been added to this collection yet.
      </p>
    );
  }

  return (
    <Stagger className="mx-auto grid w-full max-w-5xl grid-cols-2 justify-items-center gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
      {photos.map((photo, index) => (
        <StaggerItem key={photo.id} className="w-full min-w-0">
          <button
            type="button"
            onClick={() => {
              onPhotoSelect(index);
            }}
            className="group relative flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-sm bg-bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-accent"
          >
            <FadeImage
              src={photo.imageUrl}
              alt={photo.title}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
              showSpinner
              imgClassName="mx-auto h-auto max-h-40 w-full object-contain transition-[filter] duration-500 group-hover:blur-[2px] group-focus-visible:blur-[2px] sm:max-h-44 md:max-h-48 motion-reduce:group-hover:blur-none"
            />
            <span className="absolute inset-0 z-[2] bg-overlay-photo opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-0" />
            <span className="absolute inset-0 z-[2] flex flex-col items-center justify-center px-2 text-center opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
              <span className="text-xs font-medium tracking-wide text-text-primary sm:text-sm">
                {photo.title}
              </span>
              <span className="mt-1 text-[0.65rem] tracking-wide text-text-secondary uppercase">
                View
              </span>
            </span>
            <span className="sr-only">{photo.title}</span>
          </button>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
