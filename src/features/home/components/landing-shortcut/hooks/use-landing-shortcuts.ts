import { LANDING_STORY_ITEMS } from "@/features/home/components/landing-shortcut/types";

/** Top three story shortcuts are static — no server round-trip. */
export const useLandingShortcuts = () => ({
  items: LANDING_STORY_ITEMS,
  storyItems: LANDING_STORY_ITEMS,
  gridItems: [] as typeof LANDING_STORY_ITEMS,
  isLoadingCounts: false,
  isLoading: false,
});
