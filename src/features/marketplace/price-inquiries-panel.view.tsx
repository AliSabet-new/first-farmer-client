"use client";

import Link from "next/link";
import { ChevronLeft, Inbox, Send } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { PRICE_UNIT_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import {
  useIncomingMarketplaceRequests,
  useMyMarketplaceRequests,
  usePriceInquiryUnreadCount,
} from "@/features/marketplace/api/use-marketplace.api";
import { formatMarketplaceDate } from "@/features/marketplace/marketplace-request.utils";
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
  const receivedItems = [...(receivedProduct.data ?? []), ...(receivedInputs.data ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const items = subTab === "sent" ? sentItems : receivedItems;
  const isLoading =
    subTab === "sent"
      ? sentProduct.isInitialLoading || sentInputs.isInitialLoading
      : receivedProduct.isLoading || receivedInputs.isLoading;
  const isEmpty = !isLoading && items.length === 0;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-muted/70 p-1">
        <SubTabButton
          active={subTab === "sent"}
          onClick={() => onSubTabChange("sent")}
          label="ارسال‌شده"
          icon={<Send className="size-3.5" />}
          badge={buyerUnread}
        />
        <SubTabButton
          active={subTab === "received"}
          onClick={() => onSubTabChange("received")}
          label="دریافتی"
          icon={<Inbox className="size-3.5" />}
          badge={supplierUnread}
        />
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
              ? "از صفحه محصول یا نهاده تأمین‌کننده، «استعلام قیمت» را بزنید."
              : "وقتی خریداران روی محصولات شما استعلام بزنند، اینجا می‌آید."}
          </p>
        </section>
      ) : null}

      {!isLoading && items.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {items.map((item, index) => {
            const unreadFlag =
              subTab === "sent" ? Boolean(item.requesterUnread) : Boolean(item.supplierUnread);
            const qty =
              item.quantity != null
                ? `${Number(item.quantity).toLocaleString("fa-IR")}${
                    item.unit ? ` ${PRICE_UNIT_LABELS[item.unit] ?? item.unit}` : ""
                  }`
                : null;
            const href =
              subTab === "received"
                ? `/profile/requests/${item.id}?from=business&source=inquiry${
                    item.businessKind === "INPUTS" ? "&stack=INPUTS" : ""
                  }`
                : `/profile/requests/${item.id}?source=inquiry${
                    item.businessKind === "INPUTS" ? "&stack=INPUTS" : ""
                  }`;

            return (
              <Link
                key={`${item.businessKind ?? "PRODUCT"}-${item.id}-${subTab}`}
                href={href}
                className={cn(
                  "flex items-start gap-3 px-3.5 py-3 text-right transition hover:bg-muted/40",
                  index < items.length - 1 && "border-b border-border/60",
                )}
              >
                <span
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full",
                    unreadFlag ? "bg-primary" : "bg-transparent",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-sm",
                      unreadFlag ? "font-bold text-foreground" : "font-semibold text-foreground",
                    )}
                  >
                    {item.supplierProduct?.title ?? item.title}
                  </span>
                  <span className="mt-1 block truncate text-[12px] text-muted-foreground">
                    {[
                      item.status === "CLOSED" ? "پاسخ‌داده‌شده" : null,
                      qty,
                      item.targetBusiness?.name,
                      formatMarketplaceDate(item.createdAt),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  {item.description ? (
                    <span className="mt-1 block truncate text-[11px] text-muted-foreground/80">
                      {item.description}
                    </span>
                  ) : null}
                </span>
                <ChevronLeft className="mt-1 size-4 shrink-0 text-muted-foreground/45" />
              </Link>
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
      "relative flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12px] font-semibold transition",
      active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
    )}
  >
    {icon}
    {label}
    {badge > 0 ? (
      <span className="absolute -left-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
        {badge > 99 ? "۹۹+" : badge.toLocaleString("fa-IR")}
      </span>
    ) : null}
  </button>
);

const InquiryListSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-border bg-card">
    {Array.from({ length: 4 }).map((_, index) => (
      <div key={index} className="space-y-2 border-b border-border/60 px-3.5 py-3 last:border-0">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    ))}
  </div>
);
