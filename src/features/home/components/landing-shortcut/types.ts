export type LandingShortcutIconKey =
  | "product"
  | "ads"
  | "price"
  | "news"
  | "videos"
  | "magazine"
  | "articles"
  | "events"
  | "applySupplier"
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
  /** Small corner badge on tile cards (e.g. جدید) */
  badgeLabel?: string | null;
  /** Disable the item */
  disable?: boolean;
};

export type LandingShortcutSection = {
  title: string;
  items: LandingShortcutItem[];
};

/** Second home services grid — icons from /public/icons/new */
export const LANDING_SECOND_SECTION_ITEMS: LandingShortcutItem[] = [
  {
    id: "suppliers",
    title: "تأمین‌کنندگان محصولات",
    href: "/suppliers",
    iconKey: "suppliers",
    badgeLabel: "به‌زودی",
    disable: true,
  },
  {
    id: "products-map",
    title: "نقشه محصولات",
    href: "/map",
    iconKey: "productsMap",
  },
  {
    id: "analytics",
    title: "تحلیل بازار",
    href: "/analytics",
    iconKey: "analytics",
  },
  {
    id: "apply-supplier",
    title: "ثبت‌نام تأمین‌کننده",
    href: "/suppliers/apply-intro",
    iconKey: "applySupplier",
    // disable: true,
  },
  // {
  //   id: "articles",
  //   title: "مجله",
  //   href: "/blog",
  //   iconKey: "articles",
  // },
  // {
  //   id: "videos",
  //   title: "ویدیو",
  //   href: "/videos",
  //   iconKey: "videos",
  //   disable: true,
  // },

  // {
  //   id: "equipment-drone",
  //   title: "پهپاد",
  //   href: "/equipment/drone",
  //   iconKey: "equipmentDrone",
  //   badgeLabel: "به‌زودی",
  //   disable: true,
  // },
  // {
  //   id: "equipment-combine",
  //   title: "کمباین",
  //   href: "/equipment/combine",
  //   iconKey: "equipmentCombine",
  //   badgeLabel: "به‌زودی",
  //   disable: true,
  // },
];
