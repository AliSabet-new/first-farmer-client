"use client";

import { cn } from "@/lib/utils";

export const LANDING_BANNER_PLACEHOLDER_SRC =
  "/static-banners/banner-shimmer.webp";

type LandingBannerPlaceholderProps = {
  className?: string;
  /** Soft loading motion — turn off once the real banner has painted. */
  animate?: boolean;
};

/**
 * Branded banner shell: soft farm greens + wordmark art + light sweep.
 * Uses the existing banner-shimmer.webp as the centered brand mark.
 */
export const LandingBannerPlaceholder = ({
  className,
  animate = true,
}: LandingBannerPlaceholderProps) => (
  <div
    className={cn(
      "absolute inset-0 overflow-hidden",
      animate && "banner-placeholder-alive",
      className,
    )}
    aria-hidden
  >
    {/* Base wash */}
    <div className="absolute inset-0 bg-[linear-gradient(145deg,#edf7f1_0%,#f7faf8_42%,#e8f0eb_100%)]" />

    {/* Soft brand orbs */}
    <div className="absolute -left-[18%] -top-[35%] size-[70%] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.22)_0%,transparent_68%)]" />
    <div className="absolute -bottom-[40%] -right-[12%] size-[75%] rounded-full bg-[radial-gradient(circle,rgba(132,204,22,0.16)_0%,transparent_70%)]" />
    <div className="absolute left-1/2 top-1/2 size-[55%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.7)_0%,transparent_72%)]" />

    {/* Kept placeholder art — wordmark as brand centerpiece */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src={LANDING_BANNER_PLACEHOLDER_SRC}
      alt=""
      width={800}
      height={400}
      decoding="async"
      fetchPriority="high"
      className={cn(
        "absolute inset-0 size-full object-cover object-center opacity-[0.55] mix-blend-multiply",
        animate && "banner-placeholder-mark",
      )}
    />

    {/* Glass sheen + moving light */}
    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-emerald-900/5 via-transparent to-white/25" />
    {animate ? (
      <>
        <div className="banner-placeholder-sweep pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-linear-to-r from-transparent via-white/65 to-transparent" />
        <div className="banner-placeholder-sweep-slow pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 skew-x-12 bg-linear-to-r from-transparent via-emerald-100/40 to-transparent" />
      </>
    ) : null}
  </div>
);
