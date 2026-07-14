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
  | "suppliers";

export type LandingShortcutItem = {
  id: string;
  title: string;
  href: string;
  iconKey: LandingShortcutIconKey;
  description?: string | null;
  count?: number | null;
};

export type LandingShortcutSection = {
  title: string;
  items: LandingShortcutItem[];
};

/** Second home services grid — icons from /public/icons/new */
export const LANDING_SECOND_SECTION_ITEMS: LandingShortcutItem[] = [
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
    id: "specials",
    title: "منتخب اول‌کشاورز",
    href: "/special-sales",
    iconKey: "specials",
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
    title: "تأمین‌کننده",
    href: "/suppliers",
    iconKey: "suppliers",
  },
];
