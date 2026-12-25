"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

interface FadeImageBaseProps {
  src: string;
  alt: string;
  sizes?: string;
  preload?: boolean;
  loading?: "eager" | "lazy";
  clipContent?: boolean;
  className?: string;
  imgClassName?: string;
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

const loadedImageSrcs = new Set<string>();

function isImageReady(node: HTMLImageElement | null): boolean {
  return Boolean(node?.complete && node.naturalWidth > 0);
}

export function hasLoadedImage(src: string): boolean {
  return loadedImageSrcs.has(src);
}

export function FadeImage(props: FadeImageProps) {
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const {
    src,
    alt,
    sizes,
    preload = false,
    loading,
    clipContent = true,
    className,
    imgClassName,
    onReady,
  } = props;
  const loaded = loadedSrc === src;

  const markReady = useCallback((): void => {
    loadedImageSrcs.add(src);
    setLoadedSrc(src);
    onReady?.();
  }, [onReady, src]);

  const syncFromNode = useCallback(
    (node: HTMLImageElement | null): void => {
      if (isImageReady(node) || loadedImageSrcs.has(src)) {
        markReady();
      }
    },
    [markReady, src],
  );

  const setImageRef = useCallback(
    (node: HTMLImageElement | null): void => {
      imageRef.current = node;
      syncFromNode(node);
    },
    [syncFromNode],
  );

  useEffect(() => {
    syncFromNode(imageRef.current);
  }, [src, syncFromNode]);

  const imageClassName = `relative z-[1] opacity-100 ${imgClassName ?? ""}`;

  return (
    <span
      className={`relative ${clipContent ? "overflow-hidden" : "overflow-visible"} ${
        props.fill
          ? "block h-full w-full"
          : "inline-flex max-h-full max-w-full items-center justify-center"
      } ${className ?? ""}`}
    >
      {loaded ? null : (
        <span
          aria-hidden="true"
          className="image-shimmer pointer-events-none absolute inset-0 z-0"
        />
      )}
      {props.fill ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          loading={loading}
          ref={setImageRef}
          onLoad={markReady}
          onError={markReady}
          className={imageClassName}
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          width={props.width}
          height={props.height}
          sizes={sizes}
          preload={preload}
          loading={loading}
          ref={setImageRef}
          onLoad={markReady}
          onError={markReady}
          className={imageClassName}
        />
      )}
    </span>
  );
}
