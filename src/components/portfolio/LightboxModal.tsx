"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { createPortal } from "react-dom";
import type { PublicPhoto } from "@/components/portfolio/types";

interface LightboxModalProps {
  photos: PublicPhoto[];
  activeIndex: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
}

const SWIPE_THRESHOLD_PX = 48;

export function LightboxModal({
  photos,
  activeIndex,
  onClose,
  onPrevious,
  onNext,
  onSelect,
}: LightboxModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const photo = photos[activeIndex];
  const photoCount = photos.length;

  const goToPrevious = useCallback(() => {
    onPrevious();
  }, [onPrevious]);

  const goToNext = useCallback(() => {
    onNext();
  }, [onNext]);

  useEffect(() => {
    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = originalOverflow;
      previouslyFocusedRef.current?.focus();
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPrevious();
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [goToNext, goToPrevious, onClose]);

  useEffect(() => {
    thumbnailRefs.current[activeIndex]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeIndex]);

  function handleDialogKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.key !== "Tab" || !dialogRef.current) {
      return;
    }

    const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
      'button, [href], [tabindex]:not([tabindex="-1"])',
    );

    if (focusable.length === 0) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleTouchStart(event: ReactTouchEvent<HTMLDivElement>): void {
    const touch = event.changedTouches[0];

    if (!touch) {
      return;
    }

    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: ReactTouchEvent<HTMLDivElement>): void {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;

    if (!start || !touch) {
      return;
    }

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX || Math.abs(deltaX) < Math.abs(deltaY)) {
      return;
    }

    if (deltaX < 0) {
      goToNext();
      return;
    }

    goToPrevious();
  }

  if (!photo || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-lightbox flex flex-col bg-bg-lightbox"
      onKeyDown={handleDialogKeyDown}
    >
      <div className="flex items-start justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="text-xs tracking-wide text-text-muted uppercase">
            {activeIndex + 1} / {photoCount}
          </p>
          <h2
            id={titleId}
            className="mt-1 truncate text-base font-medium text-text-primary sm:text-lg"
          >
            {photo.title}
          </h2>
          {photo.description ? (
            <p className="mt-1 line-clamp-2 text-sm text-text-secondary">
              {photo.description}
            </p>
          ) : null}
        </div>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-md text-text-primary transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          aria-label="Close"
        >
          <X aria-hidden="true" className="size-6" />
          <span className="sr-only">Close</span>
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-12 sm:px-16"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          onClick={goToPrevious}
          className="absolute left-1 inline-flex min-h-12 min-w-12 items-center justify-center rounded-md text-text-primary transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary sm:left-3"
          aria-label="Previous photo"
        >
          <ChevronLeft aria-hidden="true" className="size-8" />
        </button>

        <Image
          src={photo.imageUrl}
          alt={photo.title}
          width={photo.width}
          height={photo.height}
          sizes="100vw"
          preload
          className="max-h-full w-auto max-w-full object-contain"
        />

        <button
          type="button"
          onClick={goToNext}
          className="absolute right-1 inline-flex min-h-12 min-w-12 items-center justify-center rounded-md text-text-primary transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary sm:right-3"
          aria-label="Next photo"
        >
          <ChevronRight aria-hidden="true" className="size-8" />
        </button>
      </div>

      <div className="border-t border-border-subtle px-3 py-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((item, index) => {
            const isActive = index === activeIndex;

            return (
              <button
                key={item.id}
                type="button"
                ref={(node) => {
                  thumbnailRefs.current[index] = node;
                }}
                onClick={() => {
                  onSelect(index);
                }}
                aria-label={`Show photo ${index + 1}: ${item.title}`}
                aria-current={isActive ? "true" : undefined}
                className={`shrink-0 rounded-sm border p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary ${
                  isActive
                    ? "border-accent-primary"
                    : "border-transparent hover:border-border-strong"
                }`}
              >
                <Image
                  src={item.imageUrl}
                  alt=""
                  width={item.width}
                  height={item.height}
                  sizes="96px"
                  className="h-14 w-auto object-contain sm:h-16"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
