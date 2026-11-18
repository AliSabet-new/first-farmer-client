import { LandingHomeSkeleton } from "@/features/home/components/landing-home-skeleton";

/**
 * Soft navigations to `/` (and sibling segment loads under this layout slot)
 * show a home-shaped skeleton immediately so the transition is interruptible.
 */
export default function Loading() {
  return <LandingHomeSkeleton />;
}
