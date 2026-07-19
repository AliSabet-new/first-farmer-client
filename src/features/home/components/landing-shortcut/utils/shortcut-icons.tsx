import Image from "next/image";
import { Drone, Tractor } from "lucide-react";

import { cn } from "@/lib/utils";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";

const ICONS: Record<
  Exclude<LandingShortcutIconKey, "equipmentDrone" | "equipmentCombine">,
  string
> = {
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

const DrawnIcon = ({
  alt,
  className,
  kind,
}: {
  alt: string;
  className?: string;
  kind: "equipmentDrone" | "equipmentCombine";
}) => {
  const Icon = kind === "equipmentDrone" ? Drone : Tractor;
  return (
    <span
      role="img"
      aria-label={alt}
      className={cn(
        "absolute inset-0 flex items-center justify-center text-white transition duration-200 group-hover:scale-[1.03]",
        kind === "equipmentDrone"
          ? "bg-linear-to-br from-sky-500 to-sky-700"
          : "bg-linear-to-br from-amber-500 to-amber-700",
        className,
      )}
    >
      <Icon className="size-1/2" strokeWidth={1.9} />
    </span>
  );
};

export const ShortcutIcon = ({
  iconKey,
  alt,
  className,
  priority = false,
}: ShortcutIconProps) => {
  if (iconKey === "equipmentDrone" || iconKey === "equipmentCombine") {
    return <DrawnIcon alt={alt} className={className} kind={iconKey} />;
  }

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
