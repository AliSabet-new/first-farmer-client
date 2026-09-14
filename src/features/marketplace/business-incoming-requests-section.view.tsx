"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import type { BusinessKind } from "@/features/businesses/business-kind";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import type { PriceUnit } from "@/features/businesses/types";
import { CreateProposalSheet } from "@/features/marketplace/create-proposal-sheet.view";
import { useIncomingMarketplaceRequests } from "@/features/marketplace/api/use-marketplace.api";
import { MarketplaceRequestCard } from "@/features/marketplace/components/marketplace-request-card.view";
import { SupplierRfpCreditsCard } from "@/features/marketplace/supplier-rfp-credits-card.view";
import { buildRequestDetailHref } from "@/features/marketplace/marketplace-urls.utils";
import { filterIncomingSupplierRfpItems, getSupplyRemainingQuantity } from "@/features/marketplace/marketplace-request.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { buildBusinessManageHref } from "@/features/businesses/business-kind";
import { useSupplierTrustSummary } from "@/features/trust/api/use-supplier-trust.api";
import { VerifyToAccessRequestsGate } from "@/features/trust/components/verify-to-access-requests-gate.view";
import { TRUST_LEVEL } from "@/features/trust/trust.types";

type BusinessIncomingRequestsSectionProps = {
  kind: BusinessKind;
  businessId?: number;
  enabled?: boolean;
  hideHeading?: boolean;
};

const promoScore = (
  tier?: string | null,
  pinUntil?: string | null,
  quickUntil?: string | null,
) => {
  const now = Date.now();
  if (tier === "PINNED" && pinUntil && new Date(pinUntil).getTime() > now)
    return 2;
  if (tier === "QUICK" && quickUntil && new Date(quickUntil).getTime() > now)
    return 1;
  return 0;
};

