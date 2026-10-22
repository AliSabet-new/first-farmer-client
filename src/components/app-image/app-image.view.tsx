"use client";

import NextImage, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

export type AppImageProps = ImageProps & {
  /**
   * Mark as above-the-fold / LCP candidate.
   * Sets `priority`, `loading="eager"`, and `fetchPriority="high"`.
   */
  aboveFold?: boolean;
  /**
   * Shown when the primary `src` fails to load (404, network error, etc.).
   * Ignored when missing or when it equals the current `src`.
   */
  fallbackSrc?: ImageProps["src"];
};

const srcKey = (value: ImageProps["src"] | undefined) => {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && "src" in value) return String(value.src);
  return String(value);
};

/**
 * Project-wide Next.js Image wrapper.
 * Always pairs `priority` / `aboveFold` with `loading="eager"` (LCP guidance).
 * Optional `fallbackSrc` swaps in a placeholder after a load error.
 */
export const AppImage = ({
  aboveFold = false,
  priority = false,
  loading,
  fetchPriority,
  fallbackSrc,
  src,
  onError,
  ...props
}: AppImageProps) => {
  const isPriority = Boolean(priority || aboveFold);
  const resolvedLoading: NonNullable<ImageProps["loading"]> = isPriority
    ? "eager"
    : (loading ?? "lazy");

  const [currentSrc, setCurrentSrc] = useState(src);
  const failedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    setCurrentSrc(src);
    failedKeyRef.current = null;
  }, [src]);

  return (
    <NextImage
      {...props}
      src={currentSrc}
      priority={isPriority}
      loading={resolvedLoading}
      fetchPriority={isPriority ? "high" : fetchPriority}
      onError={(event) => {
        const primaryKey = srcKey(src);
        const fallbackKey = srcKey(fallbackSrc);
        const canFallback =
          Boolean(fallbackSrc) &&
          fallbackKey.length > 0 &&
          fallbackKey !== srcKey(currentSrc) &&
          failedKeyRef.current !== primaryKey;

        if (canFallback && fallbackSrc) {
          failedKeyRef.current = primaryKey;
          setCurrentSrc(fallbackSrc);
        }

        onError?.(event);
      }}
    />
  );
};

/** Drop-in alias so call sites can keep using `<Image />`. */
export { AppImage as Image };
