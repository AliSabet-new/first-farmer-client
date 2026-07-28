"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MARKETPLACE_DELIVERY_MODE_LABELS,
  MARKETPLACE_PRICE_PREFERENCE_LABELS,
  formatPrice,
  MARKETPLACE_PROPOSAL_STATUS_LABELS,
  MARKETPLACE_REQUEST_STATUS_LABELS,
  MARKETPLACE_VISIBILITY_LABELS,
  PRICE_UNIT_LABELS,
  SUPPLIER_ROLE_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import {
  useAcceptProposal,
  useCancelMarketplaceRequest,
  useMarketplaceRequestDetail,
} from "@/features/marketplace/api/use-marketplace.api";
import { cn } from "@/lib/utils";

export type RequestDetailPageViewProps = {
  requestId: number;
};

export const RequestDetailPageView = ({ requestId }: RequestDetailPageViewProps) => {
  const router = useRouter();
  const { data: request, isLoading, isError } = useMarketplaceRequestDetail(requestId);
  const { mutate: acceptProposal, isPending: accepting, variables: acceptingId } =
    useAcceptProposal(requestId);
  const { mutate: cancelRequest, isPending: cancelling } = useCancelMarketplaceRequest(requestId);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md space-y-4 px-4 py-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-sm text-muted-foreground">درخواست یافت نشد</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/profile/requests")}>
          بازگشت
        </Button>
      </div>
    );
  }

  const proposals = request.proposals ?? [];
  const canAccept = request.status === "OPEN";
  const fulfilled = request.status === "FULFILLED";

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-10" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-3 py-3">
          <button
            type="button"
            onClick={() => router.push("/profile/requests")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-bold">{request.title}</h1>
            <p className="text-[11px] text-muted-foreground">
              {MARKETPLACE_REQUEST_STATUS_LABELS[request.status]}
            </p>
          </div>
        </div>
      </header>

      <main className="space-y-4 px-4 py-4">
        <section className="rounded-2xl border border-border bg-card p-4 text-sm">
          <DetailRow label="نوع" value={MARKETPLACE_VISIBILITY_LABELS[request.visibility]} />
          {request.productType ? <DetailRow label="نوع محصول" value={request.productType} /> : null}
          {request.quantity ? (
            <DetailRow
              label="مقدار"
              value={`${Number(request.quantity).toLocaleString("fa-IR")} ${request.unit ? PRICE_UNIT_LABELS[request.unit] : ""}`}
            />
          ) : null}
          {request.cityName || request.provinceName ? (
            <DetailRow
              label="محل تحویل"
              value={[request.provinceName, request.cityName].filter(Boolean).join("، ")}
            />
          ) : null}
          {request.deliveryMode ? (
            <DetailRow label="زمان تحویل" value={MARKETPLACE_DELIVERY_MODE_LABELS[request.deliveryMode]} />
          ) : null}
          {request.pricePreference ? (
            <DetailRow
              label="وضعیت قیمت"
              value={
                request.pricePreference === "HAS_PRICE" && request.budgetPrice
                  ? `${MARKETPLACE_PRICE_PREFERENCE_LABELS[request.pricePreference]} · ${formatPrice(request.budgetPrice)}`
                  : MARKETPLACE_PRICE_PREFERENCE_LABELS[request.pricePreference]
              }
            />
          ) : null}
          {request.targetSupplierRoles?.length ? (
            <DetailRow
              label="تأمین‌کنندگان هدف"
              value={request.targetSupplierRoles.map((role) => SUPPLIER_ROLE_LABELS[role]).join("، ")}
            />
          ) : null}
          {request.description ? (
            <div className="mt-3 border-t border-border/60 pt-3">
              <p className="text-[11px] font-medium text-muted-foreground">مشخصات</p>
              <p className="mt-1 text-xs leading-5 text-foreground/90">{request.description}</p>
            </div>
          ) : null}
          {canAccept ? (
            <Button
              variant="outline"
              size="sm"
              className="mt-4 w-full text-rose-600"
              disabled={cancelling}
              onClick={() => cancelRequest()}
            >
              {cancelling ? <Loader2 className="size-4 animate-spin" /> : null}
              لغو درخواست
            </Button>
          ) : null}
          {fulfilled ? (
            <Button asChild variant="outline" size="sm" className="mt-4 w-full">
              <Link href="/profile/orders">مشاهده سفارش‌ها</Link>
            </Button>
          ) : null}
        </section>

        <section className="space-y-3">
          <h2 className="px-0.5 text-sm font-bold">
            پیشنهادها ({proposals.length.toLocaleString("fa-IR")})
          </h2>
          {proposals.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-xs text-muted-foreground">
              هنوز پیشنهادی دریافت نشده
            </p>
          ) : (
            proposals.map((proposal) => {
              const isAccepting = accepting && acceptingId === proposal.id;
              return (
                <div key={proposal.id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {proposal.business?.name ?? `تأمین‌کننده #${proposal.businessId}`}
                      </p>
                      <p className="mt-1 text-lg font-bold text-primary">
                        {formatPrice(proposal.price)}
                      </p>
                      {proposal.deliveryDays ? (
                        <p className="text-xs text-muted-foreground">
                          تحویل: {proposal.deliveryDays.toLocaleString("fa-IR")} روز
                        </p>
                      ) : null}
                      {proposal.message ? (
                        <p className="mt-2 text-xs text-muted-foreground">{proposal.message}</p>
                      ) : null}
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        proposal.status === "PENDING" && "bg-amber-50 text-amber-700",
                        proposal.status === "ACCEPTED" && "bg-emerald-50 text-emerald-700",
                        proposal.status === "REJECTED" && "bg-rose-50 text-rose-700",
                      )}
                    >
                      {MARKETPLACE_PROPOSAL_STATUS_LABELS[proposal.status]}
                    </span>
                  </div>
                  {canAccept && proposal.status === "PENDING" ? (
                    <Button
                      size="sm"
                      className="mt-3 w-full"
                      disabled={isAccepting}
                      onClick={() =>
                        acceptProposal(proposal.id, {
                          onSuccess: (data) => {
                            if (data?.orderId) router.push("/profile/orders");
                          },
                        })
                      }
                    >
                      {isAccepting ? <Loader2 className="size-4 animate-spin" /> : null}
                      پذیرش و ایجاد سفارش
                    </Button>
                  ) : null}
                </div>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
};

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-3 py-1">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-medium">{value}</span>
  </div>
);
