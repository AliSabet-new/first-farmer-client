import {
  Award,
  BadgePercent,
  Crown,
  Flame,
  Globe2,
  Sparkles,
  Star,
  Tag,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const PROMOTION_STYLE_BADGE_ICON_MAP: Record<string, LucideIcon> = {
  Flame,
  Globe2,
  Star,
  Zap,
  Crown,
  Sparkles,
  Tag,
  BadgePercent,
  TrendingUp,
  Award,
};

export const PROMOTION_STYLE_BADGE_ICON_OPTIONS = Object.keys(PROMOTION_STYLE_BADGE_ICON_MAP);

/** ASCII slug for promotion style badges (must match server). */
export const slugifyPromotionStyleBadge = (input: string, fallbackSeed = "BADGE") => {
  const ascii = input
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);

  if (ascii) return ascii;

  const seed = fallbackSeed
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);

  return `${seed || "BADGE"}_${Date.now().toString(36).toUpperCase()}`.slice(0, 64);
};

export const PROMOTION_STYLE_BADGE_CLASS_PRESETS = [
  { label: "قرمز", className: "bg-red-600 text-white" },
  { label: "آبی", className: "bg-blue-700 text-white" },
  { label: "بنفش", className: "bg-purple-700 text-white" },
  { label: "سبز", className: "bg-emerald-700 text-white" },
  { label: "نارنجی", className: "bg-orange-600 text-white" },
  { label: "خاکستری", className: "bg-stone-700 text-white" },
] as const;

export type PromotionStyleBadgeOption = {
  value: string;
  label: string;
  iconKey: string;
  icon: LucideIcon;
  className: string;
  isActive?: boolean;
};

export const FALLBACK_PROMOTION_STYLE_BADGE_OPTIONS: PromotionStyleBadgeOption[] = [
  {
    value: "TODAY_SPECIAL",
    label: "فرصت ویژه امروز",
    iconKey: "Flame",
    icon: Flame,
    className: "bg-red-600 text-white",
  },
  {
    value: "EXPORT",
    label: "صادراتی",
    iconKey: "Globe2",
    icon: Globe2,
    className: "bg-blue-700 text-white",
  },
  {
    value: "FEATURED",
    label: "منتخب",
    iconKey: "Star",
    icon: Star,
    className: "bg-purple-700 text-white",
  },
];

export const mapPromotionStyleBadgeRecord = (record: {
  slug: string;
  label: string;
  iconKey: string;
  className: string;
  isActive?: boolean;
}): PromotionStyleBadgeOption => ({
  value: record.slug,
  label: record.label,
  iconKey: record.iconKey,
  icon: PROMOTION_STYLE_BADGE_ICON_MAP[record.iconKey] ?? Star,
  className: record.className,
  isActive: record.isActive,
});

export const getPromotionStyleBadgeOption = (
  value: string | null | undefined,
  options: PromotionStyleBadgeOption[] = FALLBACK_PROMOTION_STYLE_BADGE_OPTIONS,
) => {
  if (!value) return null;
  return options.find((option) => option.value === value) ?? null;
};

export const normalizePromotionStyleBadge = (
  value: string | null | undefined,
  options: PromotionStyleBadgeOption[] = FALLBACK_PROMOTION_STYLE_BADGE_OPTIONS,
) => getPromotionStyleBadgeOption(value, options)?.value ?? null;
