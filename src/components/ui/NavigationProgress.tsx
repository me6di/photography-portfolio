"use client";

import { useReducedMotion } from "framer-motion";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

const START_PROGRESS = 14;
const TRICKLE_CAP = 85;
const COMPLETE_HOLD_MS = 160;
const FADE_MS = 280;
const STUCK_TIMEOUT_MS = 10000;
const TRICKLE_INTERVAL_MS = 180;

function isModifiedClick(event: MouseEvent): boolean {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

function findAnchor(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) {
    return null;
  }

  const anchor = target.closest("a");
  return anchor instanceof HTMLAnchorElement ? anchor : null;
}

function shouldTrackAnchor(anchor: HTMLAnchorElement): boolean {
  if (anchor.target && anchor.target !== "_self") {
    return false;
  }

  if (anchor.hasAttribute("download")) {
    return false;
  }

  const href = anchor.getAttribute("href");

  if (!href || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return false;
  }

  let nextUrl: URL;

  try {
    nextUrl = new URL(anchor.href, window.location.href);
  } catch {
    return false;
  }

  if (nextUrl.origin !== window.location.origin) {
    return false;
  }

  return (
    nextUrl.pathname !== window.location.pathname ||
    nextUrl.search !== window.location.search
  );
}

function NavigationProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const reduceMotion = useReducedMotion();
  const search = searchParams.toString();
  const routeKey = `${pathname}?${search}`;
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);
  const navigatingRef = useRef(false);
  const routeKeyRef = useRef(routeKey);
  const trickleTimerRef = useRef<number | null>(null);
  const completeTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const stuckTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (trickleTimerRef.current !== null) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (completeTimerRef.current !== null) {
      window.clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (stuckTimerRef.current !== null) {
      window.clearTimeout(stuckTimerRef.current);
      stuckTimerRef.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    if (!navigatingRef.current) {
      return;
    }

    navigatingRef.current = false;
    if (trickleTimerRef.current !== null) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (stuckTimerRef.current !== null) {
      window.clearTimeout(stuckTimerRef.current);
      stuckTimerRef.current = null;
    }

    setProgress(100);
    setFading(false);
    setVisible(true);

    completeTimerRef.current = window.setTimeout(() => {
      setFading(true);
      fadeTimerRef.current = window.setTimeout(() => {
        setVisible(false);
        setProgress(0);
        setFading(false);
        fadeTimerRef.current = null;
      }, reduceMotion ? 0 : FADE_MS);
      completeTimerRef.current = null;
    }, reduceMotion ? 0 : COMPLETE_HOLD_MS);
  }, [reduceMotion]);

  const start = useCallback(() => {
    clearTimers();
    navigatingRef.current = true;
    setFading(false);
    setVisible(true);
    setProgress(reduceMotion ? TRICKLE_CAP : START_PROGRESS);

    if (!reduceMotion) {
      trickleTimerRef.current = window.setInterval(() => {
        setProgress((current) => {
          if (current >= TRICKLE_CAP) {
            return current;
          }

          const next = current + (TRICKLE_CAP - current) * 0.14;
          return Math.min(TRICKLE_CAP, next);
        });
      }, TRICKLE_INTERVAL_MS);
    }

    stuckTimerRef.current = window.setTimeout(() => {
      finish();
    }, STUCK_TIMEOUT_MS);
  }, [clearTimers, finish, reduceMotion]);

  useEffect(() => {
    function handleClick(event: MouseEvent): void {
      if (event.defaultPrevented || isModifiedClick(event)) {
        return;
      }

      const anchor = findAnchor(event.target);

      if (!anchor || !shouldTrackAnchor(anchor)) {
        return;
      }

      start();
    }

    function handlePopState(): void {
      start();
    }

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", handlePopState);
      clearTimers();
    };
  }, [clearTimers, start]);

  useEffect(() => {
    if (routeKeyRef.current === routeKey) {
      return;
    }

    routeKeyRef.current = routeKey;

    if (navigatingRef.current) {
      finish();
    }
  }, [finish, routeKey]);

  if (!visible) {
    return null;
  }

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden transition-opacity ease-out ${
        fading ? "opacity-0" : "opacity-100"
      } ${reduceMotion ? "duration-0" : "duration-300"}`}
      role="progressbar"
      aria-hidden={fading}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
    >
      <div className="navigation-progress-track absolute inset-0" />
      <div
        className={`navigation-progress-bar relative h-full origin-left ${
          reduceMotion ? "" : "transition-[width] duration-200 ease-out"
        }`}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  );
}
