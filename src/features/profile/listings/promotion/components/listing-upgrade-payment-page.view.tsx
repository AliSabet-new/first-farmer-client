"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  Check,
  ChevronRight,
  CreditCard,
  Gift,
  Loader2,
  Wallet,
} from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format-currency";
import { useWallet } from "@/features/profile/wallet/api/use-wallet.api";
import { usePromotionFees } from "@/features/profile/listings/promotion/api/use-promotion-fees.api";
import { usePurchasePromotion } from "@/features/profile/listings/promotion/api/use-purchase-promotion.api";
import { usePaymentGatewayTarget } from "@/features/payments/use-payment-gateway-target";
import type {
  ListingPromotionEntity,
  ListingPromotionType,
  PromotionEntityFees,
  PromotionFeeQuote,
} from "@/features/profile/listings/manage/listing-manage.types";

type UpgradeKind = "products" | "ads" | "business" | "equipment";

const TYPE_LABELS: Record<ListingPromotionType, string> = {
  UPGRADE: "ارتقاء",
  SPECIAL_SALE: "فروش ویژه",
  DISCOUNT: "تخفیف و ارتقاء",
  QUICK_SALE: "فروش فوری",
};

const KIND_CONFIG: Record<
  UpgradeKind,
  {
    entity: ListingPromotionEntity;
    manageHref: (id: number) => string;
    title: string;
    feesKey: keyof Pick<
      import("@/features/profile/listings/manage/listing-manage.types").PromotionFeesData,
      "classified" | "ownerProduct" | "business" | "equipmentOffering"
    >;
  }
> = {
  products: {
    entity: "OWNER_PRODUCT",
    manageHref: (id) => `/profile/products/${id}`,
    title: "پرداخت ارتقاء محصول",
    feesKey: "ownerProduct",
  },
  ads: {
    entity: "CLASSIFIED",
    manageHref: (id) => `/profile/ads/${id}`,
    title: "پرداخت ارتقاء آگهی",
    feesKey: "classified",
  },
  business: {
    entity: "BUSINESS",
    manageHref: (id) => `/profile/business/${id}`,
    title: "پرداخت ارتقاء تأمین‌کننده",
    feesKey: "business",
  },
  equipment: {
    entity: "EQUIPMENT_OFFERING",
    manageHref: (id) => `/equipment/${id}`,
    title: "پرداخت ارتقاء ماشین",
    feesKey: "equipmentOffering",
  },
};

type ListingUpgradePaymentPageViewProps = {
  kind: UpgradeKind;
  listingId: number;
};

