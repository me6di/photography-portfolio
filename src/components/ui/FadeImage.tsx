"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface FadeImageBaseProps {
  src: string;
  alt: string;
  sizes?: string;
  preload?: boolean;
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

export function FadeImage(props: FadeImageProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const {
    src,
    alt,
    sizes,
    preload = false,
    className,
    imgClassName,
    onReady,
  } = props;
  const loaded = loadedSrc === src;

  useEffect(() => {
    const node = imageRef.current;

    if (!node?.complete) {
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      setLoadedSrc(src);
      onReady?.();
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [onReady, src]);

  function markLoaded(): void {
    setLoadedSrc(src);
    onReady?.();
  }

  const imageClassName = `transition-opacity duration-700 ease-out ${
    loaded ? "opacity-100" : "opacity-0"
  } ${imgClassName ?? ""}`;

  return (
    <span
      className={`relative overflow-hidden ${
        props.fill ? "block h-full w-full" : "inline-flex max-w-full items-center justify-center"
      } ${className ?? ""}`}
    >
      <span
        aria-hidden="true"
        className={`image-shimmer absolute inset-0 transition-opacity duration-500 ${
          loaded ? "opacity-0" : "opacity-100"
        }`}
      />
      {props.fill ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          ref={imageRef}
          onLoad={markLoaded}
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
          ref={imageRef}
          onLoad={markLoaded}
          className={imageClassName}
        />
      )}
    </span>
  );
}
