"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import {
  useAcceptEquipmentQuote,
  useCancelEquipmentRequest,
  useCreateEquipmentQuote,
  useEquipmentRequestDetail,
  useRejectEquipmentQuote,
  useWithdrawEquipmentQuote,
} from "@/features/equipment/api/use-equipment.api";
import {
  EQUIPMENT_KIND_LABELS,
  EQUIPMENT_MODE_LABELS,
  EQUIPMENT_QUOTE_STATUS_LABELS,
  EQUIPMENT_REQUEST_STATUS_LABELS,
} from "@/features/equipment/types";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { cn } from "@/lib/utils";

export type EquipmentRequestDetailPageViewProps = {
  requestId: number;
};

export const EquipmentRequestDetailPageView = ({ requestId }: EquipmentRequestDetailPageViewProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { data: request, isLoading, isError } = useEquipmentRequestDetail(requestId);
  const { data: businesses = [] } = useMyBusinesses();
  const acceptQuote = useAcceptEquipmentQuote();
  const rejectQuote = useRejectEquipmentQuote();
  const withdrawQuote = useWithdrawEquipmentQuote();
  const cancelRequest = useCancelEquipmentRequest();
  const createQuote = useCreateEquipmentQuote();

  const [quotePrice, setQuotePrice] = useState("");
  const [quoteMessage, setQuoteMessage] = useState("");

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
        <Button variant="outline" className="mt-4" onClick={() => router.push("/equipment/requests")}>
          بازگشت
        </Button>
      </div>
    );
  }

  const isOwner = profile?.id != null && request.userId === profile.id;
  const quotes = request.quotes ?? [];
  const canManageQuotes = isOwner && (request.status === "OPEN" || request.status === "QUOTED");
  const equipmentBusinesses = businesses.filter(
    (b) => (b.equipmentCapabilities?.length ?? 0) > 0 || b.applicationCategory === "DRONE" || b.applicationCategory === "COMBINE",
  );
  const defaultBusinessId = equipmentBusinesses[0]?.id ?? businesses[0]?.id;
  const myPendingQuote = quotes.find(
    (q) => q.status === "PENDING" && profile?.id != null && q.providerUserId === profile.id,
  );
  const canQuote =
    !isOwner &&
    (request.status === "OPEN" || request.status === "QUOTED") &&
    !myPendingQuote &&
    Boolean(defaultBusinessId);

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-10" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-3 py-3">
          <button
            type="button"
            onClick={() => router.push("/equipment/requests")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-bold">{request.title}</h1>
            <p className="text-[11px] text-muted-foreground">
              {EQUIPMENT_REQUEST_STATUS_LABELS[request.status]}
            </p>
          </div>
        </div>
      </header>

      <main className="space-y-4 px-4 py-4">
        <section className="rounded-2xl border border-border bg-card p-4 text-sm">
          <DetailRow label="نوع" value={EQUIPMENT_KIND_LABELS[request.equipmentKind]} />
          <DetailRow label="حالت" value={EQUIPMENT_MODE_LABELS[request.mode]} />
          {(request.cityName || request.provinceName) && (
            <DetailRow
              label="موقعیت"
              value={[request.cityName, request.provinceName].filter(Boolean).join("، ")}
            />
          )}
          {request.acreageHectares != null ? (
            <DetailRow
              label="مساحت"
              value={`${Number(request.acreageHectares).toLocaleString("fa-IR")} هکتار`}
            />
          ) : null}
          {request.description ? (
            <div className="mt-3 border-t border-border/60 pt-3">
              <p className="text-[11px] font-medium text-muted-foreground">توضیحات</p>
              <p className="mt-1 text-xs leading-5 text-foreground/90">{request.description}</p>
            </div>
          ) : null}
          {isOwner && canManageQuotes ? (
            <Button
              variant="outline"
              size="sm"
              className="mt-4 w-full text-rose-600"
              disabled={cancelRequest.isPending}
              onClick={() => cancelRequest.mutate(request.id)}
            >
              {cancelRequest.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              لغو درخواست
            </Button>
          ) : null}
          {request.status === "ACCEPTED" || request.status === "COMPLETED" ? (
            <Button asChild variant="outline" size="sm" className="mt-4 w-full">
              <Link href="/equipment/orders">مشاهده سفارش‌ها</Link>
            </Button>
          ) : null}
        </section>

        {canQuote ? (
          <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
            <h2 className="text-sm font-bold">ثبت پیشنهاد قیمت</h2>
            <Input
              type="number"
              inputMode="decimal"
              placeholder="مبلغ پیشنهادی (تومان)"
              value={quotePrice}
              onChange={(e) => setQuotePrice(e.target.value)}
            />
            <Textarea
              placeholder="پیام اختیاری"
              rows={2}
              value={quoteMessage}
              onChange={(e) => setQuoteMessage(e.target.value)}
            />
            <Button
              className="w-full"
              disabled={createQuote.isPending || !quotePrice}
              onClick={() =>
                createQuote.mutate({
                  requestId: request.id,
                  quotedPrice: Number(quotePrice),
                  message: quoteMessage.trim() || undefined,
                  businessId: defaultBusinessId,
                })
              }
            >
              {createQuote.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              ارسال پیشنهاد
            </Button>
          </section>
        ) : null}

        {myPendingQuote ? (
          <section className="rounded-2xl border border-border bg-card p-4">
            <p className="text-sm font-semibold">پیشنهاد شما: {formatPrice(myPendingQuote.quotedPrice)}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full text-rose-600"
              disabled={withdrawQuote.isPending}
              onClick={() => withdrawQuote.mutate(myPendingQuote.id)}
            >
              {withdrawQuote.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              پس گرفتن پیشنهاد
            </Button>
          </section>
        ) : null}

        <section className="space-y-3">
          <h2 className="px-0.5 text-sm font-bold">
            پیشنهادها ({quotes.length.toLocaleString("fa-IR")})
          </h2>
          {quotes.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-xs text-muted-foreground">
              هنوز پیشنهادی ثبت نشده
            </p>
          ) : (
            quotes.map((quote) => {
              const accepting = acceptQuote.isPending && acceptQuote.variables === quote.id;
              const rejecting = rejectQuote.isPending && rejectQuote.variables === quote.id;
              return (
                <div key={quote.id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {quote.businessName ?? `ارائه‌دهنده #${quote.providerUserId}`}
                      </p>
                      <p className="mt-1 text-lg font-bold text-primary">
                        {formatPrice(quote.quotedPrice)}
                      </p>
                      {quote.message ? (
                        <p className="mt-2 text-xs text-muted-foreground">{quote.message}</p>
                      ) : null}
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        quote.status === "PENDING" && "bg-amber-50 text-amber-700",
                        quote.status === "ACCEPTED" && "bg-emerald-50 text-emerald-700",
                        quote.status === "REJECTED" && "bg-rose-50 text-rose-700",
                        quote.status === "WITHDRAWN" && "bg-slate-100 text-slate-600",
                      )}
                    >
                      {EQUIPMENT_QUOTE_STATUS_LABELS[quote.status]}
                    </span>
                  </div>
                  {canManageQuotes && quote.status === "PENDING" ? (
                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        disabled={accepting}
                        onClick={() =>
                          acceptQuote.mutate(quote.id, {
                            onSuccess: (data) => {
                              if (data?.orderId) router.push("/equipment/orders");
                            },
                          })
                        }
                      >
                        {accepting ? <Loader2 className="size-4 animate-spin" /> : null}
                        پذیرش
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 text-rose-600"
                        disabled={rejecting}
                        onClick={() => rejectQuote.mutate(quote.id)}
                      >
                        رد
                      </Button>
                    </div>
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
