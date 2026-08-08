import { LANDING_SECOND_SECTION_ITEMS } from "@/features/home/components/landing-shortcut/types";
import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";

/** Client-side services grid — shared by home landing and /services page. */
export const resolveLandingServiceItems = (): LandingShortcutItem[] =>
  LANDING_SECOND_SECTION_ITEMS;
