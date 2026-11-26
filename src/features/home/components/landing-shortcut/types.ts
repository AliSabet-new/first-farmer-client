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
  | "equipmentLab"
  | "equipmentGreenhouse";

export type LandingShortcutItem = {
  id: string;
  title: string;
  href: string;
  iconKey: LandingShortcutIconKey;
  description?: string | null;
  count?: number | null;
  /** Small pill on the icon ring (e.g. جدید). Empty leaves the ring unlabeled. */
  badgeLabel?: string | null;
  /** Colored ring around the icon. Also turns on when a badge label is set. */
  badgeRing?: boolean;
  /** Tailwind class (`bg-sky-500`) or CSS color (`#0ea5e9`). Empty keeps orange. */
  badgeColor?: string | null;
  /** Disable the item */
  disable?: boolean;
  /** Open category drawers instead of navigating to a choice page. */
  action?: "apply-kind" | "apply-service-category" | "browse-service-category";
};

export type LandingShortcutSection = {
  title: string;
  items: LandingShortcutItem[];
};

/** Top landing story icons (products / ads / prices) — static client data. */
export const LANDING_STORY_ITEMS: LandingShortcutItem[] = [
  {
    id: "products",
    title: "بازار محصولات",
    href: "/products",
    iconKey: "product",
  },
  {
    id: "ads",
    title: "آگهی‌ها",
    href: "/ads",
    iconKey: "ads",
  },
  {
    id: "prices",
    title: "قیمت رسمی میدان",
    href: "/prices",
    iconKey: "price",
    description: "مصوب اتحادیه",
  },
];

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
    title: "ثبت‌نام\nتأمین‌کننده",
    href: "/?apply=supplier",
    iconKey: "applySupplier",
    action: "apply-kind",
    badgeRing: true,
    badgeColor: "bg-primary/60",
  },
  {
    id: "product-suppliers",
    title: "تأمین‌کننده\nمحصول",
    href: "/product-suppliers",
    iconKey: "productSuppliers",
    badgeRing: true,
    badgeColor: "bg-primary/60",
  },
  {
    id: "inputs-suppliers",
    title: "تأمین‌کننده\nنهاده",
    href: "/inputs-suppliers",
    iconKey: "inputsSuppliers",
    badgeRing: true,
    badgeColor: "bg-primary/60",
  },
  {
    id: "equipment-suppliers",
    title: "تأمین‌کننده\nتجهیزات",
    href: "/equipment-suppliers",
    iconKey: "equipmentSuppliers",
    badgeRing: true,
    badgeColor: "bg-primary/60",
  },
  {
    id: "apply-service-provider",
    title: "ثبت‌نام\nخدمات‌دهنده",
    href: "/?apply=service",
    iconKey: "applyServiceProvider",
    action: "apply-service-category",
    // badgeLabel: "جدید",
    // badgeColor: "bg-primary/60",
  },
  {
    id: "service-drone",
    title: "خدمات\nپهپادی",
    href: "/services/drone/map",
    iconKey: "equipmentDrone",
    // disable: true,
    // badgeLabel: "به زودی",
    // badgeColor: "#ea580c",
  },

  // {
  //   id: "service-lab",
  //   title: "خدمات\nآزمایشگاهی",
  //   href: "/services/lab",
  //   iconKey: "equipmentLab",
  //   // disable: true,
  //   // badgeLabel: "به زودی",
  //   // badgeColor: "#ea580c",
  // },
  {
    id: "service-greenhouse",
    title: "خدمات\nگلخانه‌ای",
    href: "/services/greenhouse",
    iconKey: "equipmentGreenhouse",
    badgeLabel: "جدید",
    badgeRing: true,
    badgeColor: "bg-lime-600",
  },
  // {
  //   id: "service-combine",
  //   title: "خدمات\nکمباین",
  //   href: "/services/combine/map",
  //   iconKey: "equipmentCombine",
  //   disable: true,
  //   badgeLabel: "به زودی",
  //   badgeColor: "#ea580c",
  // },
];
