"use client";

import { Image } from "@/components/app-image";
import { Link } from "@/components/link";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";
import { cn } from "@/lib/utils";

import type {
  LandingShortcutIconKey,
  LandingShortcutItem,
} from "@/features/home/components/landing-shortcut/types";

type StoryBadgeConfig = {
  badgeSrc?: string;
  pillClass: string;
  dotClass: string;
  subtitle: string;
  /** Stroke-only ring around the icon (no fill). */
  ringBorderClass: string;
  /** Badge image already includes its label (ads / prices). */
  hasBuiltInLabel?: boolean;
};

const STORY_BADGES: Partial<Record<LandingShortcutIconKey, StoryBadgeConfig>> =
  {
    product: {
      badgeSrc: "/icons/products-badge.webp",
      pillClass: "bg-emerald-50 text-emerald-700",
      dotClass: "bg-emerald-500",
      subtitle: "هزاران محصول",
      ringBorderClass: "border-[#70bc4f]",
    },
    ads: {
      badgeSrc: "/icons/ads-badge.webp",
      pillClass: "bg-orange-50 text-orange-700",
      dotClass: "bg-orange-500",
      subtitle: "۱۲٬۰۰۰+ آگهی",
      hasBuiltInLabel: true,
      ringBorderClass: "border-[#70bc4f]",
    },
    price: {
      badgeSrc: undefined,
      pillClass: "bg-sky-50 text-sky-700",
      dotClass: "bg-sky-500",
      subtitle: "نرخ‌های روز",
      hasBuiltInLabel: true,
      ringBorderClass: "border-[#42a3ea]",
    },
  };

type StoryItemProps = {
  item: LandingShortcutItem;
  /** Today's new products count — only used for the products story. */
  todayProductCount?: number;
};

/** Caps at ۹۹+ so the badge stays readable. */
const formatTodayProductCount = (count: number) => {
  const safe = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
  if (safe > 99) return `${(99).toLocaleString("fa-IR")}+`;
  return `${safe.toLocaleString("fa-IR")} +`;
};

export const StoryItem = ({ item, todayProductCount }: StoryItemProps) => {
  const badge = STORY_BADGES[item.iconKey];

  if (!badge) {
    return (
      <Link
        href={item.href}
        className="group flex w-17 shrink-0 flex-col items-center gap-1 transition-transform duration-200 active:scale-[0.97]"
      >
        <span className="rounded-full border-[2.5px] border-amber-400 bg-background p-0.75 transition duration-200 group-hover:scale-[1.03]">
          <span className="relative block size-[3.35rem] overflow-hidden rounded-full bg-muted">
            <ShortcutIcon iconKey={item.iconKey} alt={item.title} priority />
          </span>
        </span>
        <span className="line-clamp-1 w-full text-center text-[11px] font-medium leading-tight text-foreground/85 transition-colors group-hover:text-primary">
          {item.title}
        </span>
      </Link>
    );
  }

  const isProductStory =
    item.iconKey === "product" || item.href === "/products";

  const productCountLabel = isProductStory
    ? formatTodayProductCount(todayProductCount ?? 0)
    : null;

  return (
    <Link
      href={item.href}
      className="group flex w-18 shrink-0 flex-col items-center gap-1.5 transition-transform duration-200 active:scale-[0.97]"
    >
      <span className="relative pt-3.5">
        {/* Story-sized frame: stroke ring only — image can overflow it */}
        <span className="relative block size-18 transition duration-200 group-hover:-translate-y-0.5 group-active:translate-y-0">
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 z-0 rounded-full border-[3px] bg-transparent",
              "shadow-[0_2px_0_0_rgba(0,0,0,0.12),0_6px_12px_-4px_rgba(0,0,0,0.22)]",
              badge.ringBorderClass,
            )}
          />
          <span className="absolute -inset-1 z-10">
            <ShortcutIcon
              iconKey={item.iconKey}
              alt={item.title}
              priority
              className="inset-0! size-full! object-contain! p-0! drop-shadow-[0_3px_2px_rgba(0,0,0,0.2),0_8px_14px_rgba(0,0,0,0.28)] group-hover:drop-shadow-[0_4px_3px_rgba(0,0,0,0.18),0_12px_18px_rgba(0,0,0,0.3)]"
            />
          </span>
        </span>

        {badge.badgeSrc ? (
          <span className="pointer-events-none absolute top-1 right-0 z-20 w-[2.15rem]">
            <span className="relative block">
              <Image
                src={badge.badgeSrc}
                alt=""
                width={34}
                height={34}
                className="h-auto w-full object-contain drop-shadow-[0_0_1.5px_#fff,0_1px_5px_rgba(255,255,255,0.95)]"
                priority
              />
              {isProductStory && productCountLabel ? (
                <span className="absolute inset-0 z-10 flex flex-col items-center justify-center px-0.5 text-center leading-none text-white">
                  <span
                    className={cn(
                      "font-extrabold tabular-nums drop-shadow-sm",
                      productCountLabel.length > 3
                        ? "text-[6.5px]"
                        : "text-[7.5px]",
                    )}
                  >
                    {productCountLabel}
                  </span>
                  <span className="mt-px text-[5.5px] font-bold drop-shadow-sm">
                    امروز
                  </span>
                </span>
              ) : null}
            </span>
          </span>
        ) : null}
      </span>

      <span className="flex w-full flex-col items-center gap-1">
        <span className="line-clamp-1 w-full text-center text-[11px] font-bold leading-tight text-foreground transition-colors group-hover:text-primary">
          {item.title}
        </span>
      </span>
    </Link>
  );
};
