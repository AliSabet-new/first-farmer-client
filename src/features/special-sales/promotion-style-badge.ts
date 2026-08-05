import { Flame, Globe2, Star, type LucideIcon } from "lucide-react";

export const PROMOTION_STYLE_BADGES = ["TODAY_SPECIAL", "EXPORT", "FEATURED"] as const;
export type PromotionStyleBadge = (typeof PROMOTION_STYLE_BADGES)[number];

export const PROMOTION_STYLE_BADGE_OPTIONS: Array<{
  value: PromotionStyleBadge;
  label: string;
  icon: LucideIcon;
  className: string;
}> = [
  {
    value: "TODAY_SPECIAL",
    label: "فرصت ویژه امروز",
    icon: Flame,
    className: "bg-red-600 text-white",
  },
  {
    value: "EXPORT",
    label: "صادراتی",
    icon: Globe2,
    className: "bg-blue-700 text-white",
  },
  {
    value: "FEATURED",
    label: "منتخب",
    icon: Star,
    className: "bg-purple-700 text-white",
  },
];

export const normalizePromotionStyleBadge = (
  value?: string | null,
): PromotionStyleBadge | null => {
  if (!value) return null;
  return PROMOTION_STYLE_BADGES.includes(value as PromotionStyleBadge)
    ? (value as PromotionStyleBadge)
    : null;
};

export const getPromotionStyleBadgeOption = (value?: string | null) => {
  const badge = normalizePromotionStyleBadge(value);
  if (!badge) return null;
  return PROMOTION_STYLE_BADGE_OPTIONS.find((option) => option.value === badge) ?? null;
};
