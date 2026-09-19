"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ClipboardList } from "lucide-react";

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
import {
  buildRequestDetailHref,
  parseProfileRequestsScope,
  parseSupplyStack,
  profileSupplyRequestsPath,
  supplyRequestAgainPath,
  type ProfileRequestsScope,
} from "@/features/marketplace/marketplace-urls.utils";
import { cn } from "@/lib/utils";

const SCOPE_OPTIONS: Array<{ id: ProfileRequestsScope; label: string }> = [
  { id: "active", label: "فعال" },
  { id: "history", label: "تاریخچه" },
];

const isSupplyActive = (item: MarketplaceRequest) => {
  if (isMarketplaceRequestExpiredState(item)) return false;
  if (item.status === "CANCELLED" || item.status === "CLOSED") return false;
  if (isPriceInquiryRequest(item)) {
    return item.status === "OPEN";
  }
  const phase = resolveSupplyFulfillmentPhase(item);
  return phase === "AWAITING" || phase === "IN_PROGRESS";
};

const isSupplyHistory = (item: MarketplaceRequest) => !isSupplyActive(item);

/** Supply (تأمین) list with Active | History only. */
export const ProfileSupplyRequestsPanel = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scope = parseProfileRequestsScope(searchParams.get("scope"));

  const outgoingProduct = useMyMarketplaceRequests("PRODUCT", "PRODUCT");
  const outgoingInputs = useMyMarketplaceRequests("PRODUCT", "INPUTS");
  const outgoingEquipment = useMyMarketplaceRequests("PRODUCT", "EQUIPMENT");

  const items = useMemo(() => {
    return [
      ...outgoingProduct.items,
      ...outgoingInputs.items,
      ...outgoingEquipment.items,
    ].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [
    outgoingProduct.items,
    outgoingInputs.items,
    outgoingEquipment.items,
  ]);

  const filteredItems = useMemo(() => {
    return items.filter((item) =>
      scope === "history" ? isSupplyHistory(item) : isSupplyActive(item),
    );
  }, [items, scope]);

  const counts = useMemo(() => {
    let active = 0;
    let history = 0;
    for (const item of items) {
      if (isSupplyActive(item)) active += 1;
      else history += 1;
    }
    return { active, history };
  }, [items]);

  const isLoading =
    outgoingProduct.isInitialLoading ||
    outgoingInputs.isInitialLoading ||
    outgoingEquipment.isInitialLoading;
  const isError =
    outgoingProduct.isError ||
    outgoingInputs.isError ||
    outgoingEquipment.isError;
  const hasAny = items.length > 0;
  const isFilterEmpty =
    !isLoading && !isError && hasAny && filteredItems.length === 0;
  const isTrulyEmpty = !isLoading && !isError && !hasAny;

  const setScope = (next: ProfileRequestsScope) => {
    router.replace(profileSupplyRequestsPath({ scope: next }), {
      scroll: false,
    });
  };

  const requestHref = (request: MarketplaceRequest) =>
    buildRequestDetailHref(request.id, {
      stack: parseSupplyStack(request.businessKind),
    });

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-200/70 p-1">
        {SCOPE_OPTIONS.map((option) => {
          const active = scope === option.id;
          const count = counts[option.id];
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setScope(option.id)}
              className={cn(
                "rounded-xl px-2 py-2.5 text-[13px] font-bold transition",
                active
                  ? "bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-100"
                  : "text-slate-500 hover:text-slate-700",
              )}
            >
              {option.label}
              <span className="ms-1 tabular-nums opacity-80">
                ({count.toLocaleString("fa-IR")})
              </span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : null}

      {!isLoading && isError ? (
        <section className="rounded-3xl border border-dashed border-rose-200 bg-rose-50/60 px-6 py-10 text-center">
          <h2 className="text-[15px] font-bold text-rose-800">
            دریافت درخواست‌ها ناموفق بود
          </h2>
          <p className="mt-2 text-[12px] text-rose-700/80">
            {outgoingProduct.error?.message ||
              outgoingInputs.error?.message ||
              outgoingEquipment.error?.message ||
              "لطفاً دوباره تلاش کنید."}
          </p>
        </section>
      ) : null}

      {!isLoading && isTrulyEmpty ? (
        <section className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-sm">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <ClipboardList className="size-7" />
          </span>
          <h2 className="mt-4 text-[15px] font-bold text-foreground">
            درخواست تأمینی ندارید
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
            <Button asChild variant="outline" className="rounded-2xl px-6">
              <Link href="/equipment-suppliers/request">درخواست تجهیزات</Link>
            </Button>
          </div>
        </section>
      ) : null}

      {!isLoading && isFilterEmpty ? (
        <section className="rounded-3xl border border-dashed border-border bg-card px-6 py-10 text-center shadow-sm">
          <h2 className="text-[15px] font-bold text-foreground">
            {scope === "active"
              ? "درخواست فعالی ندارید"
              : "تاریخچه‌ای ثبت نشده"}
          </h2>
          <p className="mx-auto mt-2 max-w-xs text-[12px] leading-6 text-muted-foreground">
            {scope === "active"
              ? "درخواست‌های تکمیل‌شده، لغو‌شده یا منقضی در تاریخچه هستند."
              : "هنوز درخواست پایان‌یافته‌ای ندارید."}
          </p>
          {scope === "active" && counts.history > 0 ? (
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-2xl"
              onClick={() => setScope("history")}
            >
              مشاهده تاریخچه
            </Button>
          ) : null}
          {scope === "history" && counts.active > 0 ? (
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-2xl"
              onClick={() => setScope("active")}
            >
              مشاهده فعال‌ها
            </Button>
          ) : null}
        </section>
      ) : null}

      {!isLoading && filteredItems.length > 0 ? (
        <div className="space-y-2.5">
          {filteredItems.map((request) => (
            <MarketplaceRequestCard
              key={`${request.businessKind ?? "PRODUCT"}-${request.id}`}
              request={request}
              href={requestHref(request)}
              mode="outgoing"
              againHref={
                scope === "history"
                  ? supplyRequestAgainPath(
                      request.id,
                      parseSupplyStack(request.businessKind),
                    )
                  : null
              }
              showCancel={scope === "active"}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};
