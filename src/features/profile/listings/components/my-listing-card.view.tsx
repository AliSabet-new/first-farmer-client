"use client";

import { ListingImage } from "@/components/app-image";
import { ChevronLeft } from "lucide-react";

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
      className="flex min-w-0 items-center gap-2.5 rounded-xl border border-border bg-card p-2.5 transition hover:border-primary/20 hover:bg-muted/20 active:scale-[0.99]"
    >
      <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
        <ListingImage
          kind={kind}
          src={item.coverImageUrl}
          alt={item.title}
          fill
          className="object-cover"
          sizes="64px"
        />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-sm font-semibold leading-5 text-foreground">
            {item.title}
          </h3>
          <ChevronLeft className="mt-0.5 size-4 shrink-0 text-muted-foreground/50" />
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {item.isExpired ? (
            <span
              className={cn(
                "rounded-full px-1.5 py-px text-[10px] font-semibold ring-1",
                statusToneClass.danger,
              )}
            >
              منقضی
            </span>
          ) : (
            <>
              <span
                className={cn(
                  "rounded-full px-1.5 py-px text-[10px] font-semibold ring-1",
                  statusToneClass[item.approvalTone],
                )}
              >
                {item.approvalLabel}
              </span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-px text-[10px] font-semibold ring-1",
                  statusToneClass[item.activeTone],
                )}
              >
                {item.activeLabel}
              </span>
            </>
          )}
        </div>

        {item.approvalStatus === "REJECTED" && item.approvalRejectReason?.trim() ? (
          <p className="line-clamp-1 text-[10px] leading-4 text-red-700">
            دلیل رد: {item.approvalRejectReason.trim()}
          </p>
        ) : null}

        <div className="flex items-center gap-1.5 text-[11px]">
          <span className="truncate font-semibold text-primary">{item.priceLabel}</span>
          {dateLabel ? (
            <>
              <span className="text-muted-foreground/40">·</span>
              <span className="shrink-0 text-muted-foreground">{dateLabel}</span>
            </>
          ) : null}
        </div>
      </div>
    </Link>
  );
};
