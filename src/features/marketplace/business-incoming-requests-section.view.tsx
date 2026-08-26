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
import {
  isMarketplaceRequestExpired,
  toQuantityNumber,
} from "@/features/marketplace/marketplace-request.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { buildBusinessManageHref } from "@/features/businesses/business-kind";

type BusinessIncomingRequestsSectionProps = {
  kind: BusinessKind;
  enabled?: boolean;
  hideHeading?: boolean;
};

const promoScore = (tier?: string | null, pinUntil?: string | null, quickUntil?: string | null) => {
  const now = Date.now();
  if (tier === "PINNED" && pinUntil && new Date(pinUntil).getTime() > now) return 2;
  if (tier === "QUICK" && quickUntil && new Date(quickUntil).getTime() > now) return 1;
  return 0;
};

export const BusinessIncomingRequestsSection = ({
  kind,
  enabled = true,
  hideHeading = false,
}: BusinessIncomingRequestsSectionProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { data: businesses = [] } = useMyBusinesses();
  const incomingQuery = useIncomingMarketplaceRequests(enabled, "PRODUCT", kind);

  const [proposalSheet, setProposalSheet] = useState<{
    requestId: number;
    title: string;
    remainingQuantity?: number | string | null;
    unit?: PriceUnit | null;
  } | null>(null);

  const items = useMemo(() => {
    const myUserId = profile?.id;
    const rows = incomingQuery.data?.items ?? [];
    return [...rows]
      .filter((row) => {
        if (row.kind === "PRICE_INQUIRY" || row.requestKind === "PRICE_INQUIRY") return false;
        if (myUserId != null && row.requesterUserId === myUserId) return false;
        // Only actionable open RFPs — hide expired / fulfilled / closed.
        if (row.status !== "OPEN") return false;
        if (isMarketplaceRequestExpired(row.expiresAt)) return false;
        const requested = toQuantityNumber(row.quantity);
        const remaining = toQuantityNumber(row.remainingQuantity);
        if (requested > 0 && remaining <= 0) return false;
        return true;
      })
      .sort((a, b) => {
        const boost =
          promoScore(b.promotionTier, b.pinUntil, b.quickUntil) -
          promoScore(a.promotionTier, a.pinUntil, a.quickUntil);
        if (boost !== 0) return boost;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [incomingQuery.data?.items, profile?.id]);

  const displayItems = items;
  const quota = incomingQuery.data?.quota;
  const businessId = businesses.find((b) => b.status === "ACTIVE")?.id;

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
          <h3 className="text-[12px] font-bold text-emerald-900/70">پیشنهاد تأمین</h3>
          {items.length > 0 ? (
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {items.length.toLocaleString("fa-IR")}
            </span>
          ) : null}
        </div>
      )}

      {kind === "PRODUCT" && quota?.enforceQuota ? (
        <div className="mb-3">
          <SupplierRfpCreditsCard
            returnPath={
              businessId != null ? buildBusinessManageHref(businessId, "PRODUCT") : "/profile/business"
            }
          />
        </div>
      ) : null}

      {quota?.enforceQuota && kind === "PRODUCT" ? (
        <p className="mb-2.5 px-0.5 text-[11px] text-muted-foreground">
          سهمیه باقی‌مانده: {(quota.totalRemaining ?? 0).toLocaleString("fa-IR")}
        </p>
      ) : null}

      {incomingQuery.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : displayItems.length === 0 ? (
        <div className="rounded-2xl bg-white/80 px-4 py-8 text-center ring-1 ring-black/[0.04]">
          <span className="mx-auto flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <ClipboardList className="size-5" />
          </span>
          <p className="mt-3 text-[13px] text-muted-foreground">
            درخواست ورودی ندارید
          </p>
          <p className="mx-auto mt-1 max-w-xs text-[11px] leading-5 text-muted-foreground/80">
            وقتی خریداران برای این کسب‌وکار درخواست تأمین بفرستند، اینجا دیده
            می‌شود.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {displayItems.map((request) => (
            <MarketplaceRequestCard
              key={request.id}
              request={request}
              href={requestHref(request.id)}
              mode="incoming"
              unread={Boolean(request.supplierUnread)}
              onOpenDetails={() => router.push(requestHref(request.id))}
              onPropose={() =>
                setProposalSheet({
                  requestId: request.id,
                  title: request.title,
                  remainingQuantity: request.remainingQuantity,
                  unit: request.unit,
                })
              }
            />
          ))}
        </div>
      )}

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
