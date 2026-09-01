"use client";

import { Inbox } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import type { BusinessKind } from "@/features/businesses/business-kind";
import { useIncomingMarketplaceRequests } from "@/features/marketplace/api/use-marketplace.api";
import { MarketplaceRequestCard } from "@/features/marketplace/components/marketplace-request-card.view";
import { buildRequestDetailHref } from "@/features/marketplace/marketplace-urls.utils";

type BusinessIncomingInquiriesSectionProps = {
  kind: BusinessKind;
  enabled?: boolean;
};

export const BusinessIncomingInquiriesSection = ({
  kind,
  enabled = true,
}: BusinessIncomingInquiriesSectionProps) => {
  const incomingQuery = useIncomingMarketplaceRequests(enabled, "PRICE_INQUIRY", kind);
  const items = [...(incomingQuery.data?.items ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  if (incomingQuery.isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-white/80 px-4 py-8 text-center ring-1 ring-black/[0.04]">
        <span className="mx-auto flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Inbox className="size-5" />
        </span>
        <p className="mt-3 text-[13px] text-muted-foreground">استعلام دریافتی ندارید</p>
        <p className="mx-auto mt-1 max-w-xs text-[11px] leading-5 text-muted-foreground/80">
          وقتی خریداران روی {kind === "INPUTS" ? "نهاده‌های" : "محصولات"} این کسب‌وکار استعلام قیمت بزنند، اینجا دیده می‌شود.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((request) => (
        <MarketplaceRequestCard
          key={request.id}
          request={request}
          href={buildRequestDetailHref(request.id, {
            stack: kind,
            from: "business",
            fromTab: "inquiries",
            source: "inquiry",
          })}
          mode="inquiry-received"
          unread={Boolean(request.supplierUnread)}
        />
      ))}
    </div>
  );
};
