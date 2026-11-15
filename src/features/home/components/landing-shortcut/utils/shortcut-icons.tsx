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
import {
  APPLY_SERVICE_PROVIDER_ICON,
  SERVICE_COMBINE_ICON,
  SERVICE_DRONE_ICON,
  SERVICE_GREENHOUSE_ICON,
  SERVICE_LAB_ICON,
} from "@/features/service-providers/service-providers.icons";
import { cn } from "@/lib/utils";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";

const ICONS: Record<LandingShortcutIconKey, string> = {
  product: "/icons/products-nobg.webp",
  ads: "/icons/ads-nobg.webp",
  price: "/icons/price-nobg.webp",
  news: "/icons/news.png",
  magazine: "/icons/magazine.png",
  videos: "/icons/videos.webp",
  articles: "/icons/blog.webp",
  events: "/icons/events.png",
  applySupplier: APPLY_SUPPLIER_ICON,
  applyServiceProvider: APPLY_SERVICE_PROVIDER_ICON,
  applyProductSupplier: APPLY_PRODUCT_SUPPLIER_ICON,
  applyInputsSupplier: APPLY_INPUTS_SUPPLIER_ICON,
  applyEquipmentSupplier: APPLY_EQUIPMENT_SUPPLIER_ICON,
  specials: "/icons/specials.png",
  productsMap: "/icons/product-map.webp",
  analytics: "/icons/analytics.webp",
  suppliers: PRODUCT_SUPPLIERS_ICON,
  productSuppliers: PRODUCT_SUPPLIERS_ICON,
  inputsSuppliers: INPUTS_SUPPLIERS_ICON,
  equipmentSuppliers: EQUIPMENT_SUPPLIERS_ICON,
  equipmentDrone: SERVICE_DRONE_ICON,
  equipmentCombine: SERVICE_COMBINE_ICON,
  equipmentLab: SERVICE_LAB_ICON,
  equipmentGreenhouse: SERVICE_GREENHOUSE_ICON,
};

/** Line-art icons ship with heavy in-file padding; scale up to match photo tiles. */
const PADDED_LINE_ICON_KEYS = new Set<LandingShortcutIconKey>([
  "applySupplier",
  "applyServiceProvider",
  "applyProductSupplier",
  "applyInputsSupplier",
  "applyEquipmentSupplier",
  "suppliers",
  "productSuppliers",
  "inputsSuppliers",
  "equipmentSuppliers",
]);

/** Transparent PNGs for the landing top stories (products / ads / prices). */
const NOBG_ICON_KEYS = new Set<LandingShortcutIconKey>([
  "product",
  "ads",
  "price",
]);

type ShortcutIconProps = {
  iconKey: LandingShortcutIconKey;
  alt: string;
  className?: string;
  /** Prefetch for above-the-fold story icons (LCP). */
  priority?: boolean;
  /** Keep the file's transparency. The optimizer otherwise paints those pixels white. */
  unoptimized?: boolean;
};

export const ShortcutIcon = ({
  iconKey,
  alt,
  className,
  priority = false,
  unoptimized = false,
}: ShortcutIconProps) => {
  const src = ICONS[iconKey] ?? ICONS.product;
  const isPaddedLineIcon = PADDED_LINE_ICON_KEYS.has(iconKey);
  const isNobgIcon = NOBG_ICON_KEYS.has(iconKey);

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="72px"
      aboveFold={priority}
      priority={priority}
      unoptimized={unoptimized || isNobgIcon}
      className={cn(
        "transition duration-200",
        isPaddedLineIcon
          ? "object-contain scale-[1.25] group-hover:scale-[1.3]"
          : isNobgIcon
            ? "object-cover"
            : "object-cover group-hover:scale-[1.03]",
        className,
      )}
    />
  );
};
