import { DRONE_ICON_SRC } from "@/components/drone-icon";
import { COMBINE_ICON_SRC } from "@/components/combine-icon";
import { Image } from "@/components/app-image";

import {
  APPLY_EQUIPMENT_SUPPLIER_ICON,
  APPLY_INPUTS_SUPPLIER_ICON,
  APPLY_PRODUCT_SUPPLIER_ICON,
  APPLY_SUPPLIER_ICON,
  EQUIPMENT_SUPPLIERS_ICON,
  INPUTS_SUPPLIERS_ICON,
  PRODUCT_SUPPLIERS_ICON,
} from "@/features/suppliers/supplier-marketplace-icons";
import { cn } from "@/lib/utils";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";

const ICONS: Record<LandingShortcutIconKey, string> = {
  product: "/icons/products.webp",
  ads: "/icons/ads.webp",
  price: "/icons/prices.webp",
  news: "/icons/news.png",
  magazine: "/icons/magazine.png",
  videos: "/icons/new-icons/videos.webp",
  articles: "/icons/new-icons/blog.webp",
  events: "/icons/events.png",
  applySupplier: APPLY_SUPPLIER_ICON,
  applyProductSupplier: APPLY_PRODUCT_SUPPLIER_ICON,
  applyInputsSupplier: APPLY_INPUTS_SUPPLIER_ICON,
  applyEquipmentSupplier: APPLY_EQUIPMENT_SUPPLIER_ICON,
  specials: "/icons/specials.png",
  productsMap: "/icons/new-icons/product-map.webp",
  analytics: "/icons/new-icons/analytics.webp",
  suppliers: PRODUCT_SUPPLIERS_ICON,
  productSuppliers: PRODUCT_SUPPLIERS_ICON,
  inputsSuppliers: INPUTS_SUPPLIERS_ICON,
  equipmentSuppliers: EQUIPMENT_SUPPLIERS_ICON,
  equipmentDrone: DRONE_ICON_SRC,
  equipmentCombine: COMBINE_ICON_SRC,
  equipmentLab: "/icons/new-icons/analytics.webp",
};

/** Line-art icons ship with heavy in-file padding; scale up to match photo tiles. */
const PADDED_LINE_ICON_KEYS = new Set<LandingShortcutIconKey>([
  "applySupplier",
  "applyProductSupplier",
  "applyInputsSupplier",
  "applyEquipmentSupplier",
  "suppliers",
  "productSuppliers",
  "inputsSuppliers",
  "equipmentSuppliers",
]);

type ShortcutIconProps = {
  iconKey: LandingShortcutIconKey;
  alt: string;
  className?: string;
  /** Prefetch for above-the-fold story icons (LCP). */
  priority?: boolean;
};

export const ShortcutIcon = ({
  iconKey,
  alt,
  className,
  priority = false,
}: ShortcutIconProps) => {
  const src = ICONS[iconKey] ?? ICONS.product;
  const isPaddedLineIcon = PADDED_LINE_ICON_KEYS.has(iconKey);

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="56px"
      aboveFold={priority}
      priority={priority}
      className={cn(
        "transition duration-200",
        isPaddedLineIcon
          ? "object-contain scale-[1.25] group-hover:scale-[1.3]"
          : "object-cover group-hover:scale-[1.03]",
        className,
      )}
    />
  );
};
