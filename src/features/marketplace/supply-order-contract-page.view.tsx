"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Store,
  Truck,
  User,
  Wallet,
} from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatPrice,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import type { MarketplaceOrder } from "@/features/businesses/types";
import {
  useMarkOrderDelivered,
  useMyMarketplaceOrders,
  useOrderPaymentQuote,
  usePayOrderFinal,
  usePayOrderInitial,
  useStartOrderConversation,
  useUpdateMarketplaceOrderStatus,
  type SupplyStack,
} from "@/features/marketplace/api/use-marketplace.api";
import {
  MetaRow,
  OrderContractBadges,
} from "@/features/marketplace/components/marketplace-request-card.view";
import {
  buildBuyerContractsHref,
  buildContractDetailHref,
  buildRequestDetailHref,
  buildSupplierContractsHref,
} from "@/features/marketplace/marketplace-urls.utils";
import { useWallet } from "@/features/profile/wallet/api/use-wallet.api";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { formatCurrency } from "@/lib/format-currency";
import { normalizeIranPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";

type SupplyOrderContractPageViewProps = {
  orderId: number;
  role?: "buyer" | "supplier";
  stack?: SupplyStack;
};

type ConfirmKind = "cancel" | "complete" | null;

export const SupplyOrderContractPageView = ({
  orderId,
  role = "buyer",
  stack: stackProp,
}: SupplyOrderContractPageViewProps) => {
  const router = useRouter();
  const isSupplier = role === "supplier";
  const { items, isInitialLoading } = useMyMarketplaceOrders(role);
  const order = items.find((row) => row.id === orderId) ?? null;
  const stack =
    stackProp ??
    (order?.businessKind === "INPUTS"
      ? "INPUTS"
      : order?.businessKind === "EQUIPMENT"
        ? "EQUIPMENT"
        : "PRODUCT");

  const backHref = useMemo(() => {
    if (isSupplier) {
      return buildSupplierContractsHref(order?.businessId, stack);
    }
    return buildBuyerContractsHref();
  }, [isSupplier, order?.businessId, stack]);

  const goBack = useNavigateBack(backHref);

  const isEscrowProduct = order?.mode === "ESCROW" && stack === "PRODUCT";
  const { data: quote, isLoading: quoteLoading, refetch } = useOrderPaymentQuote(
    orderId,
    Boolean(isEscrowProduct && role === "buyer"),
  );
  const { data: wallet } = useWallet();
  const payInitial = usePayOrderInitial(orderId);
  const payFinal = usePayOrderFinal(orderId);
  const markDelivered = useMarkOrderDelivered(orderId);
  const updateStatus = useUpdateMarketplaceOrderStatus();
  const startConversation = useStartOrderConversation(orderId, stack);
  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null);

  const balance = wallet?.balance ?? 0;
  const status = order?.status ?? quote?.status;
  const mode = order?.mode ?? quote?.mode ?? "CONTACT_ONLY";

  const canSoftCancelContact =
    mode === "CONTACT_ONLY" &&
    (status === "ACCEPTED" || status === "ACTIVE" || status === "CONFIRMED");
  const canCancelUnpaidEscrow = mode === "ESCROW" && status === "PENDING_PAYMENT";
  const canCancel = canSoftCancelContact || canCancelUnpaidEscrow;
  const canComplete = canSoftCancelContact;
  const escrowFundedBlocked =
    mode === "ESCROW" &&
    status != null &&
    status !== "PENDING_PAYMENT" &&
    status !== "CANCELLED" &&
    status !== "COMPLETED";

  const qtyLabel = order?.quantity
    ? `${Number(order.quantity).toLocaleString("fa-IR")}${
        order.unit ? ` ${PRICE_UNIT_LABELS[order.unit] ?? order.unit}` : ""
      }`
    : null;

  const requestHref = order?.requestId
    ? buildRequestDetailHref(order.requestId, {
        stack,
        from: isSupplier ? "business" : undefined,
        fromTab: isSupplier ? "contracts" : undefined,
      })
    : "/profile/requests";

  const paymentReturnPath = buildContractDetailHref(orderId, { stack });
  const pageTitle = isSupplier ? "سفارش دریافتی" : "سفارش من";
  const pageSubtitle =
    order?.contractRef || order?.requestTitle?.trim() || `شماره ${orderId.toLocaleString("fa-IR")}`;
  const conversationPublicId = order?.conversationPublicId ?? null;

  const openConversation = () => {
    if (conversationPublicId) {
      router.push(`/chats/${conversationPublicId}`);
      return;
    }
    startConversation.mutate(undefined, {
      onSuccess: (publicId) => router.push(`/chats/${publicId}`),
    });
  };

  const confirmCancel = () => {
    updateStatus.mutate(
      { orderId, status: "CANCELLED", stack },
      {
        onSuccess: () => {
          setConfirmKind(null);
          router.push(backHref);
        },
      },
    );
  };

  const confirmComplete = () => {
    updateStatus.mutate(
      { orderId, status: "COMPLETED", stack },
      {
        onSuccess: () => {
          setConfirmKind(null);
          router.push(backHref);
        },
      },
    );
  };

  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-background pb-28" dir="rtl">
      <MobileFixedPageHeader
        title={pageTitle}
        subtitle={pageSubtitle}
        onBack={goBack}
        centerTitle
      />

      <main className={cn("min-w-0 space-y-4 px-4 py-4", MOBILE_FIXED_HEADER_PT)}>
        {isInitialLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
        ) : !order ? (
          <section className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-sm">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Package className="size-7" />
            </span>
            <h2 className="mt-4 text-[15px] font-bold text-foreground">سفارش پیدا نشد</h2>
            <p className="mx-auto mt-2 max-w-xs text-[12px] leading-6 text-muted-foreground">
              این سفارش وجود ندارد یا به آن دسترسی ندارید.
            </p>
            <Button asChild className="mt-5 rounded-2xl px-6" variant="outline">
              <Link href={backHref}>بازگشت</Link>
            </Button>
          </section>
        ) : (
          <>
            <section className="rounded-2xl border border-border/80 bg-card p-3.5 shadow-sm">
              <OrderContractBadges status={order.status} mode={mode} />
              <h2 className="mt-3 text-[15px] font-bold leading-6 text-foreground">
                {order.requestTitle || order.contractRef || `سفارش #${order.id.toLocaleString("fa-IR")}`}
              </h2>
              <div className="mt-3 space-y-1.5 rounded-xl bg-muted/40 px-3 py-2.5">
                <MetaRow
                  icon={<Wallet className="size-3.5" />}
                  label="مبلغ توافقی"
                  value={formatPrice(order.agreedPrice)}
                />
                {qtyLabel ? (
                  <MetaRow icon={<Package className="size-3.5" />} label="مقدار" value={qtyLabel} />
                ) : null}
                {order.business?.name && !isSupplier ? (
                  <MetaRow
                    icon={<Store className="size-3.5" />}
                    label="تأمین‌کننده"
                    value={order.business.name}
                  />
                ) : null}
                {isSupplier && order.requester?.name ? (
                  <MetaRow
                    icon={<User className="size-3.5" />}
                    label="خریدار"
                    value={order.requester.name}
                  />
                ) : null}
                <MetaRow
                  icon={<ShieldCheck className="size-3.5" />}
                  label="شناسه سفارش"
                  value={order.contractRef || `#${order.id.toLocaleString("fa-IR")}`}
                />
              </div>
              {(() => {
                const counterpartPhone = isSupplier
                  ? order.requester?.phone
                  : order.business?.contactPhone;
                const counterpartLabel = isSupplier
                  ? "شماره تماس خریدار"
                  : "شماره تماس تأمین‌کننده";
                if (!counterpartPhone || order.status === "CANCELLED") return null;
                const normalized = normalizeIranPhone(counterpartPhone);
                const telHref = `tel:${normalized}`;
                return (
                  <a
                    href={telHref}
                    className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-2.5 transition hover:bg-emerald-50"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                        <Phone className="size-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-medium text-emerald-800/80">
                          {counterpartLabel}
                        </span>
                        <span
                          className="block truncate text-sm font-bold tabular-nums text-emerald-950"
                          dir="ltr"
                        >
                          {normalized || counterpartPhone}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 text-[11px] font-bold text-emerald-700">
                      تماس
                    </span>
                  </a>
                );
              })()}
              {order.requestId ? (
                <Button asChild variant="outline" className="mt-3 h-10 w-full rounded-xl text-[12px]">
                  <Link href={requestHref}>جزئیات درخواست</Link>
                </Button>
              ) : null}
              <Button
                type="button"
                className="mt-2 h-10 w-full rounded-xl text-[12px] font-bold"
                disabled={startConversation.isPending}
                onClick={openConversation}
              >
                {startConversation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <MessageCircle className="size-3.5" />
                    {conversationPublicId ? "مشاهده گفتگو" : "شروع گفتگو"}
                  </span>
                )}
              </Button>
            </section>

            {isEscrowProduct && role === "buyer" ? (
              <section className="rounded-2xl border border-border/80 bg-card p-3.5 shadow-sm">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-primary" />
                  <p className="text-sm font-bold text-foreground">جزئیات پرداخت امن</p>
                </div>
                {quoteLoading || !quote ? (
                  <Skeleton className="mt-3 h-28 w-full rounded-xl" />
                ) : (
                  <div className="mt-3 space-y-2 text-[12px] leading-5">
                    <Row label="مبلغ کل" value={`${formatCurrency(quote.contractTotal)} تومان`} />
                    <Row label="کارمزد پذیرش" value={`${formatCurrency(quote.acceptFee)} تومان`} />
                    <Row label="بیعانه" value={`${formatCurrency(quote.depositAmount)} تومان`} />
                    <Row label="پرداخت اولیه" value={`${formatCurrency(quote.initialDue)} تومان`} />
                    <Row label="پرداخت نهایی" value={`${formatCurrency(quote.finalDue)} تومان`} />
                    <Row
                      label="پرداخت‌شده"
                      value={`${formatCurrency(quote.amountPaidByBuyer)} تومان`}
                    />
                    <Row label="در امانت" value={`${formatCurrency(quote.amountHeld)} تومان`} />
                  </div>
                )}
              </section>
            ) : null}

            {role === "buyer" &&
            isEscrowProduct &&
            quote &&
            quote.status === "PENDING_PAYMENT" ? (
              <Button
                type="button"
                className="h-12 w-full rounded-2xl text-sm font-bold"
                disabled={payInitial.isPending}
                onClick={() =>
                  payInitial.mutate(paymentReturnPath, {
                    onSuccess: (response) => {
                      if (response.data?.outcome !== "GATEWAY_REDIRECT") refetch();
                    },
                  })
                }
              >
                {payInitial.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : Math.max(0, quote.initialDue - balance) > 0 ? (
                  `پرداخت ${formatCurrency(Math.max(0, quote.initialDue - balance))} از درگاه`
                ) : (
                  `پرداخت ${formatCurrency(quote.initialDue)} از کیف پول`
                )}
              </Button>
            ) : null}

            {role === "buyer" &&
            isEscrowProduct &&
            quote &&
            quote.status === "AWAITING_FINAL_PAYMENT" ? (
              <Button
                type="button"
                className="h-12 w-full rounded-2xl text-sm font-bold"
                disabled={payFinal.isPending}
                onClick={() =>
                  payFinal.mutate(paymentReturnPath, {
                    onSuccess: (response) => {
                      if (response.data?.outcome !== "GATEWAY_REDIRECT") refetch();
                    },
                  })
                }
              >
                {payFinal.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : Math.max(0, quote.finalDue - balance) > 0 ? (
                  `پرداخت نهایی ${formatCurrency(Math.max(0, quote.finalDue - balance))} از درگاه`
                ) : (
                  `پرداخت نهایی ${formatCurrency(quote.finalDue)} از کیف پول`
                )}
              </Button>
            ) : null}

            {role === "supplier" &&
            isEscrowProduct &&
            (status === "ACTIVE" || status === "AWAITING_DELIVERY") ? (
              <Button
                type="button"
                className="h-12 w-full rounded-2xl text-sm font-bold"
                disabled={markDelivered.isPending}
                onClick={() =>
                  markDelivered.mutate(undefined, {
                    onSuccess: () => refetch(),
                  })
                }
              >
                {markDelivered.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <Truck className="size-4" />
                    ثبت تحویل کالا
                  </span>
                )}
              </Button>
            ) : null}

            {canComplete || canCancel ? (
              <section className="space-y-2 rounded-2xl border border-border/80 bg-card p-3.5 shadow-sm">
                <p className="text-[12px] font-semibold text-foreground">مدیریت سفارش</p>
                <p className="text-[11px] leading-5 text-muted-foreground">
                  {mode === "CONTACT_ONLY"
                    ? "در حالت تماس مستقیم می‌توانید با توافق طرفین سفارش را تکمیل یا لغو کنید. طرف مقابل مطلع می‌شود."
                    : "قبل از پرداخت اولیه می‌توانید سفارش را لغو کنید. طرف مقابل مطلع می‌شود."}
                </p>
                <div
                  className={`grid gap-2 ${canComplete && canCancel ? "grid-cols-2" : "grid-cols-1"}`}
                >
                  {canComplete ? (
                    <Button
                      type="button"
                      className="h-11 rounded-xl text-[12px] font-bold"
                      disabled={updateStatus.isPending}
                      onClick={() => setConfirmKind("complete")}
                    >
                      تکمیل سفارش
                    </Button>
                  ) : null}
                  {canCancel ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 rounded-xl border-destructive/30 text-[12px] font-semibold text-destructive hover:bg-destructive/5"
                      disabled={updateStatus.isPending}
                      onClick={() => setConfirmKind("cancel")}
                    >
                      لغو سفارش
                    </Button>
                  ) : null}
                </div>
              </section>
            ) : null}

            {escrowFundedBlocked ? (
              <section className="rounded-2xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-[11px] leading-5 text-amber-950">
                پس از پرداخت، لغو خودکار در این مرحله فعال نیست. در صورت نیاز با پشتیبانی تماس بگیرید
                (قوانین جریمه و آزادسازی وجه در فاز بعد).
              </section>
            ) : null}
          </>
        )}
      </main>

      <Dialog
        open={confirmKind != null}
        onOpenChange={(open) => {
          if (!open && !updateStatus.isPending) setConfirmKind(null);
        }}
      >
        <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle className="text-base">
              {confirmKind === "cancel" ? "لغو سفارش؟" : "تکمیل سفارش؟"}
            </DialogTitle>
            <DialogDescription className="text-xs leading-6">
              {confirmKind === "cancel"
                ? mode === "ESCROW"
                  ? "قبل از پرداخت، سفارش لغو می‌شود و طرف مقابل از طریق اعلان مطلع می‌شود."
                  : isSupplier
                    ? "با لغو، صاحب درخواست از طریق اعلان مطلع می‌شود. این عمل قابل بازگشت نیست."
                    : "با لغو، تأمین‌کننده از طریق اعلان مطلع می‌شود. این عمل قابل بازگشت نیست."
                : "با تأیید، سفارش به‌عنوان تکمیل‌شده ثبت می‌شود و طرف مقابل مطلع می‌گردد."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={updateStatus.isPending}
              onClick={() => setConfirmKind(null)}
            >
              انصراف
            </Button>
            {confirmKind === "cancel" ? (
              <Button
                type="button"
                variant="destructive"
                className="rounded-xl"
                disabled={updateStatus.isPending}
                onClick={confirmCancel}
              >
                {updateStatus.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  "بله، لغو شود"
                )}
              </Button>
            ) : (
              <Button
                type="button"
                className="rounded-xl"
                disabled={updateStatus.isPending}
                onClick={confirmComplete}
              >
                {updateStatus.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  "بله، تکمیل شود"
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <MobileTabBarWithSuspense />
    </div>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-semibold text-foreground">{value}</span>
  </div>
);
