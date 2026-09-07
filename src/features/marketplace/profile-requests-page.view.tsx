"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, ClipboardList } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { MarketplaceRequest } from "@/features/businesses/types";
import { useMyMarketplaceRequests } from "@/features/marketplace/api/use-marketplace.api";
import { MarketplaceRequestCard } from "@/features/marketplace/components/marketplace-request-card.view";
import {
  isMarketplaceRequestExpiredState,
  isPriceInquiryRequest,
  resolveSupplyFulfillmentPhase,
} from "@/features/marketplace/marketplace-request.utils";
import { buildRequestDetailHref, parseSupplyStack } from "@/features/marketplace/marketplace-urls.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

type StatusFilter =
  | "all"
  | "AWAITING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CLOSED"
  | "CANCELLED"
  | "EXPIRED";

const STATUS_OPTIONS: Array<{ id: StatusFilter; label: string }> = [
  { id: "all", label: "همه" },
  { id: "AWAITING", label: "در انتظار تأمین" },
  { id: "IN_PROGRESS", label: "در حال تأمین" },
  { id: "COMPLETED", label: "تکمیل‌شده" },
  { id: "CLOSED", label: "بسته" },
  { id: "CANCELLED", label: "لغو‌شده" },
  { id: "EXPIRED", label: "منقضی" },
];

const parseStatus = (value: string | null): StatusFilter => {
  if (
    value === "AWAITING" ||
    value === "IN_PROGRESS" ||
    value === "COMPLETED" ||
    value === "CLOSED" ||
    value === "CANCELLED" ||
    value === "EXPIRED" ||
    // legacy query params
    value === "OPEN" ||
    value === "ORDERED"
  ) {
    if (value === "OPEN") return "AWAITING";
    if (value === "ORDERED") return "COMPLETED";
    return value as StatusFilter;
  }
  return "all";
};

const matchesFilter = (item: MarketplaceRequest, filter: StatusFilter) => {
  if (filter === "all") return true;
  if (isPriceInquiryRequest(item)) {
    if (filter === "CLOSED") {
      return (
        item.status === "CLOSED" ||
        (item.proposalsCount ?? 0) > 0 ||
        (item.proposals?.length ?? 0) > 0
      );
    }
    if (filter === "CANCELLED") return item.status === "CANCELLED";
    if (filter === "EXPIRED") return isMarketplaceRequestExpiredState(item);
    if (filter === "AWAITING") {
      return item.status === "OPEN" && !isMarketplaceRequestExpiredState(item);
    }
    return false;
  }

  if (filter === "EXPIRED") return isMarketplaceRequestExpiredState(item);
  if (filter === "CANCELLED") return item.status === "CANCELLED";
  if (filter === "CLOSED") return item.status === "CLOSED";

  const phase = resolveSupplyFulfillmentPhase(item);
  if (filter === "AWAITING") return phase === "AWAITING" && !isMarketplaceRequestExpiredState(item);
  if (filter === "IN_PROGRESS") return phase === "IN_PROGRESS";
  if (filter === "COMPLETED") return phase === "COMPLETED" || item.status === "ORDERED";
  return false;
};

export const ProfileRequestsPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const goBack = useNavigateBack("/profile");
  const status = parseStatus(searchParams.get("status"));

  const outgoingProduct = useMyMarketplaceRequests("PRODUCT", "PRODUCT");
  const outgoingInputs = useMyMarketplaceRequests("PRODUCT", "INPUTS");

  const items = useMemo(() => {
    return [...outgoingProduct.items, ...outgoingInputs.items].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [outgoingProduct.items, outgoingInputs.items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => matchesFilter(item, status));
  }, [items, status]);

  const counts = useMemo(() => {
    const result = {
      all: items.length,
      AWAITING: 0,
      IN_PROGRESS: 0,
      COMPLETED: 0,
      CLOSED: 0,
      CANCELLED: 0,
      EXPIRED: 0,
    };
    for (const item of items) {
      for (const key of [
        "AWAITING",
        "IN_PROGRESS",
        "COMPLETED",
        "CLOSED",
        "CANCELLED",
        "EXPIRED",
      ] as const) {
        if (matchesFilter(item, key)) result[key] += 1;
      }
    }
    return result;
  }, [items]);

  const isLoading =
    outgoingProduct.isInitialLoading || outgoingInputs.isInitialLoading;
  const isEmpty = !isLoading && filteredItems.length === 0;

  const setStatus = (next: StatusFilter) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("tab");
    if (next === "all") params.delete("status");
    else params.set("status", next);
    const qs = params.toString();
    router.replace(qs ? `/profile/requests?${qs}` : "/profile/requests", {
      scroll: false,
    });
  };

  const requestHref = (request: MarketplaceRequest) =>
    buildRequestDetailHref(request.id, {
      stack: parseSupplyStack(request.businessKind),
    });

  return (
    <div
      className="relative mx-auto min-h-dvh w-full max-w-md bg-background pb-28"
      dir="rtl"
    >
      <header
        className="fixed inset-x-0 top-0 z-20 mx-auto w-full max-w-md border-b border-border bg-background/95 backdrop-blur"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={goBack}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 truncate text-center text-[15px] font-bold">
            درخواست‌های من
          </h1>
          <div className="size-9 shrink-0" aria-hidden />
        </div>

        <div className="flex gap-1 overflow-x-auto px-3 pb-2.5 pt-1 scrollbar-none">
          {STATUS_OPTIONS.filter(
            (option) =>
              option.id === "all" ||
              counts[option.id] > 0 ||
              status === option.id,
          ).map((option) => {
            const active = status === option.id;
            const count = counts[option.id];
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setStatus(option.id)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition",
                  active
                    ? "bg-foreground text-background"
                    : "bg-muted/70 text-muted-foreground hover:bg-muted",
                )}
              >
                {option.label}
                <span className="ms-1 tabular-nums opacity-80">
                  {count.toLocaleString("fa-IR")}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="space-y-3 px-4 py-4 pt-[calc(6.5rem+env(safe-area-inset-top))]">
        {isLoading ? (
          <div className="space-y-2.5">
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-20 w-full rounded-2xl" />
          </div>
        ) : null}

        {!isLoading && isEmpty ? (
          <section className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-sm">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <ClipboardList className="size-7" />
            </span>
            <h2 className="mt-4 text-[15px] font-bold text-foreground">
              درخواستی ندارید
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-[12px] leading-6 text-muted-foreground">
              نیاز خود را ثبت کنید تا تأمین‌کنندگان پیشنهاد قیمت بفرستند.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button asChild className="rounded-2xl px-6">
                <Link href="/product-suppliers/request">درخواست محصول</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-2xl px-6">
                <Link href="/inputs-suppliers/request">درخواست نهاده</Link>
              </Button>
            </div>
          </section>
        ) : null}

        {!isLoading && filteredItems.length > 0 ? (
          <div className="mt-4 space-y-2.5">
            {filteredItems.map((request) => (
              <MarketplaceRequestCard
                key={`${request.businessKind ?? "PRODUCT"}-${request.id}`}
                request={request}
                href={requestHref(request)}
                mode="outgoing"
              />
            ))}
          </div>
        ) : null}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};
