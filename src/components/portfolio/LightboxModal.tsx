"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import type { PublicPhoto } from "@/components/portfolio/types";
import { FadeImage } from "@/components/ui/FadeImage";
import { FINE_ART_EASE } from "@/components/ui/MotionPrimitives";
import { Spinner } from "@/components/ui/Spinner";

interface LightboxModalProps {
  photos: PublicPhoto[];
  activeIndex: number;
  direction: -1 | 0 | 1;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
}

interface LightboxSlideCustom {
  direction: -1 | 0 | 1;
  reduceMotion: boolean;
}

const SWIPE_THRESHOLD_PX = 48;
const TAP_SLOP_PX = 8;
const THUMB_REVEAL_ZONE_PX = 110;
const TOUCH_THUMB_HIDE_MS = 3600;
const GALLERY_CONTROL_CLASS =
  "items-center justify-center rounded-full border border-gallery-control-border bg-gallery-control-fill text-text-primary backdrop-blur-md transition-[background-color,border-color,box-shadow,opacity] duration-300 ease-out hover:border-gallery-control-border-hover hover:bg-gallery-control-fill-hover hover:opacity-100 hover:shadow-gallery-control-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-accent";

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

function wrapIndex(index: number, length: number): number {
  return (index + length) % length;
}

const lightboxSlideVariants = {
  enter: ({ direction, reduceMotion }: LightboxSlideCustom) =>
    reduceMotion
      ? { opacity: 0, x: 0, scale: 1 }
      : { opacity: 0, x: direction * 28, scale: 0.992 },
  center: { opacity: 1, x: 0, scale: 1 },
  exit: ({ direction, reduceMotion }: LightboxSlideCustom) =>
    reduceMotion
      ? { opacity: 0, x: 0, scale: 1 }
      : { opacity: 0, x: direction * -28, scale: 0.992 },
};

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
  const loadedUrlsRef = useRef<Set<string>>(new Set());
  const reduceMotion = useReducedMotion();
  const [loadedUrls, setLoadedUrls] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [thumbsVisible, setThumbsVisible] = useState(false);
  const [thumbsPinned, setThumbsPinned] = useState(false);
  const canHover = useSyncExternalStore(
    subscribeHoverCapability,
    getHoverCapabilitySnapshot,
    getHoverCapabilityServerSnapshot,
  );

  const photo = photos[activeIndex];
  const photoCount = photos.length;
  const isCurrentLoaded = Boolean(photo && loadedUrls.has(photo.imageUrl));
  const caption = photo?.description?.trim() ?? "";
  const thumbsOpen = thumbsVisible || thumbsPinned;
  const slideCustom = useMemo<LightboxSlideCustom>(
    () => ({
      direction,
      reduceMotion: Boolean(reduceMotion),
    }),
    [direction, reduceMotion],
  );

  const markUrlLoaded = useCallback((url: string) => {
    if (loadedUrlsRef.current.has(url)) {
      return;
    }

    loadedUrlsRef.current.add(url);
    setLoadedUrls(new Set(loadedUrlsRef.current));
  }, []);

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
    const closeButtons = dialogRef.current?.querySelectorAll<HTMLButtonElement>(
      'button[aria-label="Close"]',
    );
    const visibleCloseButton = closeButtons
      ? [...closeButtons].find((button) => button.offsetParent !== null)
      : null;
    (visibleCloseButton ?? closeButtonRef.current)?.focus();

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
    if (photoCount === 0) {
      return;
    }

    const neighborIndexes = new Set<number>([
      wrapIndex(activeIndex + 1, photoCount),
      wrapIndex(activeIndex - 1, photoCount),
    ]);

    for (const index of neighborIndexes) {
      if (index === activeIndex) {
        continue;
      }

      const neighbor = photos[index];

      if (
        !neighbor ||
        loadedUrlsRef.current.has(neighbor.imageUrl)
      ) {
        continue;
      }

      const image = new window.Image();
      image.src = neighbor.imageUrl;
    }
  }, [activeIndex, photoCount, photos]);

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
      className="fixed inset-0 z-lightbox flex h-dvh w-full flex-col overflow-hidden md:h-dvh md:w-screen"
      onKeyDown={handleDialogKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <h2 id={titleId} className="sr-only">
        {photo.title}
      </h2>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden overflow-hidden select-none md:block"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={photo.id}
            className="absolute inset-0"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.32,
              ease: FINE_ART_EASE,
            }}
          >
            <div className="pointer-events-none absolute inset-0 scale-110 opacity-[0.14] blur-3xl select-none">
              <FadeImage
                src={photo.imageUrl}
                alt=""
                fill
                sizes="100vw"
                preload
                imgClassName="object-cover"
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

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

      <div className="relative z-20 grid shrink-0 grid-cols-[auto_1fr_auto] items-start gap-3 px-4 py-2 sm:items-center sm:px-6 sm:py-2.5 md:hidden">
        <p className="whitespace-nowrap pt-1 text-xs tracking-wide text-text-muted sm:pt-0">
          {activeIndex + 1} / {photoCount}
        </p>
        <div className="mx-auto min-w-0 max-w-2xl" />
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-text-primary transition-colors hover:text-public-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-accent"
          aria-label="Close"
        >
          <X aria-hidden="true" className="size-6" />
        </button>
      </div>

      <p className="fixed top-5 left-7 z-20 hidden whitespace-nowrap text-xs tracking-[0.18em] text-text-secondary tabular-nums md:block">
        {activeIndex + 1} / {photoCount}
      </p>
      <button
        type="button"
        onClick={onClose}
        className={`${GALLERY_CONTROL_CLASS} fixed top-4 right-6 z-20 hidden h-9 w-9 opacity-90 md:flex`}
        aria-label="Close"
      >
        <X aria-hidden="true" className="size-4" />
      </button>

      <button
        type="button"
        onClick={goToPrevious}
        className={`${GALLERY_CONTROL_CLASS} fixed top-1/2 left-6 z-30 hidden h-11 w-11 -translate-y-1/2 opacity-90 md:flex`}
        aria-label="Previous photo"
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
      </button>
      <button
        type="button"
        onClick={goToNext}
        className={`${GALLERY_CONTROL_CLASS} fixed top-1/2 right-6 z-30 hidden h-11 w-11 -translate-y-1/2 opacity-90 md:flex`}
        aria-label="Next photo"
      >
        <ChevronRight aria-hidden="true" className="size-5" />
      </button>

      <div
        className="relative z-10 flex min-h-0 flex-1 cursor-pointer touch-none items-center justify-center overflow-hidden px-0 py-1.5 sm:py-2 md:relative md:flex md:min-h-0 md:flex-1 md:items-center md:justify-center md:px-24 md:pt-3.5 md:pb-1.5"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {!isCurrentLoaded ? (
          <div className="pointer-events-none absolute inset-0 z-0 hidden items-center justify-center md:flex">
            <Spinner label="Loading photograph" />
          </div>
        ) : null}

        <AnimatePresence mode="popLayout" custom={slideCustom} initial={false}>
          <motion.div
            key={photo.id}
            custom={slideCustom}
            variants={lightboxSlideVariants}
            className="relative z-10 box-border flex max-h-full min-h-0 w-full max-w-full flex-col items-center justify-center md:h-full md:max-h-full"
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: reduceMotion ? 0.12 : 0.32,
              ease: FINE_ART_EASE,
            }}
          >
            <div
              className={`relative box-border flex w-full max-h-full max-w-full shrink items-center justify-center md:h-full md:min-h-0 ${
                isCurrentLoaded ? "min-h-0" : "min-h-[240px] md:min-h-0"
              }`}
            >
              {!isCurrentLoaded ? (
                <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center md:hidden">
                  <Spinner label="Loading photograph" />
                </div>
              ) : null}
              <FadeImage
                src={photo.imageUrl}
                alt={photo.title}
                width={photo.width}
                height={photo.height}
                sizes="100vw"
                preload
                clipContent={false}
                className="box-border flex h-auto max-h-full w-full max-w-full items-center justify-center md:h-full md:[&>span]:h-full"
                imgClassName="lightbox-photo-frame box-border h-auto max-h-[min(100%,calc(100dvh-12rem))] w-auto max-w-full max-md:border-x-0 object-contain md:h-auto md:max-h-full md:min-h-0 md:w-auto md:max-w-full"
                onReady={() => {
                  markUrlLoaded(photo.imageUrl);
                }}
              />
            </div>
            <div className="mt-3.5 w-full max-w-full shrink-0 px-4 pb-8 text-center md:hidden">
              <h2 className="text-sm font-medium leading-snug text-text-primary">
                {photo.title}
              </h2>
              {caption.length > 0 ? (
                <p className="mt-1 text-xs leading-snug text-text-secondary">
                  {caption}
                </p>
              ) : null}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative z-20 hidden shrink-0 items-center justify-center md:flex md:h-[70px] md:shrink-0 md:items-center md:justify-center md:px-16 md:pt-1 md:pb-3">
        <div
          className={`relative grid w-full max-w-3xl transition-opacity duration-300 ease-out motion-reduce:transition-none ${
            thumbsOpen ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <AnimatePresence initial={false}>
            <motion.p
              key={photo.id}
              className="col-start-1 row-start-1 line-clamp-2 max-w-3xl text-center leading-relaxed"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.32,
                ease: FINE_ART_EASE,
              }}
            >
              <span className="text-sm font-medium tracking-wide text-gallery-plaque-title">
                {photo.title}
              </span>
              {caption.length > 0 ? (
                <>
                  <span className="mx-2.5 text-gallery-plaque-separator">—</span>
                  <span className="text-[13.5px] font-light text-gallery-plaque-description">
                    {caption}
                  </span>
                </>
              ) : null}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {!canHover && !thumbsOpen ? (
        <button
          type="button"
          onClick={revealThumbs}
          className="fixed bottom-0 left-1/2 z-30 flex min-h-11 min-w-16 -translate-x-1/2 items-end justify-center pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-accent"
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
                className={`shrink-0 rounded-sm p-1 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-accent ${
                  isActive
                    ? "border border-public-accent opacity-100"
                    : "border border-transparent opacity-55 hover:opacity-90"
                }`}
              >
                <FadeImage
                  src={item.imageUrl}
                  alt=""
                  width={item.width}
                  height={item.height}
                  sizes="96px"
                  showSpinner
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
