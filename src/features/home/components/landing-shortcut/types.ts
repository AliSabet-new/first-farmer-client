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
  | "applyProductSupplier"
  | "applyInputsSupplier"
  | "specials"
  | "productsMap"
  | "analytics"
  | "suppliers"
  | "productSuppliers"
  | "inputsSuppliers"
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
  /** Open a PRODUCT / INPUTS apply drawer instead of navigating. */
  action?: "apply-kind";
};

export type LandingShortcutSection = {
  title: string;
  items: LandingShortcutItem[];
};

/** Second home services grid — icons from /public/icons */
export const LANDING_SECOND_SECTION_ITEMS: LandingShortcutItem[] = [
  {
    id: "product-suppliers",
    title: "تأمین‌کننده محصولات کشاورزی ",
    href: "/suppliers",
    iconKey: "productSuppliers",
    disable: true,
    badgeLabel: "به‌زودی",
  },
  {
    id: "inputs-suppliers",
    title: "تأمین‌کننده نهاده و تجهیزات",
    href: "/inputs",
    iconKey: "inputsSuppliers",
    disable: true,
    badgeLabel: "به‌زودی",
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
    action: "apply-kind",
    // disable: true,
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
