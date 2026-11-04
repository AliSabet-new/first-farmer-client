"use client";

import { cn } from "@/lib/utils";
import { LANDING_BANNER_UPLOAD } from "@/features/home/components/landing-banner/landing-banner.constants";

type LandingPulseProps = {
  className?: string;
  delayMs?: number;
  rounded?: "none" | "md" | "lg" | "xl" | "full";
};

const roundedMap = {
  none: "rounded-none",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
} as const;

/** Shimmer block for landing skeletons */
export const LandingPulse = ({
  className,
  delayMs = 0,
  rounded = "xl",
}: LandingPulseProps) => {
  return (
    <div
      aria-hidden
      className={cn(
        "relative overflow-hidden bg-[#e5eaf0]",
        roundedMap[rounded],
        className,
      )}
    >
      <div
        className="absolute inset-0 -translate-x-full animate-[shimmer_1.35s_ease-in-out_infinite] bg-linear-to-r from-transparent via-white/75 to-transparent"
        style={{ animationDelay: `${delayMs}ms` }}
      />
    </div>
  );
};

export const LandingStoriesShimmer = () => (
  <div className="flex w-full items-center gap-2 py-1 ps-1" aria-hidden>
    <div className="flex shrink-0 items-start gap-2.5">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="flex w-[4.25rem] flex-col items-center gap-1"
        >
          <LandingPulse
            rounded="full"
            className="size-[3.7rem]"
            delayMs={index * 90}
          />
          <LandingPulse
            className="h-2.5 w-12"
            rounded="full"
            delayMs={index * 90 + 40}
          />
        </div>
      ))}
    </div>
    <div className="flex max-w-[8.5rem] shrink-0 flex-col items-start gap-1.5">
      <LandingPulse className="h-3 w-28" rounded="full" delayMs={280} />
      <LandingPulse className="h-3 w-24" rounded="full" delayMs={320} />
    </div>
  </div>
);

export const LandingBannerShimmer = () => (
  <section className="mx-auto w-full max-w-md overflow-hidden" aria-hidden>
    <div
      className="relative w-full overflow-hidden bg-[#dfe6eb]"
      style={{ aspectRatio: LANDING_BANNER_UPLOAD.aspectRatio }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/static-banners/banner-shimmer.webp"
        alt=""
        width={800}
        height={400}
        decoding="async"
        className="absolute inset-0 size-full object-cover object-center"
      />
      <div
        className="pointer-events-none absolute inset-0 -translate-x-full animate-[shimmer_1.35s_ease-in-out_infinite] bg-linear-to-r from-transparent via-white/45 to-transparent"
        aria-hidden
      />
    </div>
  </section>
);

export const LandingServicesShimmer = () => (
  <section className="mx-auto w-full max-w-md" aria-hidden>
    <div className="grid grid-cols-4 justify-items-center gap-x-2 gap-y-3.5 px-4 py-3">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="flex w-full max-w-16 flex-col items-center gap-1.5"
        >
          <LandingPulse
            rounded="full"
            className="size-[3.35rem]"
            delayMs={index * 55}
          />
          <LandingPulse
            className="h-2.5 w-12"
            rounded="full"
            delayMs={index * 55 + 30}
          />
        </div>
      ))}
    </div>
  </section>
);

export const LandingSectionHeaderShimmer = () => (
  <div className="flex items-center justify-between gap-3 px-3" aria-hidden>
    <div className="flex items-center gap-2">
      <LandingPulse className="h-3.5 w-[3px]" rounded="full" />
      <LandingPulse className="h-3.5 w-28" rounded="full" delayMs={40} />
    </div>
    <LandingPulse className="h-3 w-16" rounded="full" delayMs={80} />
  </div>
);

type CarouselShimmerProps = {
  count?: number;
  withMeta?: boolean;
  withPrice?: boolean;
};

