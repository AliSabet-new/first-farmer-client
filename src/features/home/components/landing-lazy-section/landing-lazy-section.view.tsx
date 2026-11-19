"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type LandingLazySectionProps = {
  children: ReactNode;
  fallback: ReactNode;
  /** Start loading a bit before the section enters the viewport */
  rootMargin?: string;
  /** Optional intrinsic size hint for content-visibility */
  containIntrinsicHeight?: string;
};

/**
 * Defers mounting (and therefore data fetching) until near the viewport.
 * Shows `fallback` shimmer until then.
 */
export const LandingLazySection = ({
  children,
  fallback,
  rootMargin = "120px 0px",
  containIntrinsicHeight = "280px",
}: LandingLazySectionProps) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || visible) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin, visible]);

  const style: CSSProperties | undefined = visible
    ? undefined
    : {
        contentVisibility: "auto",
        containIntrinsicSize: `auto ${containIntrinsicHeight}`,
      };

  return (
    <div ref={ref} style={style}>
      {visible ? children : fallback}
    </div>
  );
};
