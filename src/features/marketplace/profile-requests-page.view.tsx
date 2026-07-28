"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import {
  ProfileListingsEmpty,
  ProfileListingsLoadMore,
  ProfileListingsShell,
  ProfileListingsSkeleton,
} from "@/features/profile/listings/components/profile-listings-shell.view";
import {
  MARKETPLACE_REQUEST_STATUS_LABELS,
  MARKETPLACE_VISIBILITY_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { useMyMarketplaceRequests } from "@/features/marketplace/api/use-marketplace.api";
import { cn } from "@/lib/utils";

export const ProfileRequestsPageView = () => {
  const { items, isInitialLoading, isEmpty, canLoadMore, isFetchingNextPage, fetchNextPage } =
    useMyMarketplaceRequests();

  return (
    <ProfileListingsShell
      title="درخواست‌های تأمین من"
      subtitle="نیازهایی که برای دریافت پیشنهاد از تأمین‌کنندگان ثبت کرده‌اید"
      newHref="/suppliers/request"
      newLabel="ثبت درخواست تأمین"
      backHref="/profile/business"
    >
      {isInitialLoading ? <ProfileListingsSkeleton /> : null}

      {!isInitialLoading && isEmpty ? (
        <ProfileListingsEmpty
          title="هنوز درخواست تأمینی ثبت نکرده‌اید"
          description="از صفحه درخواست تأمین، نیاز خود را ثبت کنید تا تأمین‌کنندگان مناسب برای شما پیشنهاد بفرستند."
          actionHref="/suppliers/request"
          actionLabel="ثبت درخواست تأمین"
        />
      ) : null}

      {!isInitialLoading && items.length > 0 ? (
        <div className="space-y-3">
          {items.map((request) => (
            <Link
              key={request.id}
              href={`/profile/requests/${request.id}`}
              className={cn(
                "block rounded-xl border border-border bg-card p-4 transition",
                "hover:border-primary/30 active:scale-[0.99]",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{request.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {request.quantity
                      ? `${Number(request.quantity).toLocaleString("fa-IR")} ${
                          request.unit ? PRICE_UNIT_LABELS[request.unit] : ""
                        }`
                      : "بدون مقدار"}
                    {" · "}
                    {MARKETPLACE_VISIBILITY_LABELS[request.visibility]}
                  </p>
                </div>
                <ChevronLeft className="size-4 shrink-0 text-muted-foreground/50" />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 font-medium",
                    request.status === "OPEN" && "bg-amber-50 text-amber-700",
                    request.status === "FULFILLED" && "bg-emerald-50 text-emerald-700",
                    (request.status === "CLOSED" || request.status === "CANCELLED") &&
                      "bg-slate-100 text-slate-600",
                  )}
                >
                  {MARKETPLACE_REQUEST_STATUS_LABELS[request.status]}
                </span>
                {request.proposalsCount != null ? (
                  <span className="text-muted-foreground">
                    {request.proposalsCount.toLocaleString("fa-IR")} پیشنهاد
                  </span>
                ) : null}
              </div>
            </Link>
          ))}
          <ProfileListingsLoadMore
            canLoadMore={canLoadMore}
            isLoading={isFetchingNextPage}
            onLoadMore={() => fetchNextPage()}
          />
        </div>
      ) : null}
    </ProfileListingsShell>
  );
};
