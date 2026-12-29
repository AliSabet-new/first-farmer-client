"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Check,
  ClipboardList,
  Info,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Store,
  Truck,
  User,
  Wallet,
} from "lucide-react";

import { Image } from "@/components/app-image";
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
  MARKETPLACE_DELIVERY_MODE_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import {
  useMarkOrderDelivered,
  useMarketplaceRequestDetail,
  useMyMarketplaceOrders,
  useOrderPaymentQuote,
  usePayOrderFinal,
  usePayOrderInitial,
  useStartOrderConversation,
  useUpdateMarketplaceOrderStatus,
  type SupplyStack,
} from "@/features/marketplace/api/use-marketplace.api";
import {
  marketplaceOrderDetailStatusLabel,
  marketplaceOrderStatusTone,
} from "@/features/marketplace/marketplace-order-status.utils";
import {
  buildBuyerContractsHref,
  buildContractDetailHref,
  buildRequestDetailHref,
  buildSupplierContractsHref,
} from "@/features/marketplace/marketplace-urls.utils";
import { formatMarketplaceDate } from "@/features/marketplace/marketplace-request.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useWallet } from "@/features/profile/wallet/api/use-wallet.api";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { formatCurrency } from "@/lib/format-currency";
import { normalizeIranPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { usePaymentGatewayTarget } from "@/features/payments/use-payment-gateway-target";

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

  const requestQuery = useMarketplaceRequestDetail(
    order?.requestId ?? 0,
    stack,
  );
  const request = requestQuery.data;

  const isEscrowProduct = order?.mode === "ESCROW" && stack === "PRODUCT";
  const {
    data: quote,
    isLoading: quoteLoading,
    refetch,
  } = useOrderPaymentQuote(
    orderId,
    Boolean(isEscrowProduct && role === "buyer"),
  );
  const { data: wallet } = useWallet();
  const { ready: paymentTargetReady, unavailableLabel } =
    usePaymentGatewayTarget();
  const payInitial = usePayOrderInitial(orderId);
  const payFinal = usePayOrderFinal(orderId);
  const markDelivered = useMarkOrderDelivered(orderId);
  const updateStatus = useUpdateMarketplaceOrderStatus();
  const startConversation = useStartOrderConversation(orderId, stack);
  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null);

  const balance = wallet?.balance ?? 0;
  const initialShortfall = Math.max(0, (quote?.initialDue ?? 0) - balance);
  const finalShortfall = Math.max(0, (quote?.finalDue ?? 0) - balance);
  const initialGatewayUnavailable = Boolean(
    unavailableLabel && initialShortfall > 0,
  );
  const finalGatewayUnavailable = Boolean(
    unavailableLabel && finalShortfall > 0,
  );
  const status = order?.status ?? quote?.status;
  const mode = order?.mode ?? quote?.mode ?? "CONTACT_ONLY";

  const canSoftCancelContact =
    mode === "CONTACT_ONLY" &&
    (status === "ACCEPTED" || status === "ACTIVE" || status === "CONFIRMED");
  const canCancelUnpaidEscrow =
    mode === "ESCROW" && status === "PENDING_PAYMENT";
  const canCancel = canSoftCancelContact || canCancelUnpaidEscrow;
  const canComplete = canSoftCancelContact;
  const escrowFundedBlocked =
    mode === "ESCROW" &&
    status != null &&
    status !== "PENDING_PAYMENT" &&
    status !== "CANCELLED" &&
    status !== "COMPLETED";

  const qtyNumber = order?.quantity != null ? Number(order.quantity) : null;
  const priceNumber =
    order?.agreedPrice != null ? Number(order.agreedPrice) : null;
  const unitLabel = order?.unit
    ? (PRICE_UNIT_LABELS[order.unit] ?? order.unit)
    : "";
  const qtyLabel =
    qtyNumber != null && Number.isFinite(qtyNumber)
      ? qtyNumber.toLocaleString("fa-IR")
      : null;
  const unitPriceLabel =
    qtyNumber != null &&
    priceNumber != null &&
    Number.isFinite(qtyNumber) &&
    Number.isFinite(priceNumber) &&
    qtyNumber > 0
      ? `${formatCurrency(priceNumber / qtyNumber)} تومان${unitLabel ? `/${unitLabel}` : ""}`
      : null;

  const requestHref = order?.requestId
    ? buildRequestDetailHref(order.requestId, {
        stack,
        from: isSupplier ? "business" : undefined,
        fromTab: isSupplier ? "contracts" : undefined,
      })
    : "/profile/requests";

  const paymentReturnPath = buildContractDetailHref(orderId, {
    role: isSupplier ? "supplier" : "buyer",
    stack,
  });
  const contractRef =
    order?.contractRef || `OR-${orderId.toLocaleString("fa-IR")}`;
  const title =
    order?.requestTitle?.trim() ||
    request?.title?.trim() ||
    `سفارش #${orderId.toLocaleString("fa-IR")}`;
  const description = request?.description?.trim() || null;
  const sampleImage = resolveStorageUrl(request?.referenceImagePath);
  const deliveryLabel =
    request?.deliveryMode &&
    request.deliveryMode in MARKETPLACE_DELIVERY_MODE_LABELS
      ? MARKETPLACE_DELIVERY_MODE_LABELS[
          request.deliveryMode as keyof typeof MARKETPLACE_DELIVERY_MODE_LABELS
        ]
      : null;
  const deadlineLabel = formatMarketplaceDate(
    request?.expiresAt ?? request?.deadlineAt,
  );
  const confirmedLabel = formatMarketplaceDate(
    order?.updatedAt ?? order?.createdAt,
  );
  const conversationPublicId = order?.conversationPublicId ?? null;
  const statusLabel = marketplaceOrderDetailStatusLabel(status);
  const statusTone = marketplaceOrderStatusTone(status);
  const showStickyActions = Boolean(order && (canComplete || canCancel));

  const counterpartPhone = isSupplier
    ? order?.requester?.phone
    : order?.business?.contactPhone;
  const counterpartName = isSupplier
    ? order?.requester?.name?.trim()
    : order?.business?.name?.trim();
  const normalizedPhone = counterpartPhone
    ? normalizeIranPhone(counterpartPhone)
    : "";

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
    <div
      className={cn(
        "relative mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-[#F8FAFC] text-slate-800",
        showStickyActions ? "pb-28" : "pb-24",
      )}
      dir="rtl"
    >
      <MobileFixedPageHeader
        title="جزئیات سفارش"
        subtitle={`کد پیگیری: ${contractRef}`}
        onBack={goBack}
        centerTitle={false}
        right={
          order ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
                statusTone === "success" &&
                  "border-emerald-200/70 bg-emerald-50 text-emerald-700",
                statusTone === "danger" &&
                  "border-rose-200/70 bg-rose-50 text-rose-700",
                statusTone === "warning" &&
                  "border-amber-200/70 bg-amber-50 text-amber-700",
                statusTone === "info" &&
                  "border-emerald-200/70 bg-emerald-50 text-emerald-700",
                statusTone === "neutral" &&
                  "border-slate-200 bg-slate-50 text-slate-600",
              )}
            >
              <span
                className={cn(
                  "size-2 rounded-full",
                  statusTone === "success" && "bg-emerald-500",
                  statusTone === "danger" && "bg-rose-500",
                  statusTone === "warning" && "bg-amber-500",
                  statusTone === "info" && "animate-pulse bg-emerald-500",
                  statusTone === "neutral" && "bg-slate-400",
                )}
                aria-hidden
              />
              {statusLabel}
            </span>
          ) : (
            <span className="size-9" aria-hidden />
          )
        }
      />

      <main
        className={cn("min-w-0 space-y-3.5 px-4 py-4", MOBILE_FIXED_HEADER_PT)}
      >
        {isInitialLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>
        ) : !order ? (
          <section className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
              <Package className="size-7" />
            </span>
            <h2 className="mt-4 text-[15px] font-bold text-slate-900">
              سفارش پیدا نشد
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-[12px] leading-6 text-slate-500">
              این سفارش وجود ندارد یا به آن دسترسی ندارید.
            </p>
            <Button asChild className="mt-5 rounded-2xl px-6" variant="outline">
              <Link href={backHref}>بازگشت</Link>
            </Button>
          </section>
        ) : (
          <>
            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="min-w-0">
                  <span className="mb-0.5 block text-[11px] font-medium text-slate-400">
                    محصول سفارش‌داده‌شده
                  </span>
                  <h2 className="text-lg font-extrabold leading-snug text-slate-900">
                    {title}
                  </h2>
                  {description ? (
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                      {description}
                    </p>
                  ) : null}
                </div>
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600">
                  <Package className="size-6" strokeWidth={1.8} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="mb-1 flex items-center gap-1.5 text-slate-500">
                    <Package className="size-4 text-emerald-600" />
                    <span className="text-xs font-medium">مقدار سفارش</span>
                  </div>
                  <div className="text-base font-black text-slate-900">
                    {qtyLabel ?? "—"}{" "}
                    {unitLabel ? (
                      <span className="text-xs font-normal text-slate-500">
                        {unitLabel}
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="mb-1 flex items-center gap-1.5 text-slate-500">
                    <Wallet className="size-4 text-emerald-600" />
                    <span className="text-xs font-medium">مبلغ توافقی کل</span>
                  </div>
                  <div className="text-base font-black text-slate-900">
                    {formatPrice(order.agreedPrice).replace(/ تومان$/, "")}{" "}
                    <span className="text-xs font-medium text-slate-500">
                      تومان
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-slate-400" />
                  تاریخ تأیید:{" "}
                  <b className="font-medium text-slate-700">
                    {confirmedLabel ?? "—"}
                  </b>
                </span>
                {unitPriceLabel ? (
                  <span className="text-[11px] text-slate-400">
                    قیمت واحد: {unitPriceLabel}
                  </span>
                ) : null}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  {isSupplier ? (
                    <User className="size-4 text-emerald-600" />
                  ) : (
                    <Store className="size-4 text-emerald-600" />
                  )}
                  {isSupplier ? "اطلاعات خریدار" : "اطلاعات تأمین‌کننده"}
                </h3>
                {isSupplier ? (
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-600">
                    خریدار تایید هویت‌شده
                  </span>
                ) : null}
              </div>

              <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-emerald-100/80 bg-emerald-50/50 p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-emerald-100 bg-white text-emerald-700 shadow-sm">
                    {isSupplier ? (
                      <User className="size-5" />
                    ) : (
                      <Store className="size-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-bold text-slate-900">
                      {counterpartName || "—"}
                    </h4>
                    {normalizedPhone && status !== "CANCELLED" ? (
                      <p
                        className="mt-0.5 font-mono text-xs text-slate-500"
                        dir="ltr"
                      >
                        {normalizedPhone}
                      </p>
                    ) : null}
                  </div>
                </div>
                {normalizedPhone && status !== "CANCELLED" ? (
                  <a
                    href={`tel:${normalizedPhone}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    <Phone className="size-4" />
                    تماس
                  </a>
                ) : null}
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                {request?.locationLabel ||
                request?.cityName ||
                request?.provinceName ? (
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
                    <span>
                      <b className="text-slate-700">محل تحویل توافقی:</b>{" "}
                      {request.locationLabel?.trim() ||
                        [request.provinceName, request.cityName]
                          .filter(Boolean)
                          .join("، ")}
                    </span>
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={openConversation}
                  disabled={startConversation.isPending}
                  className="flex items-center gap-2 text-emerald-700 transition hover:underline disabled:opacity-60"
                >
                  {startConversation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <MessageCircle className="size-4 shrink-0 text-slate-400" />
                  )}
                  <span className="font-semibold">
                    {conversationPublicId
                      ? isSupplier
                        ? "مشاهده تاریخچه گفت‌وگو با خریدار"
                        : "مشاهده تاریخچه گفت‌وگو با تأمین‌کننده"
                      : "شروع گفتگو"}
                  </span>
                </button>
                {order.requestId ? (
                  <Link
                    href={requestHref}
                    className="flex items-center gap-2 font-semibold text-slate-600 hover:text-emerald-700 hover:underline"
                  >
                    <ClipboardList className="size-4 shrink-0 text-slate-400" />
                    جزئیات درخواست اصلی
                  </Link>
                ) : null}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                <ClipboardList className="size-4 text-emerald-600" />
                مشخصات و الزامات سفارش
              </h3>

              {deadlineLabel ? (
                <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/60 p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                      <Calendar className="size-4" />
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500">
                        مهلت تکمیل و تحویل سفارش
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        حداکثر تا {deadlineLabel}
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="divide-y divide-slate-100 text-xs">
                {deliveryLabel ? (
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <span className="text-slate-500">شیوه تحویل توافقی</span>
                    <span className="text-left font-medium text-slate-800">
                      {deliveryLabel}
                    </span>
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-slate-500">نوع معامله</span>
                  <span className="font-medium text-slate-800">
                    {mode === "ESCROW" ? "پرداخت امن" : "تماس مستقیم"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-slate-500">شناسه سفارش</span>
                  <span className="font-mono font-medium text-slate-800" dir="ltr">
                    {contractRef}
                  </span>
                </div>
              </div>
            </section>

            {sampleImage ? (
              <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Package className="size-4 text-emerald-600" />
                    تصویر نمونه تأییدشده
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    مرجع انطباق کالا
                  </span>
                </div>
                <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <Image
                    src={sampleImage}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="420px"
                  />
                  {description ? (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 via-transparent to-transparent p-3">
                      <p className="line-clamp-2 text-xs font-medium text-white">
                        {description}
                      </p>
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}

            {isEscrowProduct && role === "buyer" ? (
              <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-emerald-600" />
                  <p className="text-sm font-bold text-slate-900">
                    جزئیات پرداخت امن
                  </p>
                </div>
                {quoteLoading || !quote ? (
                  <Skeleton className="mt-3 h-28 w-full rounded-xl" />
                ) : (
                  <div className="mt-3 space-y-2 text-[12px] leading-5">
                    <Row
                      label="مبلغ کل"
                      value={`${formatCurrency(quote.contractTotal)} تومان`}
                    />
                    <Row
                      label="کارمزد پذیرش"
                      value={`${formatCurrency(quote.acceptFee)} تومان`}
                    />
                    <Row
                      label="بیعانه"
                      value={`${formatCurrency(quote.depositAmount)} تومان`}
                    />
                    <Row
                      label="پرداخت اولیه"
                      value={`${formatCurrency(quote.initialDue)} تومان`}
                    />
                    <Row
                      label="پرداخت نهایی"
                      value={`${formatCurrency(quote.finalDue)} تومان`}
                    />
                    <Row
                      label="پرداخت‌شده"
                      value={`${formatCurrency(quote.amountPaidByBuyer)} تومان`}
                    />
                    <Row
                      label="در امانت"
                      value={`${formatCurrency(quote.amountHeld)} تومان`}
                    />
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
                className="h-12 w-full rounded-xl text-sm font-bold"
                disabled={
                  !paymentTargetReady ||
                  initialGatewayUnavailable ||
                  payInitial.isPending
                }
                onClick={() =>
                  payInitial.mutate(paymentReturnPath, {
                    onSuccess: (response) => {
                      if (response.data?.outcome !== "GATEWAY_REDIRECT")
                        refetch();
                    },
                  })
                }
              >
                {payInitial.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : initialGatewayUnavailable ? (
                  unavailableLabel
                ) : initialShortfall > 0 ? (
                  `پرداخت ${formatCurrency(initialShortfall)} از درگاه`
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
                className="h-12 w-full rounded-xl text-sm font-bold"
                disabled={
                  !paymentTargetReady ||
                  finalGatewayUnavailable ||
                  payFinal.isPending
                }
                onClick={() =>
                  payFinal.mutate(paymentReturnPath, {
                    onSuccess: (response) => {
                      if (response.data?.outcome !== "GATEWAY_REDIRECT")
                        refetch();
                    },
                  })
                }
              >
                {payFinal.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : finalGatewayUnavailable ? (
                  unavailableLabel
                ) : finalShortfall > 0 ? (
                  `پرداخت نهایی ${formatCurrency(finalShortfall)} از درگاه`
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
                className="h-12 w-full rounded-xl text-sm font-bold"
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
              <section className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
                <Info className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                <div>
                  <b className="text-slate-800">مدیریت وضعیت سفارش:</b>{" "}
                  {mode === "CONTACT_ONLY"
                    ? "در صورت هماهنگی مستقیم با طرف مقابل، می‌توانید پس از تحویل نهایی وضعیت را روی «تکمیل سفارش» قرار دهید یا در صورت انصراف دوطرفه، سفارش را لغو فرمایید."
                    : "قبل از پرداخت اولیه می‌توانید سفارش را لغو کنید. طرف مقابل مطلع می‌شود."}
                </div>
              </section>
            ) : null}

            {escrowFundedBlocked ? (
              <section className="rounded-2xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-[11px] leading-5 text-amber-950">
                پس از پرداخت، لغو خودکار در این مرحله فعال نیست. در صورت نیاز با
                پشتیبانی تماس بگیرید.
              </section>
            ) : null}
          </>
        )}
      </main>

      {showStickyActions ? (
        <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center border-t border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md">
          <div className="flex w-full max-w-md items-center gap-2.5">
            {canComplete ? (
              <Button
                type="button"
                className="h-12 flex-1 rounded-xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-700"
                disabled={updateStatus.isPending}
                onClick={() => setConfirmKind("complete")}
              >
                <Check className="size-4" strokeWidth={2.2} />
                تکمیل سفارش
              </Button>
            ) : null}
            {canCancel ? (
              <Button
                type="button"
                variant="outline"
                className="h-12 flex-1 rounded-xl border-rose-200 text-sm font-bold text-rose-600 hover:bg-rose-50"
                disabled={updateStatus.isPending}
                onClick={() => setConfirmKind("cancel")}
              >
                لغو سفارش
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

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

      {!showStickyActions ? <MobileTabBarWithSuspense /> : null}
    </div>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="text-slate-500">{label}</span>
    <span className="font-semibold text-slate-900">{value}</span>
  </div>
);
