"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2, Pin, Zap } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useMarketplaceRequestDetail,
  usePromoteSupplyRequest,
  usePurchaseBidSlots,
  useSupplyPromotionFees,
  type SupplyStack,
} from "@/features/marketplace/api/use-marketplace.api";
import { useWallet } from "@/features/profile/wallet/api/use-wallet.api";
import { buildRequestDetailHref } from "@/features/marketplace/marketplace-urls.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";
import { usePaymentGatewayTarget } from "@/features/payments/use-payment-gateway-target";

type SupplyRequestPromotePageViewProps = {
  requestId: number;
  stack?: SupplyStack;
};

type PromoChoice = "QUICK" | "PINNED" | "PLUS_5" | "UNLIMITED";

export const SupplyRequestPromotePageView = ({
  requestId,
  stack = "PRODUCT",
}: SupplyRequestPromotePageViewProps) => {
  const router = useRouter();
  const backHref = buildRequestDetailHref(requestId, { stack });
  const goBack = useNavigateBack(backHref);
  const { data: request, isLoading: requestLoading } = useMarketplaceRequestDetail(requestId, stack);
  const { data: fees, isLoading: feesLoading } = useSupplyPromotionFees(true);
  const { data: wallet } = useWallet();
  const { ready: paymentTargetReady, unavailableLabel } =
    usePaymentGatewayTarget();
  const promote = usePromoteSupplyRequest(requestId);
  const bidSlots = usePurchaseBidSlots(requestId);
  const [selected, setSelected] = useState<PromoChoice>("QUICK");

  const options = useMemo(() => {
    if (!fees) return [];
    const rows: Array<{
      id: PromoChoice;
      title: string;
      description: string;
      durationLabel: string;
      amount: number;
      icon: typeof Zap;
      kind: "tier" | "slots";
    }> = [];

    if (fees.enabled) {
      rows.push({
        id: "QUICK",
        title: "درخواست فوری",
        description: "اولویت بالاتر در اینباکس + اعلان به تأمین‌کنندگان هم‌خوان",
        durationLabel: `${fees.quickDurationHours.toLocaleString("fa-IR")} ساعت`,
        amount: fees.quickFeeToman,
        icon: Zap,
        kind: "tier",
      });
      rows.push({
        id: "PINNED",
        title: "پین در بالای لیست",
        description: "بالای اینباکس + مزایای فوری",
        durationLabel: `${fees.pinDurationHours.toLocaleString("fa-IR")} ساعت`,
        amount: fees.pinFeeToman,
        icon: Pin,
        kind: "tier",
      });
    }

    if (fees.enabled || fees.enforceBidCaps) {
      rows.push({
        id: "PLUS_5",
        title: "۵ پیشنهاد بیشتر",
        description: "افزایش ظرفیت پیشنهاد برای این درخواست",
        durationLabel: "دائمی روی این درخواست",
        amount: fees.slotPackPlus5FeeToman,
        icon: Zap,
        kind: "slots",
      });
      rows.push({
        id: "UNLIMITED",
        title: "پیشنهاد نامحدود",
        description: "بدون سقف پیشنهاد برای این درخواست",
        durationLabel: "دائمی روی این درخواست",
        amount: fees.slotPackUnlimitedFeeToman,
        icon: Pin,
        kind: "slots",
      });
    }

    return rows;
  }, [fees]);

  const active = options.find((item) => item.id === selected) ?? options[0];
  const isPending = promote.isPending || bidSlots.isPending;
  const isLoading = requestLoading || feesLoading;
  const balance = wallet?.balance ?? 0;
  const shortfall = Math.max(0, (active?.amount ?? 0) - balance);
  const gatewayUnavailable = Boolean(unavailableLabel && shortfall > 0);

  const handlePurchase = () => {
    if (!active || !paymentTargetReady || gatewayUnavailable) return;
    if (active.kind === "tier") {
      promote.mutate(
        { tier: active.id as "QUICK" | "PINNED" },
        {
          onSuccess: (response) => {
            if (response.data?.outcome !== "GATEWAY_REDIRECT") {
              router.push(backHref);
            }
          },
        },
      );
      return;
    }
    bidSlots.mutate(
      { pack: active.id as "PLUS_5" | "UNLIMITED" },
      {
        onSuccess: (response) => {
          if (response.data?.outcome !== "GATEWAY_REDIRECT") {
            router.push(backHref);
          }
        },
      },
    );
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={goBack}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 text-center">
            <h1 className="truncate text-sm font-bold text-foreground">ارتقای درخواست</h1>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
              ابتدا کیف پول، در صورت کمبود درگاه بانکی
            </p>
          </div>
          <div aria-hidden />
        </div>
      </header>

      <main className="min-w-0 space-y-4 px-4 py-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
        ) : options.length === 0 ? (
          <section className="rounded-2xl border border-border bg-card p-4">
            <p className="text-sm leading-7 text-muted-foreground">
              ارتقای درخواست فعلاً غیرفعال است. وقتی فعال شود، گزینه‌های فوری و پین اینجا دیده می‌شوند.
            </p>
          </section>
        ) : (
          <>
            <section className="rounded-2xl border border-border bg-card p-4">
              <p className="text-sm font-semibold text-foreground">{request?.title ?? "درخواست تأمین"}</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                با ارتقا، درخواست شما در اینباکس تأمین‌کنندگان بالاتر دیده می‌شود. اگر موجودی کیف پول کافی
                باشد همان‌جا پرداخت می‌شود؛ در غیر این صورت کسری از درگاه بانکی شارژ می‌شود.
              </p>
            </section>

            <section className="space-y-2">
              {options.map((option) => {
                const Icon = option.icon;
                const isActive = active?.id === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelected(option.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-right transition",
                      isActive
                        ? "border-primary bg-primary/5 ring-1 ring-primary/15"
                        : "border-border bg-card hover:border-primary/20",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-xl",
                          isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                        )}
                      >
                        <Icon className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-foreground">{option.title}</span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">{option.description}</span>
                        <span className="mt-1 block text-[11px] font-medium text-primary">
                          {option.durationLabel}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 text-left text-sm font-bold text-foreground">
                      {formatCurrency(option.amount)}
                    </span>
                  </button>
                );
              })}
            </section>

            <Button
              type="button"
              className="h-12 w-full rounded-2xl text-sm font-bold"
              disabled={
                !paymentTargetReady ||
                gatewayUnavailable ||
                isPending ||
                !active ||
                active.amount <= 0
              }
              onClick={handlePurchase}
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  در حال پرداخت...
                </>
              ) : (
                (() => {
                  const payable = active?.amount ?? 0;
                  const amountShortfall = Math.max(0, payable - balance);
                  return amountShortfall > 0
                    ? unavailableLabel ?? `پرداخت ${formatCurrency(amountShortfall)} از درگاه`
                    : `پرداخت ${formatCurrency(payable)} از کیف پول`;
                })()
              )}
            </Button>
          </>
        )}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};
