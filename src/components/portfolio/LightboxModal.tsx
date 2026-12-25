"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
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
const TAP_SLOP_PX = 8;
const THUMB_REVEAL_ZONE_PX = 110;
const TOUCH_THUMB_HIDE_MS = 3600;

function subscribeHoverCapability(onStoreChange: () => void): () => void {
  const media = window.matchMedia("(hover: hover) and (pointer: fine)");
  media.addEventListener("change", onStoreChange);
  return () => {
    media.removeEventListener("change", onStoreChange);
  };
}

function getHoverCapabilitySnapshot(): boolean {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function getHoverCapabilityServerSnapshot(): boolean {
  return false;
}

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
  const thumbsHideTimerRef = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();
  const [readyPhotoId, setReadyPhotoId] = useState<string | null>(null);
  const [thumbsVisible, setThumbsVisible] = useState(false);
  const [thumbsPinned, setThumbsPinned] = useState(false);
  const canHover = useSyncExternalStore(
    subscribeHoverCapability,
    getHoverCapabilitySnapshot,
    getHoverCapabilityServerSnapshot,
  );

  const photo = photos[activeIndex];
  const photoCount = photos.length;
  const imageReady = Boolean(
    photo && (readyPhotoId === photo.id || hasLoadedImage(photo.imageUrl)),
  );
  const caption = photo?.description?.trim() ?? "";
  const thumbsOpen = thumbsVisible || thumbsPinned;

  const goToPrevious = useCallback(() => {
    onPrevious();
  }, [onPrevious]);

  const goToNext = useCallback(() => {
    onNext();
  }, [onNext]);

  const clearThumbsHideTimer = useCallback(() => {
    if (thumbsHideTimerRef.current !== null) {
      window.clearTimeout(thumbsHideTimerRef.current);
      thumbsHideTimerRef.current = null;
    }
  }, []);

  const scheduleTouchThumbsHide = useCallback(() => {
    clearThumbsHideTimer();
    thumbsHideTimerRef.current = window.setTimeout(() => {
      setThumbsVisible(false);
      thumbsHideTimerRef.current = null;
    }, TOUCH_THUMB_HIDE_MS);
  }, [clearThumbsHideTimer]);

  const revealThumbs = useCallback(() => {
    setThumbsVisible(true);
    if (!canHover) {
      scheduleTouchThumbsHide();
    }
  }, [canHover, scheduleTouchThumbsHide]);

  const hideThumbs = useCallback(() => {
    clearThumbsHideTimer();
    setThumbsVisible(false);
  }, [clearThumbsHideTimer]);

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
      clearThumbsHideTimer();
    };
  }, [clearThumbsHideTimer]);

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
    if (!thumbsOpen) {
      return;
    }

    thumbnailRefs.current[activeIndex]?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeIndex, reduceMotion, thumbsOpen]);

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

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    if (!canHover || event.pointerType !== "mouse") {
      return;
    }

    const nearBottom =
      window.innerHeight - event.clientY <= THUMB_REVEAL_ZONE_PX;
    setThumbsVisible(nearBottom);
  }

  function handlePointerLeave(): void {
    if (!canHover) {
      return;
    }

    setThumbsVisible(false);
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

    if (Math.abs(deltaX) > TAP_SLOP_PX || Math.abs(deltaY) > TAP_SLOP_PX) {
      return;
    }

    if (canHover) {
      return;
    }

    if (thumbsOpen) {
      hideThumbs();
      return;
    }

    revealThumbs();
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
      className="fixed inset-0 z-lightbox flex h-dvh w-full flex-col overflow-hidden"
      onKeyDown={handleDialogKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-overlay-lightbox backdrop-blur-xl"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: reduceMotion ? 0 : 0.32,
          ease: FINE_ART_EASE,
        }}
      />

      <div className="relative z-20 grid shrink-0 grid-cols-[auto_1fr_auto] items-start gap-3 px-4 py-2 sm:items-center sm:px-6 sm:py-2.5">
        <p className="whitespace-nowrap pt-1 text-xs tracking-wide text-text-muted sm:pt-0">
          {activeIndex + 1} / {photoCount}
        </p>
        <div className="mx-auto min-w-0 max-w-2xl text-center">
          <h2
            id={titleId}
            className="truncate text-sm font-medium leading-snug text-text-primary sm:text-base"
          >
            {photo.title}
          </h2>
          {caption.length > 0 ? (
            <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-text-secondary">
              {caption}
            </p>
          ) : null}
        </div>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-text-primary transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          aria-label="Close"
        >
          <X aria-hidden="true" className="size-6" />
        </button>
      </div>

      <button
        type="button"
        onClick={goToPrevious}
        className="fixed top-1/2 left-0.5 z-30 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-md text-text-primary transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary sm:left-2 sm:min-h-12 sm:min-w-12"
        aria-label="Previous photo"
      >
        <ChevronLeft aria-hidden="true" className="size-7 sm:size-8" />
      </button>
      <button
        type="button"
        onClick={goToNext}
        className="fixed top-1/2 right-0.5 z-30 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-md text-text-primary transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary sm:right-2 sm:min-h-12 sm:min-w-12"
        aria-label="Next photo"
      >
        <ChevronRight aria-hidden="true" className="size-7 sm:size-8" />
      </button>

      <div
        className="relative z-10 flex min-h-0 flex-1 cursor-pointer touch-none items-center justify-center overflow-hidden px-12 py-1.5 sm:px-16 sm:py-2"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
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
            className="relative z-10 flex h-full w-full max-h-full max-w-full items-center justify-center"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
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
              clipContent={false}
              className="flex h-full w-full max-h-full max-w-full items-center justify-center"
              imgClassName="lightbox-photo-frame h-auto max-h-full w-auto max-w-full object-contain"
              onReady={() => {
                setReadyPhotoId(photo.id);
              }}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {!canHover && !thumbsOpen ? (
        <button
          type="button"
          onClick={revealThumbs}
          className="fixed bottom-0 left-1/2 z-30 flex min-h-11 min-w-16 -translate-x-1/2 items-end justify-center pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          aria-label="Show thumbnails"
        >
          <span className="h-1.5 w-12 rounded-full bg-text-muted" />
        </button>
      ) : null}

      <div
        className={`fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pt-3 pb-3 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
          thumbsOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }`}
        onPointerEnter={() => {
          if (canHover) {
            setThumbsPinned(true);
          }
        }}
        onPointerLeave={() => {
          setThumbsPinned(false);
        }}
        onFocusCapture={() => {
          revealThumbs();
        }}
        onBlurCapture={(event) => {
          const nextTarget = event.relatedTarget;
          if (
            nextTarget instanceof Node &&
            event.currentTarget.contains(nextTarget)
          ) {
            return;
          }
          if (canHover) {
            setThumbsPinned(false);
          }
        }}
      >
        <div className="flex max-w-full justify-center gap-2 overflow-x-auto pb-1">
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
                  if (!canHover) {
                    scheduleTouchThumbsHide();
                  }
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
