"use client";

import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Spinner } from "@/components/ui/Spinner";

interface FadeImageBaseProps {
  src: string;
  alt: string;
  sizes?: string;
  preload?: boolean;
  loading?: "eager" | "lazy";
  clipContent?: boolean;
  className?: string;
  imgClassName?: string;
  showSpinner?: boolean;
  spinnerTone?: "public" | "admin";
  onReady?: () => void;
}

interface FadeImageFillProps extends FadeImageBaseProps {
  fill: true;
  width?: never;
  height?: never;
}

interface FadeImageSizedProps extends FadeImageBaseProps {
  fill?: false;
  width: number;
  height: number;
}

export type FadeImageProps = FadeImageFillProps | FadeImageSizedProps;

interface ImageStatus {
  src: string;
  loaded: boolean;
  errored: boolean;
  instant: boolean;
}

function isImageReady(node: HTMLImageElement | null): boolean {
  return Boolean(node?.complete && node.naturalWidth > 0);
}

function createStatus(src: string): ImageStatus {
  return {
    src,
    loaded: false,
    errored: false,
    instant: false,
  };
}

export function FadeImage(props: FadeImageProps) {
  const imageRef = useRef<HTMLImageElement | null>(null);
  const reduceMotion = useReducedMotion();
  const {
    src,
    alt,
    sizes,
    preload = false,
    loading,
    clipContent = true,
    className,
    imgClassName,
    showSpinner = false,
    spinnerTone = "public",
    onReady,
  } = props;
  const [status, setStatus] = useState<ImageStatus>(() => createStatus(src));

  if (status.src !== src) {
    setStatus(createStatus(src));
  }

  const loaded = status.src === src && status.loaded;
  const errored = status.src === src && status.errored;
  const instant = status.src === src && status.instant;
  const showPlaceholder = !loaded && !errored;

  const markReady = useCallback(
    (fromCache = false): void => {
      setStatus({ src, loaded: true, errored: false, instant: fromCache });
      onReady?.();
    },
    [onReady, src],
  );

  const markErrored = useCallback((): void => {
    setStatus({ src, loaded: false, errored: true, instant: false });
  }, [src]);

  const syncFromNode = useCallback(
    (node: HTMLImageElement | null): void => {
      if (!node) {
        return;
      }

      if (isImageReady(node)) {
        markReady(true);
        return;
      }

      if (node.complete && node.naturalWidth === 0) {
        markErrored();
      }
    },
    [markErrored, markReady],
  );

  const setImageRef = useCallback(
    (node: HTMLImageElement | null): void => {
      imageRef.current = node;
      syncFromNode(node);
    },
    [syncFromNode],
  );

  useLayoutEffect(() => {
    syncFromNode(imageRef.current);
  }, [src, syncFromNode]);

  const fadeClass = reduceMotion
    ? loaded
      ? "opacity-100"
      : "opacity-0"
    : loaded
      ? "scale-100 opacity-100"
      : "scale-[1.01] opacity-0";
  const transitionClass =
    reduceMotion || instant
      ? "transition-none"
      : "transition-[opacity,transform] duration-400 ease-out";
  const frameClassName = `relative z-[1] ${fadeClass} ${transitionClass} ${
    props.fill
      ? "block h-full w-full"
      : "inline-flex max-h-full max-w-full items-center justify-center"
  }`;
  const imageClassName = imgClassName ?? "";

  return (
    <span
      className={`relative ${clipContent ? "overflow-hidden" : "overflow-visible"} ${
        props.fill
          ? "block h-full w-full"
          : "inline-flex max-h-full max-w-full items-center justify-center"
      } ${className ?? ""}`}
    >
      {showPlaceholder ? (
        <span
          aria-hidden="true"
          className="gallery-shimmer pointer-events-none absolute inset-0 z-0"
        >
          {showSpinner ? (
            <span className="absolute inset-0 flex items-center justify-center">
              <Spinner tone={spinnerTone} size="sm" />
            </span>
          ) : null}
        </span>
      ) : null}
      {errored ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-bg-surface"
        />
      ) : null}
      <span className={frameClassName}>
        {props.fill ? (
          <Image
            key={src}
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            preload={preload}
            loading={loading}
            ref={setImageRef}
            onLoad={() => {
              markReady(false);
            }}
            onError={markErrored}
            className={imageClassName}
          />
        ) : (
          <Image
            key={src}
            src={src}
            alt={alt}
            width={props.width}
            height={props.height}
            sizes={sizes}
            preload={preload}
            loading={loading}
            ref={setImageRef}
            onLoad={() => {
              markReady(false);
            }}
            onError={markErrored}
            className={imageClassName}
          />
        )}
      </span>
    </span>
  );
}
