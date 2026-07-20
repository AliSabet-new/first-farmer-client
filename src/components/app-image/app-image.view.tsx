import NextImage, { type ImageProps } from "next/image";

export type AppImageProps = ImageProps & {
  /**
   * Mark as above-the-fold / LCP candidate.
   * Sets `priority`, `loading="eager"`, and `fetchPriority="high"`.
   */
  aboveFold?: boolean;
};

/**
 * Project-wide Next.js Image wrapper.
 * Always pairs `priority` / `aboveFold` with `loading="eager"` (LCP guidance).
 */
export const AppImage = ({
  aboveFold = false,
  priority = false,
  loading,
  fetchPriority,
  ...props
}: AppImageProps) => {
  const isPriority = Boolean(priority || aboveFold);
  const resolvedLoading: NonNullable<ImageProps["loading"]> = isPriority
    ? "eager"
    : (loading ?? "lazy");

  return (
    <NextImage
      {...props}
      priority={isPriority}
      loading={resolvedLoading}
      fetchPriority={isPriority ? "high" : fetchPriority}
    />
  );
};

/** Drop-in alias so call sites can keep using `<Image />`. */
export { AppImage as Image };
