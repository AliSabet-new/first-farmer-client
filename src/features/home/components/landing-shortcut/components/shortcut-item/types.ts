import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";

export type ShortcutItemProps = {
  item: LandingShortcutItem;
  showCount?: boolean;
  isLoadingCount?: boolean;
};
