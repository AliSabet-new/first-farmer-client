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
  | "applyEquipmentSupplier"
  | "equipmentSuppliers"
  | "equipmentDrone"
  | "equipmentCombine"
  | "equipmentLab";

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
  /** Open category drawers instead of navigating to a choice page. */
  action?: "apply-kind" | "apply-service-category" | "browse-service-category";
};

export type LandingShortcutSection = {
  title: string;
  items: LandingShortcutItem[];
};

/** Second home services grid — icons from /public/icons (new-icons where available) */
export const LANDING_SECOND_SECTION_ITEMS: LandingShortcutItem[] = [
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
    id: "apply-supplier",
    title: "ثبت‌نام تأمین‌کننده",
    href: "/services?apply=supplier",
    iconKey: "applySupplier",
    action: "apply-kind",
    // badgeLabel: "جدید",
  },

  {
    id: "product-suppliers",
    title: "تأمین‌کننده محصول   ",
    href: "/product-suppliers",
    iconKey: "productSuppliers",
    disable: true,
    // badgeLabel: "به زودی",
  },
  {
    id: "inputs-suppliers",
    title: "تأمین‌کننده نهاده",
    href: "/inputs-suppliers",
    iconKey: "inputsSuppliers",
    disable: true,
    badgeLabel: "به زودی",
  },
  {
    id: "equipment-suppliers",
    title: "تأمین‌کننده تجهیزات",
    href: "/equipment-suppliers",
    iconKey: "equipmentSuppliers",
    badgeLabel: "به زودی",
    disable: true,
  },

  {
    id: "apply-service-provider",
    title: "ثبت‌نام خدمات‌دهنده",
    href: "/service-providers?apply=1",
    iconKey: "applySupplier",
    action: "apply-service-category",
    badgeLabel: "جدید",
  },
  {
    id: "service-drone",
    title: "پهپاد",
    href: "/services/drone/map",
    iconKey: "equipmentDrone",
    // badgeLabel: "جدید",
  },
  {
    id: "service-combine",
    title: "کمباین",
    href: "/services/combine/map",
    iconKey: "equipmentCombine",
    // badgeLabel: "جدید",
  },
  {
    id: "service-lab",
    title: "آزمایشگاه",
    href: "/services/lab",
    iconKey: "equipmentLab",
    // badgeLabel: "جدید",
  },
];
