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
  | "applyServiceProvider"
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

/** Second home services grid — icons from /public/icons */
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
  },
  {
    id: "product-suppliers",
    title: "تأمین‌کننده محصول   ",
    href: "/product-suppliers",
    iconKey: "productSuppliers",
    badgeLabel: "جدید",
  },
  {
    id: "inputs-suppliers",
    title: "تأمین‌کننده نهاده",
    href: "/inputs-suppliers",
    iconKey: "inputsSuppliers",
    badgeLabel: "جدید",
  },
  {
    id: "equipment-suppliers",
    title: "تأمین‌کننده تجهیزات",
    href: "/equipment-suppliers",
    iconKey: "equipmentSuppliers",
    badgeLabel: "جدید",
  },
  {
    id: "apply-service-provider",
    title: "ثبت‌نام خدمات‌دهنده",
    href: "/services?apply=service",
    iconKey: "applyServiceProvider",
    action: "apply-service-category",
    badgeLabel: "به زودی",
    disable: true,
  },
  {
    id: "service-drone",
    title: "خدمات پهپادی",
    href: "/services/drone/map",
    iconKey: "equipmentDrone",
    badgeLabel: "به زودی",
    disable: true,
  },
  {
    id: "service-combine",
    title: "خدمات کمباین",
    href: "/services/combine/map",
    iconKey: "equipmentCombine",
    badgeLabel: "به زودی",
    disable: true,
  },
  {
    id: "service-lab",
    title: "خدمات آزمایشگاهی",
    href: "/services/lab",
    iconKey: "equipmentLab",
    badgeLabel: "به زودی",
    disable: true,
  },
];
