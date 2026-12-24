"use client";

import { useEffect, useState } from "react";
import { Image } from "@/components/app-image";

import { cn } from "@/lib/utils";

type BlogCoverProps = {
  src?: string | null;
  alt?: string;
  sizes: string;
  aboveFold?: boolean;
  className?: string;
};

export const BlogCover = ({
  src,
  alt = "",
  sizes,
  aboveFold = false,
  className,
}: BlogCoverProps) => {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={cn(
          "absolute inset-0 bg-linear-to-br from-newreezGreen to-primary",
          className,
        )}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      aboveFold={aboveFold}
      className={cn("object-cover", className)}
      onError={() => setFailed(true)}
    />
  );
};
