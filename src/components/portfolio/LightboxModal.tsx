"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import type { PublicPhoto } from "@/components/portfolio/types";
import { FadeImage, hasLoadedImage } from "@/components/ui/FadeImage";
import { FINE_ART_EASE } from "@/components/ui/MotionPrimitives";

interface LightboxModalProps {
  photos: PublicPhoto[];
  activeIndex: number;
  direction: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
}

const SWIPE_THRESHOLD_PX = 48;
const PREVIOUS_ZONE_RATIO = 0.35;

export function LightboxModal({
  photos,
  activeIndex,
  direction,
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
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const reduceMotion = useReducedMotion();
  const [readyPhotoId, setReadyPhotoId] = useState<string | null>(null);

  const photo = photos[activeIndex];
  const photoCount = photos.length;
  const imageReady = Boolean(
    photo && (readyPhotoId === photo.id || hasLoadedImage(photo.imageUrl)),
  );
  const caption = photo?.description?.trim() ?? "";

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
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeIndex, reduceMotion]);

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

    if (!first || !last) {
      return;
    }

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

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>): void {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;

    if (!start) {
      return;
    }

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;

    if (
      Math.abs(deltaX) >= SWIPE_THRESHOLD_PX &&
      Math.abs(deltaX) >= Math.abs(deltaY)
    ) {
      if (deltaX < 0) {
        goToNext();
      } else {
        goToPrevious();
      }
      return;
    }

    if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - bounds.left) / bounds.width;

    if (ratio < PREVIOUS_ZONE_RATIO) {
      goToPrevious();
      return;
    }

    goToNext();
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
      className="fixed inset-0 z-lightbox flex h-dvh w-screen flex-col overflow-hidden bg-bg-lightbox"
      onKeyDown={handleDialogKeyDown}
    >
      <div className="flex shrink-0 items-start justify-between gap-3 px-3 py-3 sm:px-5">
        <div className="min-w-0 text-center sm:text-left">
          <p className="text-xs tracking-wide text-text-muted uppercase">
            {activeIndex + 1} / {photoCount}
          </p>
          <h2
            id={titleId}
            className="mt-1 truncate text-sm font-medium text-text-primary sm:text-base"
          >
            {photo.title}
          </h2>
        </div>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-md text-text-primary transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          aria-label="Close"
        >
          <X aria-hidden="true" className="size-6" />
        </button>
      </div>

      <div
        className="relative flex min-h-0 w-full flex-1 cursor-pointer touch-none items-center justify-center overflow-hidden px-2 py-2 sm:px-6 sm:py-3"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <button
          type="button"
          className="sr-only"
          onClick={goToPrevious}
        >
          Previous photo
        </button>
        <button type="button" className="sr-only" onClick={goToNext}>
          Next photo
        </button>

        {!imageReady ? (
          <div
            className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
            role="status"
            aria-live="polite"
          >
            <span className="size-8 animate-spin rounded-full border-2 border-border-strong border-t-accent-primary" />
            <span className="sr-only">Loading photograph</span>
          </div>
        ) : null}

        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={photo.id}
            custom={direction}
            className="absolute inset-0 z-10 flex items-center justify-center px-2 py-2 sm:px-6 sm:py-3"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.42,
              ease: FINE_ART_EASE,
            }}
          >
            <FadeImage
              src={photo.imageUrl}
              alt={photo.title}
              width={photo.width}
              height={photo.height}
              sizes="100vw"
              preload
              className="flex h-full max-h-full w-full max-w-full items-center justify-center"
              imgClassName="h-auto max-h-full w-auto max-w-full object-contain"
              onReady={() => {
                setReadyPhotoId(photo.id);
              }}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex shrink-0 flex-col gap-2 px-3 py-3">
        {caption.length > 0 ? (
          <p className="mx-auto max-w-3xl text-center text-sm leading-normal text-text-secondary">
            {caption}
          </p>
        ) : null}
        <div className="flex justify-center gap-2 overflow-x-auto pb-1">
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
                className={`shrink-0 rounded-sm p-1 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary ${
                  isActive ? "opacity-100" : "opacity-55 hover:opacity-90"
                }`}
              >
                <FadeImage
                  src={item.imageUrl}
                  alt=""
                  width={item.width}
                  height={item.height}
                  sizes="96px"
                  imgClassName="h-14 w-auto max-w-none object-contain sm:h-16"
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
