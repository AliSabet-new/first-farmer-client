import Image from "next/image";

import { cn } from "@/lib/utils";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";

const ICONS: Record<LandingShortcutIconKey, string> = {
  product: "/icons/product.png",
  ads: "/icons/ads.png",
  price: "/icons/price.png",
  news: "/icons/news.png",
  magazine: "/icons/magazine.png",
  videos: "/icons/new/videos.png",
  articles: "/icons/new/articles.png",
  events: "/icons/new/events.png",
  specials: "/icons/new/specials.png",
  productsMap: "/icons/new/products-map.png",
  analytics: "/icons/new/analytics.png",
  suppliers: "/icons/new/suppliers.png",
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
      priority={priority}
      className={cn(
        "object-cover transition duration-200 group-hover:scale-[1.03]",
        className,
      )}
    />
  );
};