export const ListingUpgradePaymentPageView = ({
  kind,
  listingId,
}: ListingUpgradePaymentPageViewProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: fees, isLoading: feesLoading } = usePromotionFees();
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { ready: paymentTargetReady, unavailableLabel } =
    usePaymentGatewayTarget();
  const config = KIND_CONFIG[kind];
  const manageHref = config.manageHref(listingId);
  const [paymentMethod, setPaymentMethod] = useState<"DIRECT" | "WALLET">("DIRECT");
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const selectedType = useMemo<ListingPromotionType>(() => {
    const raw = searchParams.get("type");
    if (raw === "UPGRADE" || raw === "DISCOUNT" || raw === "QUICK_SALE" || raw === "SPECIAL_SALE") {
      return raw;
    }
    return "UPGRADE";
  }, [searchParams]);
  const specialSaleDays = useMemo(() => {
    const raw = Number(searchParams.get("days"));
    return raw === 3 || raw === 5 || raw === 7 ? raw : 3;
  }, [searchParams]);
  const discountPercent = useMemo(() => {
    const raw = Number(searchParams.get("discount"));
    return Number.isFinite(raw) && raw > 0 ? raw : undefined;
  }, [searchParams]);
  const promotionStyleBadge = searchParams.get("badge")?.trim() || undefined;

  const entityFees = useMemo(() => {
    if (!fees) return null;
    return fees[config.feesKey];
  }, [fees, config.feesKey]);
  const payableAmount = entityFees
    ? resolveFeeQuote(entityFees, selectedType, specialSaleDays).amount
    : 0;

  const cashBalance = wallet?.balance ?? 0;
  const bonusBalance = wallet?.bonusBalance ?? 0;
  const availableForPromo = wallet?.availableForPromo ?? cashBalance + bonusBalance;
  const walletCanPay = payableAmount > 0 && availableForPromo >= payableAmount;
  const gatewayUnavailable = Boolean(unavailableLabel && !walletCanPay);
  const isLoading = feesLoading || walletLoading;

  useEffect(() => {
    if (!walletCanPay && paymentMethod === "WALLET") {
      setPaymentMethod("DIRECT");
    }
  }, [walletCanPay, paymentMethod]);

  const purchase = usePurchasePromotion(config.entity, listingId, () =>
    router.push(manageHref),
  );

  const summaryBits = [
    TYPE_LABELS[selectedType],
    selectedType === "SPECIAL_SALE"
      ? `${specialSaleDays.toLocaleString("fa-IR")} روزه`
      : null,
    discountPercent != null
      ? `تخفیف ${discountPercent.toLocaleString("fa-IR")}٪`
      : null,
  ].filter(Boolean);

  const handlePurchase = () => {
    if (paymentMethod === "WALLET" && !walletCanPay) {
      setPaymentError("موجودی کیف پول کافی نیست. پرداخت مستقیم را انتخاب کنید.");
      setPaymentMethod("DIRECT");
      return;
    }
    setPaymentError(null);
    purchase.mutate({
      type: selectedType,
      discountPercent,
      specialSaleDays: selectedType === "SPECIAL_SALE" ? specialSaleDays : undefined,
      promotionStyleBadge:
        selectedType === "SPECIAL_SALE" && (kind === "products" || kind === "ads")
          ? promotionStyleBadge
          : undefined,
    });
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-[#f4f7f4] pb-28" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-[#e5eae6] bg-[#f4f7f4]/95 backdrop-blur">
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex size-9 items-center justify-center rounded-full text-[#6e7a6f] transition hover:bg-black/5"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 text-center">
            <h1 className="truncate text-sm font-bold text-[#1a1c1a]">{config.title}</h1>
          </div>
          <div aria-hidden />
        </div>
      </header>

      <main className="space-y-3 px-4 py-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </div>
        ) : (
          <>
            <section className="rounded-2xl border border-[#e5eae6] bg-white p-4 shadow-[0_1px_2px_rgba(26,28,26,0.04)]">
              <p className="text-[11px] font-medium text-[#6e7a6f]">خلاصه سفارش</p>
              <p className="mt-1.5 text-[15px] font-bold text-[#1a1c1a]">
                {summaryBits.join(" · ")}
              </p>
              <div className="mt-4 rounded-xl bg-[#f4f7f4] px-3.5 py-3 text-center">
                <p className="text-[11px] font-medium text-[#6e7a6f]">مبلغ نهایی</p>
                <p className="mt-1 text-[22px] font-black tabular-nums text-[#006a37]">
                  {formatCurrency(payableAmount)}{" "}
                  <span className="text-[13px] font-bold">تومان</span>
                </p>
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#e5eae6] bg-white shadow-[0_1px_2px_rgba(26,28,26,0.04)]">
              <div className="flex items-center gap-2 border-b border-[#eef2ef] px-4 py-3">
                <Wallet className="size-4 text-[#006a37]" />
                <p className="text-[13px] font-bold text-[#1a1c1a]">کیف پول شما</p>
              </div>
              <div className="space-y-2.5 px-4 py-3.5">
                <WalletLine
                  icon={Building2}
                  label="موجودی نقدی"
                  value={`${formatCurrency(cashBalance)} تومان`}
                />
                <WalletLine
                  icon={Gift}
                  label="اعتبار هدیه"
                  value={`${formatCurrency(bonusBalance)} تومان`}
                />
                <div className="rounded-xl bg-[#f4f7f4] px-3 py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[12px] font-semibold text-[#1a1c1a]">قابل استفاده برای ارتقاء</p>
                    <p className="text-[13px] font-black tabular-nums text-[#006a37]">
                      {formatCurrency(availableForPromo)} تومان
                    </p>
                  </div>
                  {walletCanPay ? (
                    <p className="mt-1.5 text-[11px] leading-5 text-emerald-700">
                      موجودی برای این پرداخت کافی است.
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] leading-5 text-[#8a5a1f]">
                      موجودی برای این مبلغ کافی نیست؛ پرداخت مستقیم را انتخاب کنید.
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="space-y-2.5">
              <p className="px-1 text-[13px] font-bold text-[#1a1c1a]">روش پرداخت</p>

              <PaymentMethodCard
                active={paymentMethod === "DIRECT"}
                disabled={!paymentTargetReady || gatewayUnavailable}
                title={
                  gatewayUnavailable
                    ? unavailableLabel ?? "پرداخت مستقیم"
                    : "پرداخت مستقیم"
                }
                description={
                  gatewayUnavailable
                    ? "این درگاه در حال حاضر فعال نیست."
                    : "پرداخت مبلغ نهایی و فعال‌سازی ارتقاء"
                }
                icon={CreditCard}
                onSelect={() => {
                  if (gatewayUnavailable) return;
                  setPaymentMethod("DIRECT");
                  setPaymentError(null);
                }}
              />

              <PaymentMethodCard
                active={paymentMethod === "WALLET"}
                disabled={!walletCanPay}
                title="پرداخت از کیف پول"
                description={
                  walletCanPay
                    ? "کسر مستقیم از موجودی قابل استفاده"
                    : "موجودی کافی نیست"
                }
                icon={Wallet}
                onSelect={() => {
                  if (!walletCanPay) return;
                  setPaymentMethod("WALLET");
                  setPaymentError(null);
                }}
              />

              {paymentError ? (
                <p className="px-1 text-[12px] font-medium text-destructive">{paymentError}</p>
              ) : null}
            </section>

            <Button
              type="button"
              className="h-12 w-full rounded-2xl bg-[#006a37] text-sm font-bold text-white hover:bg-[#005229]"
              disabled={
                !paymentTargetReady ||
                gatewayUnavailable ||
                purchase.isPending ||
                payableAmount <= 0
              }
              onClick={handlePurchase}
            >
              {purchase.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  در حال پرداخت...
                </>
              ) : (
                gatewayUnavailable
                  ? unavailableLabel
                  : `پرداخت ${formatCurrency(payableAmount)} تومان`
              )}
            </Button>
          </>
        )}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};

const WalletLine = ({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Building2;
  label: string;
  value: string;
}) => (
  <div className="flex items-center justify-between gap-3">
    <span className="inline-flex items-center gap-2 text-[12px] text-[#6e7a6f]">
      <Icon className="size-3.5 opacity-70" />
      {label}
    </span>
    <span className="text-[12px] font-bold tabular-nums text-[#1a1c1a]">{value}</span>
  </div>
);

const PaymentMethodCard = ({
  active,
  disabled = false,
  title,
  description,
  icon: Icon,
  onSelect,
}: {
  active: boolean;
  disabled?: boolean;
  title: string;
  description: string;
  icon: typeof CreditCard;
  onSelect: () => void;
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onSelect}
    className={cn(
      "flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3.5 text-right transition",
      disabled
        ? "cursor-not-allowed border-[#e5eae6] bg-[#f7f8f6] opacity-55"
        : active
          ? "border-primary/40 bg-primary/5 ring-1 ring-primary/15"
          : "border-[#e5eae6] bg-white hover:border-primary/25",
    )}
  >
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl",
        active && !disabled ? "bg-primary text-primary-foreground" : "bg-[#edf3eb] text-[#006a37]",
      )}
    >
      <Icon className="size-4.5" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-[14px] font-bold text-[#1a1c1a]">{title}</span>
      <span className="mt-0.5 block text-[11px] leading-5 text-[#6e7a6f]">{description}</span>
    </span>
    <span
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full border",
        active && !disabled
          ? "border-primary bg-primary text-primary-foreground"
          : "border-[#c5cbc5] bg-white text-transparent",
      )}
    >
      <Check className="size-3" strokeWidth={3} />
    </span>
  </button>
);

const resolveFeeQuote = (
  fees: PromotionEntityFees,
  type: ListingPromotionType,
  specialSaleDays: number,
): PromotionFeeQuote => {
  switch (type) {
    case "UPGRADE":
      return fees.upgrade;
    case "DISCOUNT":
      return fees.discount;
    case "QUICK_SALE":
      return fees.quickSale;
    case "SPECIAL_SALE":
      return (
        fees.specialSalePackages.find((item) => item.days === specialSaleDays) ?? {
          amount: 0,
          listAmount: null,
          savings: 0,
        }
      );
    default:
      return { amount: 0, listAmount: null, savings: 0 };
  }
};
