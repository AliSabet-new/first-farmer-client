"use client";

import { useMemo } from "react";

import {
  ProfileListingsEmpty,
  ProfileListingsShell,
  ProfileListingsSkeleton,
} from "@/features/profile/listings/components/profile-listings-shell.view";
import { useMyMarketplaceRequests } from "@/features/marketplace/api/use-marketplace.api";
import { MarketplaceRequestCard } from "@/features/marketplace/components/marketplace-request-card.view";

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
      subtitle="درخواست‌هایی که برای دریافت پیشنهاد ثبت کرده‌اید"
      newHref="/suppliers/request"
      newLabel="ثبت درخواست تأمین"
      backHref="/profile"
    >
      {isInitialLoading ? <ProfileListingsSkeleton /> : null}

      {!isInitialLoading && isEmpty ? (
        <ProfileListingsEmpty
          title="هنوز درخواست تأمینی ثبت نکرده‌اید"
          description="نیاز خود را ثبت کنید تا تأمین‌کنندگان مناسب برای شما پیشنهاد بفرستند."
          actionHref="/suppliers/request"
          actionLabel="ثبت درخواست تأمین"
        />
      ) : null}

      {!isInitialLoading && items.length > 0 ? (
        <div className="space-y-2.5">
          <p className="px-0.5 text-[12px] leading-6 text-muted-foreground">
            وضعیت هر درخواست، مقدار، محل و تعداد پیشنهادها را اینجا می‌بینید. برای مدیریت، روی کارت بزنید.
          </p>
          {items.map((request) => (
            <MarketplaceRequestCard
              key={`${request.businessKind ?? "PRODUCT"}-${request.id}`}
              request={request}
              href={`/profile/requests/${request.id}${
                request.businessKind === "INPUTS" ? "?stack=INPUTS" : ""
              }`}
              mode="outgoing"
            />
          ))}
        </div>
      ) : null}
    </ProfileListingsShell>
  );
};
