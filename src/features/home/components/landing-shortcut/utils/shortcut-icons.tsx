import Image from "next/image";

import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";

const ICONS: Record<LandingShortcutIconKey, string> = {
  product: "/icons/product.png",
  ads: "/icons/ads.png",
  price: "/icons/price.png",
  news: "/icons/news.png",
  videos: "/icons/videos.png",
  magazine: "/icons/magazine.png",
  articles: "/icons/magazine.png",
};

type ShortcutIconProps = {
  iconKey: LandingShortcutIconKey;
  alt: string;
};

export const ShortcutIcon = ({ iconKey, alt }: ShortcutIconProps) => {
  return (
    <Image
      src={ICONS[iconKey]}
      alt={alt}
      fill
      sizes="68px"
      className="object-cover transition duration-200 group-hover:scale-[1.04]"
    />
  );
};
