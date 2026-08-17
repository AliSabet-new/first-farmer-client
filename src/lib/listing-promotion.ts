export const PROMOTION_TIER = {
  NONE: 0,
  UPGRADE: 1,
  DISCOUNT: 2,
  QUICK_SALE: 3,
  SPECIAL_SALE: 4,
} as const;

/** Pin window: upgrade = 24h, quick sale = 48h. */
export const PROMOTION_PIN_HOURS = {
  UPGRADE: 24,
  QUICK_SALE: 48,
} as const;

export const isPromotionPinActive = (until?: string | null, now = Date.now()): boolean => {
  if (!until) return false;
  const time = new Date(until).getTime();
  return Number.isFinite(time) && time > now;
};

export type PromotionBadgeTone = "upgrade" | "quick" | "special";

export const getPromotionBadgeTone = (tier?: number | null): PromotionBadgeTone | null => {
  switch (tier) {
    case PROMOTION_TIER.QUICK_SALE:
      return "quick";
    case PROMOTION_TIER.SPECIAL_SALE:
      return "special";
    case PROMOTION_TIER.UPGRADE:
      return "upgrade";
    default:
      return null;
  }
};

export const promotionBadgeClassName = (tone: PromotionBadgeTone): string => {
  switch (tone) {
    case "quick":
      return "bg-red-500 text-white";
    case "special":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-green-100 text-green-700";
  }
};