export const LandingCarouselShimmer = ({
  count = 2,
  withMeta = true,
  withPrice = true,
}: CarouselShimmerProps) => (
  <section className="mx-auto w-full max-w-md py-3" aria-hidden>
    <LandingSectionHeaderShimmer />
    <div className="mt-3 flex gap-3 overflow-hidden px-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="w-[82%] shrink-0 overflow-hidden rounded-xl ring-1 ring-border/50"
        >
          <LandingPulse
            className="aspect-[2.25/1] w-full"
            rounded="none"
            delayMs={index * 80}
          />
          <div className="space-y-2 px-3 py-2.5">
            <LandingPulse
              className="h-3.5 w-[80%]"
              rounded="full"
              delayMs={index * 80 + 40}
            />
            {withMeta ? (
              <LandingPulse
                className="h-2.5 w-[40%]"
                rounded="full"
                delayMs={index * 80 + 70}
              />
            ) : null}
            {withPrice ? (
              <div className="border-t border-border/40 pt-2">
                <LandingPulse
                  className="h-4 w-28"
                  rounded="full"
                  delayMs={index * 80 + 100}
                />
              </div>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  </section>
);

export const LandingHotSearchesShimmer = () => (
  <section className="mx-auto w-full max-w-md py-3" aria-hidden>
    <LandingSectionHeaderShimmer />
    <div className="mt-3 flex gap-2.5 overflow-hidden px-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="w-[42%] shrink-0 overflow-hidden rounded-2xl border border-gray-200 bg-white"
        >
          <LandingPulse
            className="aspect-square w-full"
            rounded="none"
            delayMs={index * 80}
          />
          <div className="space-y-1.5 px-2 py-2">
            <LandingPulse
              className="h-2.5 w-[85%]"
              rounded="md"
              delayMs={index * 80 + 30}
            />
            <LandingPulse
              className="h-2 w-[50%]"
              rounded="md"
              delayMs={index * 80 + 50}
            />
          </div>
        </div>
      ))}
    </div>
  </section>
);

export const LandingMarketPricesShimmer = () => (
  <section className="mx-auto w-full max-w-md py-3" aria-hidden>
    <LandingSectionHeaderShimmer />
    <div className="mt-3 flex gap-3 overflow-hidden px-3">
      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={index}
          className="w-[78%] shrink-0 rounded-2xl p-3 ring-1 ring-border/60"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <LandingPulse
                rounded="full"
                className="size-11"
                delayMs={index * 70}
              />
              <div className="space-y-1.5">
                <LandingPulse
                  className="h-3.5 w-24"
                  rounded="full"
                  delayMs={index * 70 + 30}
                />
                <LandingPulse
                  className="h-2.5 w-20"
                  rounded="full"
                  delayMs={index * 70 + 50}
                />
              </div>
            </div>
            <LandingPulse
              className="h-5 w-14"
              rounded="full"
              delayMs={index * 70 + 40}
            />
          </div>
          <div className="mt-3 flex items-end justify-between border-t border-border/50 pt-2.5">
            <LandingPulse
              className="h-2.5 w-16"
              rounded="full"
              delayMs={index * 70 + 80}
            />
            <LandingPulse
              className="h-4 w-24"
              rounded="full"
              delayMs={index * 70 + 100}
            />
          </div>
        </div>
      ))}
    </div>
  </section>
);

export const LandingNewestSuppliersShimmer = () => (
  <section className="mx-auto w-full max-w-md py-3" aria-hidden>
    <LandingSectionHeaderShimmer />
    <div className="mt-3 flex gap-3 overflow-hidden px-3">
      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={index}
          className="w-[88%] shrink-0 rounded-[1.35rem] border border-border/70 bg-white p-3"
        >
          <div className="flex items-center gap-2">
            <LandingPulse
              rounded="xl"
              className="size-12"
              delayMs={index * 80}
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <LandingPulse
                className="h-3 w-28"
                rounded="full"
                delayMs={index * 80 + 30}
              />
              <LandingPulse
                className="h-2.5 w-16"
                rounded="full"
                delayMs={index * 80 + 50}
              />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2.5 rounded-2xl bg-emerald-50/50 p-1.5">
            <LandingPulse
              className="h-[6.75rem] w-16 shrink-0"
              rounded="xl"
              delayMs={index * 80 + 40}
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <LandingPulse
                className="h-3 w-24"
                rounded="full"
                delayMs={index * 80 + 60}
              />
              <LandingPulse
                className="h-3 w-16"
                rounded="full"
                delayMs={index * 80 + 80}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  </section>
);

export const LandingNewsShimmer = () => (
  <section className="mx-auto w-full max-w-md py-3" aria-hidden>
    <LandingSectionHeaderShimmer />
    <div className="mt-2 overflow-hidden border-y border-border/60 bg-muted/20 py-2.5">
      <div className="flex items-center gap-4 px-3">
        <LandingPulse className="h-3 w-40" rounded="full" delayMs={0} />
        <LandingPulse className="size-1" rounded="full" delayMs={40} />
        <LandingPulse className="h-3 w-32" rounded="full" delayMs={80} />
        <LandingPulse className="size-1" rounded="full" delayMs={100} />
        <LandingPulse className="h-3 w-36" rounded="full" delayMs={120} />
      </div>
    </div>
  </section>
);
