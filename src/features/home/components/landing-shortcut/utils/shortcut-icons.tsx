import { DRONE_ICON_SRC } from "@/components/drone-icon";
import { COMBINE_ICON_SRC } from "@/components/combine-icon";
import { Image } from "@/components/app-image";

import {
  DEFAULT_APPLY_SUPPLIER_ICON,
  DEFAULT_SUPPLIER_DIRECTORY_ICON,
} from "@/features/suppliers/supplier-marketplace-icons";
import { cn } from "@/lib/utils";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";

const ICONS: Record<LandingShortcutIconKey, string> = {
  product: "/icons/products.webp",
  ads: "/icons/ads.webp",
  price: "/icons/prices.webp",
  news: "/icons/news.png",
  magazine: "/icons/magazine.png",
  videos: "/icons/videos.png",
  articles: "/icons/articles.png",
  events: "/icons/events.png",
  applySupplier: "/icons/apply-suppliers.webp",
  applyProductSupplier: "/icons/apply-product-supplier.webp",
  applyInputsSupplier: "/icons/apply-inputs-supplier.webp",
  applyEquipmentSupplier: DEFAULT_APPLY_SUPPLIER_ICON,
  specials: "/icons/specials.png",
  productsMap: "/icons/products-map.png",
  analytics: "/icons/analytics.png",
  suppliers: "/icons/product-suppliers.webp",
  productSuppliers: "/icons/product-suppliers.webp",
  inputsSuppliers: "/icons/inputs-suppliers.webp",
  equipmentSuppliers: DEFAULT_SUPPLIER_DIRECTORY_ICON,
  equipmentDrone: DRONE_ICON_SRC,
  equipmentCombine: COMBINE_ICON_SRC,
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
