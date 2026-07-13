import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";

export type ShortcutItemProps = {
  item: LandingShortcutItem;
  showCount?: boolean;
  isLoadingCount?: boolean;
  /** Quiet grid style: smaller icon, title under the circle */
  variant?: "default" | "minimal";
};
