import { DRONE_ICON_SRC } from "@/components/drone-icon";
import { Image } from "@/components/app-image";
import { Tractor } from "lucide-react";

import { cn } from "@/lib/utils";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";

const ICONS: Record<
  Exclude<LandingShortcutIconKey, "equipmentCombine">,
  string
> = {
  product: "/icons/products.webp",
  ads: "/icons/ads.webp",
  price: "/icons/prices.webp",
  news: "/icons/news.png",
  magazine: "/icons/magazine.png",
  videos: "/icons/new/videos.png",
  articles: "/icons/new/articles.png",
  events: "/icons/new/events.png",
  specials: "/icons/new/specials.png",
  productsMap: "/icons/new/products-map.png",
  analytics: "/icons/new/analytics.png",
  suppliers: "/icons/new/suppliers.png",
  equipmentDrone: DRONE_ICON_SRC,
};

type ShortcutIconProps = {
  iconKey: LandingShortcutIconKey;
  alt: string;
  className?: string;
  /** Prefetch for above-the-fold story icons (LCP). */
  priority?: boolean;
};

const DrawnIcon = ({
  alt,
  className,
}: {
  alt: string;
  className?: string;
}) => (
  <span
    role="img"
    aria-label={alt}
    className={cn(
      "absolute inset-0 flex items-center justify-center bg-linear-to-br from-amber-500 to-amber-700 text-white transition duration-200 group-hover:scale-[1.03]",
      className,
    )}
  >
    <Tractor className="size-1/2" strokeWidth={1.9} />
  </span>
);

export const ShortcutIcon = ({
  iconKey,
  alt,
  className,
  priority = false,
}: ShortcutIconProps) => {
  if (iconKey === "equipmentCombine") {
    return <DrawnIcon alt={alt} className={className} />;
  }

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
