import {
  LandingBannerShimmer,
  LandingServicesShimmer,
  LandingStoriesShimmer,
} from "@/features/home/components/landing-shimmers";

/**
 * Home-shaped fallback for soft nav to `/` and for the bootstrap Suspense
 * boundary. Header/tab chrome render outside this skeleton on the home RSC.
 */
export const LandingHomeSkeleton = ({
  includeChromeSpacers: _includeChromeSpacers = true,
}: {
  /** Kept for call-site clarity; header/tab spacers live outside this tree on `/`. */
  includeChromeSpacers?: boolean;
}) => (
  <main
    className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-1 pt-14 pb-16"
    aria-busy
    aria-label="در حال بارگذاری صفحه اصلی"
  >
    <LandingStoriesShimmer />
    <LandingBannerShimmer />
    <LandingServicesShimmer />
  </main>
);
