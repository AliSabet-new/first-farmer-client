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
import { useProfile } from "@/features/profile/api/use-profile.api";

type BusinessIncomingRequestsSectionProps = {
  kind: BusinessKind;
  enabled?: boolean;
  hideHeading?: boolean;
};

export const BusinessIncomingRequestsSection = ({
  kind,
  enabled = true,
  hideHeading = false,
}: BusinessIncomingRequestsSectionProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { data: businesses = [] } = useMyBusinesses();
  const incomingQuery = useIncomingMarketplaceRequests(
    enabled,
    "PRODUCT",
    kind,
  );

  const [proposalSheet, setProposalSheet] = useState<{
    requestId: number;
    title: string;
    remainingQuantity?: number | string | null;
    unit?: PriceUnit | null;
  } | null>(null);

  const items = useMemo(() => {
    const myUserId = profile?.id;
    const rows = incomingQuery.data ?? [];
    return [...rows]
      .filter((row) => {
        if (row.kind === "PRICE_INQUIRY" || row.requestKind === "PRICE_INQUIRY") return false;
        if (myUserId != null && row.requesterUserId === myUserId) return false;
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [incomingQuery.data, profile?.id]);

  const openItems = useMemo(
    () => items.filter((item) => item.status === "OPEN"),
    [items],
  );
  const displayItems = openItems.length > 0 ? openItems : items.slice(0, 8);

  const requestHref = (requestId: number) => {
    const params = new URLSearchParams({ from: "business" });
    if (kind === "INPUTS") params.set("stack", "INPUTS");
    return `/profile/requests/${requestId}?${params.toString()}`;
  };

  return (
    <section>
      {hideHeading ? null : (
        <div className="mb-2.5 flex items-center justify-between px-0.5">
          <h3 className="text-[12px] font-bold text-emerald-900/70">پیشنهاد تامین</h3>
          {items.length > 0 ? (
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {items.length.toLocaleString("fa-IR")}
            </span>
          ) : null}
        </div>
      )}

      {incomingQuery.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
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
              key={`${kind}-${request.id}`}
              request={request}
              href={requestHref(request.id)}
              mode="incoming"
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
