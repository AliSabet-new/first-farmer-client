"use client";

import { ListingImage } from "@/components/app-image";
import { ChevronLeft, MapPin } from "lucide-react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";
import { formatListingDate } from "@/features/profile/listings/profile-listings.utils";
import type { MyListingItem } from "@/features/profile/listings/profile-listings.types";

const statusToneClass = {
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  warning: "bg-amber-50 text-amber-700 ring-amber-200",
  danger: "bg-red-50 text-red-700 ring-red-200",
  muted: "bg-muted text-muted-foreground ring-border",
} as const;

type MyListingCardProps = {
  item: MyListingItem;
  href: string;
};

export const MyListingCard = ({ item, href }: MyListingCardProps) => {
  const dateLabel = formatListingDate(item.publishedAt ?? item.createdAt);
  const kind = href.includes("/ads") ? "ad" : "product";

  return (
    <Link
      href={href}
      className="flex min-w-0 items-start gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm transition hover:border-primary/20 hover:bg-muted/20 active:scale-[0.99]"
    >
      <div className="relative size-[88px] shrink-0 overflow-hidden rounded-xl bg-muted">
        <ListingImage
          kind={kind}
          src={item.coverImageUrl}
          alt={item.title}
          fill
          className="object-cover"
          sizes="88px"
        />
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-sm font-bold leading-6 text-foreground">{item.title}</h3>
          <ChevronLeft className="mt-1 size-4 shrink-0 text-muted-foreground/60" />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {item.isExpired ? (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1",
                statusToneClass.danger,
              )}
            >
              منقضی
            </span>
          ) : (
            <>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1",
                  statusToneClass[item.approvalTone],
                )}
              >
                {item.approvalLabel}
              </span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1",
                  statusToneClass[item.activeTone],
                )}
              >
                {item.activeLabel}
              </span>
            </>
          )}
          {item.categoryName ? (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {item.categoryName}
            </span>
          ) : null}
        </div>

        {item.approvalStatus === "REJECTED" && item.approvalRejectReason?.trim() ? (
          <p className="line-clamp-2 text-[11px] leading-5 text-red-700">
            دلیل رد: {item.approvalRejectReason.trim()}
          </p>
        ) : null}

        {item.locationLabel ? (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{item.locationLabel}</span>
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="font-bold text-primary">{item.priceLabel}</span>
          {item.weightLabel ? (
            <>
              <span className="text-muted-foreground/50">•</span>
              <span className="text-muted-foreground">{item.weightLabel}</span>
            </>
          ) : null}
          {dateLabel ? (
            <>
              <span className="text-muted-foreground/50">•</span>
              <span className="text-muted-foreground">{dateLabel}</span>
            </>
          ) : null}
        </div>
      </div>
    </Link>
  );
};
