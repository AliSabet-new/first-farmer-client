"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, MapPin } from "lucide-react";

import {
  ProfileListingsEmpty,
  ProfileListingsShell,
  ProfileListingsSkeleton,
} from "@/features/profile/listings/components/profile-listings-shell.view";
import {
  MARKETPLACE_DELIVERY_MODE_LABELS,
  MARKETPLACE_REQUEST_APPROVAL_LABELS,
  MARKETPLACE_REQUEST_STATUS_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { useMyMarketplaceRequests } from "@/features/marketplace/api/use-marketplace.api";
import { formatSupplyRequestType } from "@/features/marketplace/components/supply-request-form.shared";
import {
  formatMarketplaceDate,
  isMarketplaceRequestExpired,
} from "@/features/marketplace/marketplace-request.utils";

export const ProfileRequestsPageView = () => {
  const product = useMyMarketplaceRequests("PRODUCT", "PRODUCT");
  const inputs = useMyMarketplaceRequests("PRODUCT", "INPUTS");
  const items = useMemo(() => {
    const merged = [...product.items, ...inputs.items];
    return merged.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [product.items, inputs.items]);
  const isInitialLoading = product.isInitialLoading || inputs.isInitialLoading;
  const isEmpty = !isInitialLoading && items.length === 0;

  return (
    <ProfileListingsShell
      title="درخواست‌های من"
      subtitle="درخواست‌هایی که خودتان برای دریافت پیشنهاد ثبت کرده‌اید"
      newHref="/suppliers/request"
      newLabel="ثبت درخواست تأمین"
      backHref="/profile"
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
        <div className="divide-y divide-border/70">
          {items.map((request) => {
            const expired = isMarketplaceRequestExpired(request.expiresAt);
            const location = [request.provinceName, request.cityName].filter(Boolean).join("، ");
            return (
              <Link
                key={`${request.businessKind ?? "PRODUCT"}-${request.id}`}
                href={`/profile/requests/${request.id}${
                  request.businessKind === "INPUTS" ? "?stack=INPUTS" : ""
                }`}
                className="flex items-start justify-between gap-3 py-4 transition active:opacity-70"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-6">{request.title}</p>
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    {[
                      formatSupplyRequestType(request.businessKind, request.productType),
                      request.quantity
                        ? `${Number(request.quantity).toLocaleString("fa-IR")} ${
                            request.unit ? PRICE_UNIT_LABELS[request.unit] : ""
                          }`
                        : null,
                      request.deliveryMode
                        ? MARKETPLACE_DELIVERY_MODE_LABELS[request.deliveryMode]
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {location ? (
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                      <MapPin className="size-3 shrink-0" />
                      {location}
                    </p>
                  ) : null}
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    {[
                      MARKETPLACE_REQUEST_APPROVAL_LABELS[request.approvalStatus ?? "PENDING"],
                      MARKETPLACE_REQUEST_STATUS_LABELS[request.status],
                      expired && request.status === "OPEN" ? "منقضی" : null,
                      formatMarketplaceDate(request.expiresAt) && request.status === "OPEN"
                        ? `تا ${formatMarketplaceDate(request.expiresAt)}`
                        : null,
                      request.proposalsCount != null
                        ? `${request.proposalsCount.toLocaleString("fa-IR")} پیشنهاد`
                        : null,
                      request.remainingQuantity != null
                        ? `باقی‌مانده ${Number(request.remainingQuantity).toLocaleString("fa-IR")}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <ChevronLeft className="mt-1 size-4 shrink-0 text-muted-foreground/45" />
              </Link>
            );
          })}
        </div>
      ) : null}
    </ProfileListingsShell>
  );
};
