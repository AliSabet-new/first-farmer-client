import { DRONE_ICON_SRC } from "@/components/drone-icon";
import { COMBINE_ICON_SRC } from "@/components/combine-icon";
import { Image } from "@/components/app-image";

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
  specials: "/icons/specials.png",
  productsMap: "/icons/products-map.png",
  analytics: "/icons/analytics.png",
  suppliers: "/icons/suppliers.png",
  equipmentDrone: DRONE_ICON_SRC,
  equipmentCombine: COMBINE_ICON_SRC,
};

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

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="56px"
      aboveFold={priority}
      priority={priority}
      className={cn(
        "object-cover transition duration-200 group-hover:scale-[1.03]",
        className,
      )}
    />
  );
};
