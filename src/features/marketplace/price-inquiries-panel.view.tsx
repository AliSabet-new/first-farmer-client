"use client";

import { Send } from "lucide-react";

import { Shimmer } from "@/components/ui/shimmer";
import { useMyMarketplaceRequests } from "@/features/marketplace/api/use-marketplace.api";
import { MarketplaceRequestCard } from "@/features/marketplace/components/marketplace-request-card.view";
import {
  buildRequestDetailHref,
  parseSupplyStack,
} from "@/features/marketplace/marketplace-urls.utils";

export const PriceInquiriesPanel = () => {
  const sentProduct = useMyMarketplaceRequests("PRICE_INQUIRY", "PRODUCT");
  const sentInputs = useMyMarketplaceRequests("PRICE_INQUIRY", "INPUTS");
  const sentEquipment = useMyMarketplaceRequests("PRICE_INQUIRY", "EQUIPMENT");

  const items = [
    ...sentProduct.items,
    ...sentInputs.items,
    ...sentEquipment.items,
  ].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const isLoading =
    sentProduct.isInitialLoading ||
    sentInputs.isInitialLoading ||
    sentEquipment.isInitialLoading;
  const isEmpty = !isLoading && items.length === 0;

  return (
    <div className="space-y-3">
      {isLoading ? <InquiryListSkeleton /> : null}

      {isEmpty ? (
        <section className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Send className="size-5" />
          </span>
          <h2 className="text-sm font-bold text-foreground">
            هنوز استعلامی نفرستاده‌اید
          </h2>
          <p className="mt-2 max-w-xs text-[12px] leading-6 text-muted-foreground">
            از صفحه محصول یا نهاده تأمین‌کننده، دکمه «استعلام قیمت» را بزنید.
          </p>
        </section>
      ) : null}

      {!isLoading && items.length > 0 ? (
        <div className="space-y-2.5">
          {items.map((item) => (
            <MarketplaceRequestCard
              key={`${item.businessKind ?? "PRODUCT"}-${item.id}`}
              request={item}
              href={buildRequestDetailHref(item.id, {
                stack: parseSupplyStack(item.businessKind),
                source: "inquiry",
              })}
              mode="inquiry-sent"
              unread={Boolean(item.requesterUnread)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};

const InquiryListSkeleton = () => (
  <div className="space-y-2.5">
    {Array.from({ length: 3 }).map((_, index) => (
      <div
        key={index}
        className="space-y-3 rounded-2xl border border-border bg-card p-3.5"
      >
        <Shimmer className="h-5 w-24" rounded="full" delayMs={index * 50} />
        <Shimmer className="h-4 w-3/4" rounded="md" delayMs={index * 50 + 40} />
        <Shimmer
          className="h-16 w-full"
          rounded="xl"
          delayMs={index * 50 + 80}
        />
      </div>
    ))}
  </div>
);
