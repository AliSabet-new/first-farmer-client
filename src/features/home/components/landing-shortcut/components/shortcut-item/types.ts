import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";

export type ShortcutItemProps = {
  item: LandingShortcutItem;
  showCount?: boolean;
  isLoadingCount?: boolean;
  /** Prefetch icon when above the fold (LCP). */
  priority?: boolean;
  /** Quiet circle grid, or square tile cards (3-up home services) */
  variant?: "default" | "minimal" | "tile";
  /** Soft green wash used by the map and knowledge tiles. */
  tone?: "plain" | "knowledge";
  disable?: boolean;
  onSelect?: () => void;
};
