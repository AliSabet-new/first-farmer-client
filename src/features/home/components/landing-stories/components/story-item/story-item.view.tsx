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
  ringClass: string;
  pillClass: string;
  dotClass: string;
  subtitle: string;
  /** Badge image already includes its label (ads / prices). */
  hasBuiltInLabel?: boolean;
  bgClass: string;
};

const STORY_BADGES: Partial<Record<LandingShortcutIconKey, StoryBadgeConfig>> =
  {
    product: {
      badgeSrc: "/icons/products-badge.webp",
      ringClass: "border-emerald-500",
      pillClass: "bg-emerald-50 text-emerald-700",
      dotClass: "bg-emerald-500",
      subtitle: "هزاران محصول",
      bgClass: "bg-[#70bc4f]",
    },
    ads: {
      badgeSrc: "/icons/ads-badge.webp",
      ringClass: "border-emerald-500",
      pillClass: "bg-orange-50 text-orange-700",
      dotClass: "bg-orange-500",
      subtitle: "۱۲٬۰۰۰+ آگهی",
      hasBuiltInLabel: true,
      bgClass: "bg-[#70bc4f]",
    },
    price: {
      badgeSrc: undefined,
      ringClass: "border-sky-500",
      pillClass: "bg-sky-50 text-sky-700",
      dotClass: "bg-sky-500",
      subtitle: "نرخ‌های روز",
      hasBuiltInLabel: true,
      bgClass: "bg-[#42a3ea]",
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
      className="group flex w-19 shrink-0 flex-col items-center gap-1.5 transition-transform duration-200 active:scale-[0.97]"
    >
      <span className="relative pt-3.5">
        <span
          className={cn(
            "block rounded-full border-[2.5px] bg-background p-1.5 transition duration-200 group-hover:scale-[1.03] border-white shadow-sm",
            badge.bgClass,
          )}
        >
          <span className="relative block size-16 overflow-hidden   rounded-full ">
            <ShortcutIcon iconKey={item.iconKey} alt={item.title} priority />
          </span>
        </span>

        {/* Badge overlapping the top of the circle */}
        <span
          className={cn(
            "pointer-events-none absolute w-[2.65rem] -right-7 top-2 z-10 -translate-x-1/2",
          )}
        >
          {badge.badgeSrc && (
            <span className="relative block">
              <Image
                src={badge.badgeSrc}
                alt=""
                width={44}
                height={44}
                className="h-auto w-full object-contain drop-shadow-[0_0_1.5px_#fff,0_1px_5px_rgba(255,255,255,0.95)]"
                priority
              />
              {isProductStory && productCountLabel ? (
                <span className="absolute inset-0 z-10 flex flex-col items-center justify-center px-0.5 text-center leading-none text-white">
                  <span
                    className={cn(
                      "font-extrabold tabular-nums drop-shadow-sm",
                      productCountLabel.length > 3
                        ? "text-[8px]"
                        : "text-[9px]",
                    )}
                  >
                    {productCountLabel}
                  </span>
                  <span className="mt-px text-[7px] font-bold drop-shadow-sm">
                    امروز
                  </span>
                </span>
              ) : null}
            </span>
          )}
        </span>
      </span>

      <span className="flex w-full flex-col items-center gap-1">
        <span className="line-clamp-1 w-full text-center text-[11px] font-bold leading-tight text-foreground transition-colors group-hover:text-primary">
          {item.title}
        </span>
        {/* <span
          className={cn(
            "inline-flex max-w-full items-center gap-1 rounded-full px-1.5 py-0.5 text-[8px] font-semibold leading-none",
            badge.pillClass,
          )}
        >
          <span className={cn("size-1 shrink-0 rounded-full", badge.dotClass)} aria-hidden />
          <span className="truncate">{badge.subtitle}</span>
        </span> */}
      </span>
    </Link>
  );
};