export const BusinessIncomingRequestsSection = ({
  kind,
  businessId: businessIdProp,
  enabled = true,
  hideHeading = false,
}: BusinessIncomingRequestsSectionProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { data: businesses = [] } = useMyBusinesses();
  const businessId =
    businessIdProp ?? businesses.find((b) => b.status === "ACTIVE")?.id ?? 0;
  const { data: trust, isLoading: trustLoading } = useSupplierTrustSummary(
    businessId,
    { enabled: enabled && businessId > 0, kind },
  );
  const isVerified =
    (trust?.trustLevel ?? TRUST_LEVEL.BASE) >= TRUST_LEVEL.VERIFIED;
  const incomingQuery = useIncomingMarketplaceRequests(
    enabled && isVerified,
    "PRODUCT",
    kind,
  );
  const requiresVerification =
    incomingQuery.data?.requiresVerification ||
    (!trustLoading && !isVerified);

  const [proposalSheet, setProposalSheet] = useState<{
    requestId: number;
    title: string;
    remainingQuantity?: number | string | null;
    unit?: PriceUnit | null;
  } | null>(null);

  const items = useMemo(() => {
    const rows = incomingQuery.data?.items ?? [];
    return [...filterIncomingSupplierRfpItems(rows, profile?.id)].sort(
      (a, b) => {
        const boost =
          promoScore(b.promotionTier, b.pinUntil, b.quickUntil) -
          promoScore(a.promotionTier, a.pinUntil, a.quickUntil);
        if (boost !== 0) return boost;
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },
    );
  }, [incomingQuery.data?.items, profile?.id]);

  const displayItems = items;
  const quota = incomingQuery.data?.quota;
  const completeHref =
    businessId > 0
      ? `/profile/business/${businessId}/complete?kind=${kind}`
      : "/profile/business";

  const requestHref = (requestId: number) =>
    buildRequestDetailHref(requestId, {
      stack: kind,
      from: "business",
      fromTab: "requests",
    });

  return (
    <section>
      {hideHeading ? null : (
        <div className="mb-2.5 flex items-center justify-between px-0.5">
          <h3 className="text-[12px] font-bold text-emerald-900/70">
            پیشنهاد تأمین
          </h3>
          {items.length > 0 ? (
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {items.length.toLocaleString("fa-IR")}
            </span>
          ) : null}
        </div>
      )}

      {requiresVerification ? (
        <VerifyToAccessRequestsGate
          variant="supplier"
          verifyHref={completeHref}
          trustLevel={trust?.trustLevel}
          reviewStatus={trust?.specialtyReviewStatus}
          rejectReason={trust?.specialtyRejectReason}
          isLoading={trustLoading}
          forceGate
        />
      ) : null}

      {!requiresVerification && kind === "PRODUCT" && quota?.enforceQuota ? (
        <div className="mb-3">
          <SupplierRfpCreditsCard
            returnPath={
              businessId > 0
                ? buildBusinessManageHref(businessId, "PRODUCT")
                : "/profile/business"
            }
          />
        </div>
      ) : null}

      {!requiresVerification && quota?.enforceQuota && kind === "PRODUCT" ? (
        <p className="mb-2.5 px-0.5 text-[11px] text-muted-foreground">
          سهمیه باقی‌مانده:{" "}
          {(quota.totalRemaining ?? 0).toLocaleString("fa-IR")}
        </p>
      ) : null}

      {!requiresVerification && incomingQuery.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-48 w-full rounded-3xl" />
          <Skeleton className="h-48 w-full rounded-3xl" />
        </div>
      ) : !requiresVerification && incomingQuery.isError ? (
        <div className="rounded-3xl border border-rose-100 bg-white px-4 py-8 text-center shadow-sm">
          <span className="mx-auto flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
            <ClipboardList className="size-5" />
          </span>
          <p className="mt-3 text-[13px] text-slate-700">
            دریافت درخواست‌ها ممکن نشد
          </p>
          <p className="mx-auto mt-1 max-w-xs text-[11px] leading-5 text-slate-400">
            اتصال را بررسی کنید و دوباره تلاش کنید.
          </p>
          <button
            type="button"
            className="mt-4 text-[12px] font-semibold text-emerald-700 underline-offset-2 hover:underline"
            onClick={() => void incomingQuery.refetch()}
          >
            تلاش مجدد
          </button>
        </div>
      ) : !requiresVerification && displayItems.length === 0 ? (
        <div className="rounded-3xl border border-slate-100 bg-white px-4 py-8 text-center shadow-sm">
          <span className="mx-auto flex size-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
            <ClipboardList className="size-5" />
          </span>
          <p className="mt-3 text-[13px] text-slate-500">
            درخواست ورودی ندارید
          </p>
          <p className="mx-auto mt-1 max-w-xs text-[11px] leading-5 text-slate-400">
            وقتی خریداران برای این کسب‌وکار درخواست تأمین بفرستند، اینجا دیده
            می‌شود.
          </p>
        </div>
      ) : !requiresVerification ? (
        <div className="space-y-3">
          {displayItems.map((request) => (
            <MarketplaceRequestCard
              key={request.id}
              request={request}
              href={requestHref(request.id)}
              mode="incoming"
              unread={Boolean(request.supplierUnread)}
              onOpenDetails={() => router.push(requestHref(request.id))}
              onPropose={
                request.hasMyPendingBid
                  ? undefined
                  : () =>
                      setProposalSheet({
                        requestId: request.id,
                        title: request.title,
                        remainingQuantity: getSupplyRemainingQuantity(request),
                        unit: request.unit,
                      })
              }
            />
          ))}
        </div>
      ) : null}

      {proposalSheet ? (
        <CreateProposalSheet
          open
          onOpenChange={(open) => !open && setProposalSheet(null)}
          requestId={proposalSheet.requestId}
          requestTitle={proposalSheet.title}
          businesses={businesses.filter((b) => b.status === "ACTIVE")}
          remainingQuantity={proposalSheet.remainingQuantity}
          unit={proposalSheet.unit}
          stack={kind}
        />
      ) : null}
    </section>
  );
};
