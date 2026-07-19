export type LandingShortcutIconKey =
  | "product"
  | "ads"
  | "price"
  | "news"
  | "videos"
  | "magazine"
  | "articles"
  | "events"
  | "specials"
  | "productsMap"
  | "analytics"
  | "suppliers"
  | "equipmentDrone"
  | "equipmentCombine";

export type LandingShortcutItem = {
  id: string;
  title: string;
  href: string;
  iconKey: LandingShortcutIconKey;
  description?: string | null;
  count?: number | null;
  /** Small corner badge on tile cards (e.g. به زودی) */
  badgeLabel?: string | null;
};

export type LandingShortcutSection = {
  title: string;
  items: LandingShortcutItem[];
};

/** Second home services grid — icons from /public/icons/new */
export const LANDING_SECOND_SECTION_ITEMS: LandingShortcutItem[] = [
  {
    id: "equipment-drone",
    title: "پهپاد",
    href: "/equipment/drone",
    iconKey: "equipmentDrone",
    badgeLabel: "جدید",
  },
  {
    id: "equipment-combine",
    title: "کمباین",
    href: "/equipment/combine",
    iconKey: "equipmentCombine",
    badgeLabel: "جدید",
  },
  {
    id: "articles",
    title: "مجله",
    href: "/blog",
    iconKey: "articles",
  },
  {
    id: "videos",
    title: "ویدیو",
    href: "/videos",
    iconKey: "videos",
  },
  {
    id: "events",
    title: "رویدادها",
    href: "/events",
    iconKey: "events",
  },
  {
    id: "products-map",
    title: "نقشه محصولات",
    href: "/map",
    iconKey: "productsMap",
  },
  {
    id: "analytics",
    title: "آمار و تحلیل",
    href: "/analytics",
    iconKey: "analytics",
  },
  {
    id: "suppliers",
    title: "تأمین‌کنندگان",
    href: "/suppliers",
    iconKey: "suppliers",
    badgeLabel: "به زودی",
  },
];
