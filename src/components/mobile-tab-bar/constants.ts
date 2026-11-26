/** Shared layout tokens for the bottom nav (MobileTabBar + BottomNavigationPlus) */

/** Spacer that reserves room at the bottom of scroll containers for the fixed bar. */
export const BOTTOM_NAV_RESERVE_CLASS = "h-16";

/** Fixed wrapper stuck to the bottom edge, centered to the app width. */
export const BOTTOM_NAV_WRAPPER_CLASS =
  "fixed inset-x-0 bottom-0 mx-auto pb-[env(safe-area-inset-bottom,0px)]";

/** The bottom bar surface (light). */
export const BOTTOM_NAV_BAR_CLASS =
  "flex h-14 w-full items-stretch border border-b-0 border-primary/15 bg-white/90 backdrop-blur-lg";

/** The bottom bar surface (dark) — matches podcast / video chrome. */
export const BOTTOM_NAV_BAR_DARK_CLASS =
  "flex h-14 w-full items-stretch border-t border-[#273c2d]/70 bg-[#0d130f]/95 backdrop-blur-lg";

/** Accent color for the primary (create) action. */
export const BOTTOM_NAV_ACCENT_COLOR = "#15803d";
