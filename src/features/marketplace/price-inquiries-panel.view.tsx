"use client";

import { Inbox, Send } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import {
  useIncomingMarketplaceRequests,
  useMyMarketplaceRequests,
  usePriceInquiryUnreadCount,
} from "@/features/marketplace/api/use-marketplace.api";
import { MarketplaceRequestCard } from "@/features/marketplace/components/marketplace-request-card.view";
import { cn } from "@/lib/utils";

type InquirySubTab = "sent" | "received";

type PriceInquiriesPanelProps = {
  subTab: InquirySubTab;
  onSubTabChange: (tab: InquirySubTab) => void;
};

export const PriceInquiriesPanel = ({ subTab, onSubTabChange }: PriceInquiriesPanelProps) => {
  const sentProduct = useMyMarketplaceRequests("PRICE_INQUIRY", "PRODUCT");
  const sentInputs = useMyMarketplaceRequests("PRICE_INQUIRY", "INPUTS");
  const receivedProduct = useIncomingMarketplaceRequests(true, "PRICE_INQUIRY", "PRODUCT");
  const receivedInputs = useIncomingMarketplaceRequests(true, "PRICE_INQUIRY", "INPUTS");
  const unread = usePriceInquiryUnreadCount();

  const buyerUnread = unread.data?.buyerUnread ?? 0;
  const supplierUnread = unread.data?.supplierUnread ?? 0;

  const sentItems = [...sentProduct.items, ...sentInputs.items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const receivedItems = [
    ...(receivedProduct.data?.items ?? []),
    ...(receivedInputs.data?.items ?? []),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const items = subTab === "sent" ? sentItems : receivedItems;
  const isLoading =
    subTab === "sent"
      ? sentProduct.isInitialLoading || sentInputs.isInitialLoading
      : receivedProduct.isLoading || receivedInputs.isLoading;
  const isEmpty = !isLoading && items.length === 0;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border/70 bg-card p-3 shadow-sm">
        <p className="text-[12px] leading-6 text-muted-foreground">
          {subTab === "sent"
            ? "استعلام‌هایی که از صفحه محصول یا نهاده برای تأمین‌کننده فرستاده‌اید."
            : "استعلام‌هایی که خریداران روی محصولات و نهاده‌های شما ثبت کرده‌اند."}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-muted/70 p-1">
          <SubTabButton
            active={subTab === "received"}
            onClick={() => onSubTabChange("received")}
            label="دریافتی"
            icon={<Inbox className="size-3.5" />}
            badge={supplierUnread}
          />
          <SubTabButton
            active={subTab === "sent"}
            onClick={() => onSubTabChange("sent")}
            label="ارسال‌شده"
            icon={<Send className="size-3.5" />}
            badge={buyerUnread}
          />
        </div>
      </div>

      {isLoading ? <InquiryListSkeleton /> : null}

      {isEmpty ? (
        <section className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            {subTab === "sent" ? <Send className="size-5" /> : <Inbox className="size-5" />}
          </span>
          <h2 className="text-sm font-bold text-foreground">
            {subTab === "sent" ? "هنوز استعلامی نفرستاده‌اید" : "استعلام دریافتی ندارید"}
          </h2>
          <p className="mt-2 max-w-xs text-[12px] leading-6 text-muted-foreground">
            {subTab === "sent"
              ? "از صفحه محصول یا نهاده تأمین‌کننده، دکمه «استعلام قیمت» را بزنید."
              : "وقتی خریداران روی محصولات شما استعلام بزنند، اینجا نمایش داده می‌شود."}
          </p>
        </section>
      ) : null}

      {!isLoading && items.length > 0 ? (
        <div className="space-y-2.5">
          {items.map((item) => {
            const unreadFlag =
              subTab === "sent" ? Boolean(item.requesterUnread) : Boolean(item.supplierUnread);
            const href =
              subTab === "received"
                ? `/profile/requests/${item.id}?from=business&source=inquiry${
                    item.businessKind === "INPUTS" ? "&stack=INPUTS" : ""
                  }`
                : `/profile/requests/${item.id}?source=inquiry${
                    item.businessKind === "INPUTS" ? "&stack=INPUTS" : ""
                  }`;

            return (
              <MarketplaceRequestCard
                key={`${item.businessKind ?? "PRODUCT"}-${item.id}-${subTab}`}
                request={item}
                href={href}
                mode={subTab === "sent" ? "inquiry-sent" : "inquiry-received"}
                unread={unreadFlag}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

const SubTabButton = ({
  active,
  onClick,
  label,
  icon,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
  badge: number;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "relative flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-[12px] font-semibold transition",
      active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
    )}
  >
    {icon}
    {label}
    {badge > 0 ? (
      <span className="ms-0.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
        {badge > 99 ? "۹۹+" : badge.toLocaleString("fa-IR")}
      </span>
    ) : null}
  </button>
);

const InquiryListSkeleton = () => (
  <div className="space-y-2.5">
    {Array.from({ length: 3 }).map((_, index) => (
      <div key={index} className="space-y-3 rounded-2xl border border-border bg-card p-3.5">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    ))}
  </div>
);
