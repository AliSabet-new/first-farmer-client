"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Crown,
  Loader2,
  Percent,
  TrendingUp,
  Zap,
} from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format-currency";
import { ProductDiscountInput } from "@/features/products/create/components/product-discount-input.view";
import { useWallet } from "@/features/profile/wallet/api/use-wallet.api";
import { usePromotionFees } from "@/features/profile/listings/promotion/api/use-promotion-fees.api";
import { usePurchasePromotion } from "@/features/profile/listings/promotion/api/use-purchase-promotion.api";
import { PromotionStyleBadgePicker } from "@/features/special-sales/components/promotion-style-badge-picker.view";
import { usePromotionStyleBadges } from "@/features/special-sales/api/use-promotion-style-badges.api";
import type {
  ListingPromotionEntity,
  ListingPromotionType,
  PromotionEntityFees,
  PromotionFeeQuote,
} from "@/features/profile/listings/manage/listing-manage.types";

type UpgradeKind = "products" | "ads" | "business" | "equipment";

type UpgradeOption = {
  id: ListingPromotionType;
  title: string;
  description: string;
  icon: typeof TrendingUp;
  durationLabel: string;
  requiresDiscount?: boolean;
  hasSpecialDays?: boolean;
  optionalDiscount?: boolean;
};

const BASE_OPTIONS: UpgradeOption[] = [
  {
    id: "UPGRADE",
    title: "ارتقاء",
    description: "",
    icon: TrendingUp,
    durationLabel: "",
  },
  {
    id: "SPECIAL_SALE",
    title: "فروش ویژه",
    description: "نمایش در بخش ویژه با برچسب متمایز",
    icon: Crown,
    durationLabel: "انتخاب مدت",
    hasSpecialDays: true,
    optionalDiscount: true,
  },
  {
    id: "DISCOUNT",
    title: "تخفیف و ارتقاء",
    description: "",
    icon: Percent,
    durationLabel: "",
    requiresDiscount: true,
  },
  {
    id: "QUICK_SALE",
    title: "فروش فوری",
    description: "اولویت نمایش با برچسب فوری",
    icon: Zap,
    durationLabel: "۷ روزه",
    optionalDiscount: true,
  },
];

const KIND_CONFIG: Record<
  UpgradeKind,
  {
    entity: ListingPromotionEntity;
    manageHref: (id: number) => string;
    title: string;
    item: string;
    options: UpgradeOption[];
    feesKey: keyof Pick<
      import("@/features/profile/listings/manage/listing-manage.types").PromotionFeesData,
      "classified" | "ownerProduct" | "business" | "equipmentOffering"
    >;
  }
> = {
  products: {
    entity: "OWNER_PRODUCT",
    manageHref: (id) => `/profile/products/${id}`,
    title: "ارتقاء محصول",
    item: "محصول",
    options: BASE_OPTIONS.map((option) =>
      option.id === "UPGRADE"
        ? { ...option, description: "محصول شما دوباره به ابتدای لیست برمی‌گردد" }
        : option,
    ),
    feesKey: "ownerProduct",
  },
  ads: {
    entity: "CLASSIFIED",
    manageHref: (id) => `/profile/ads/${id}`,
    title: "ارتقاء آگهی",
    item: "آگهی",
    options: BASE_OPTIONS.map((option) =>
      option.id === "UPGRADE"
        ? { ...option, description: "آگهی شما دوباره به ابتدای لیست برمی‌گردد" }
        : option,
    ),
    feesKey: "classified",
  },
  business: {
    entity: "BUSINESS",
    manageHref: (id) => `/profile/business/${id}`,
    title: "ارتقاء تأمین‌کننده",
    item: "پروفایل",
    options: BASE_OPTIONS.filter((option) => option.id !== "DISCOUNT").map((option) =>
      option.id === "UPGRADE"
        ? { ...option, description: "پروفایل شما در لیست تأمین‌کنندگان بالاتر دیده می‌شود" }
        : option.id === "SPECIAL_SALE"
          ? { ...option, optionalDiscount: false }
          : option.id === "QUICK_SALE"
            ? { ...option, optionalDiscount: false }
            : option,
    ),
    feesKey: "business",
  },
  equipment: {
    entity: "EQUIPMENT_OFFERING",
    manageHref: (id) => `/equipment/${id}`,
    title: "ارتقاء ماشین",
    item: "ماشین",
    options: BASE_OPTIONS.map((option) =>
      option.id === "UPGRADE"
        ? { ...option, description: "ماشین شما در لیست پهپاد/کمباین بالاتر دیده می‌شود" }
        : option,
    ),
    feesKey: "equipmentOffering",
  },
};

type ListingUpgradePageViewProps = {
  kind: UpgradeKind;
  listingId: number;
};

export const ListingUpgradePageView = ({ kind, listingId }: ListingUpgradePageViewProps) => {
  const router = useRouter();
  const { data: fees, isLoading } = usePromotionFees();
  const { data: wallet } = useWallet();
  const config = KIND_CONFIG[kind];
  const manageHref = config.manageHref(listingId);

  const [selectedType, setSelectedType] = useState<ListingPromotionType>("UPGRADE");
  const [discountPercent, setDiscountPercent] = useState("");
  const [specialSaleDays, setSpecialSaleDays] = useState<3 | 5 | 7>(3);
  const [promotionStyleBadge, setPromotionStyleBadge] = useState("");
  const [step, setStep] = useState<"upgrade" | "payment">("upgrade");
  const [paymentMethod, setPaymentMethod] = useState<"DIRECT" | "WALLET">("DIRECT");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const { options: styleBadgeOptions } = usePromotionStyleBadges(true);

  useEffect(() => {
    if (promotionStyleBadge) return;
    const first = styleBadgeOptions[0]?.value;
    if (first) setPromotionStyleBadge(first);
  }, [promotionStyleBadge, styleBadgeOptions]);

  const purchase = usePurchasePromotion(config.entity, listingId, () => router.push(manageHref));

  const entityFees = useMemo(() => {
    if (!fees) return null;
    return fees[config.feesKey];
  }, [fees, config.feesKey]);

  const upgradeOptions = config.options;
  const selectedOption =
    upgradeOptions.find((option) => option.id === selectedType) ?? upgradeOptions[0];
  const payableAmount = entityFees ? resolvePayableAmount(entityFees, selectedType, specialSaleDays) : 0;
  const walletBalance = wallet?.balance ?? 0;
  const shortfall = Math.max(0, payableAmount - walletBalance);

  const handleProceedToPayment = () => {
    setPaymentError(null);
    setStep("payment");
  };

  const handlePurchase = () => {
    const parsedDiscount = discountPercent ? Number(discountPercent) : undefined;

    if (selectedOption.requiresDiscount && (!parsedDiscount || parsedDiscount < 1 || parsedDiscount > 100)) {
      return;
    }
    if (paymentMethod === "WALLET" && shortfall > 0) {
      setPaymentError("موجودی کیف پول کافی نیست. روش پرداخت مستقیم را انتخاب کنید.");
      return;
    }
    setPaymentError(null);

    purchase.mutate({
      type: selectedType,
      discountPercent: parsedDiscount,
      specialSaleDays: selectedType === "SPECIAL_SALE" ? specialSaleDays : undefined,
      promotionStyleBadge:
        selectedType === "SPECIAL_SALE" && (kind === "products" || kind === "ads")
          ? promotionStyleBadge
          : undefined,
    });
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={() => router.push(manageHref)}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 text-center">
            <h1 className="truncate text-sm font-bold text-foreground">{config.title}</h1>
          </div>
          <div aria-hidden />
        </div>
      </header>

      <main className="min-w-0 space-y-4 px-4 py-4">
        {kind === "ads" || kind === "products" ? (
          <p className="text-sm leading-7 text-foreground">
            با ارتقاء {config.item} شانس دیده شدن بیشتر می‌شود
          </p>
        ) : null}
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
        ) : (
          <>
            <section className="space-y-2">
              {upgradeOptions.map((option) => {
                const Icon = option.icon;
                const quote = entityFees
                  ? resolveFeeQuote(entityFees, option.id, specialSaleDays)
                  : null;
                const isActive = selectedType === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedType(option.id)}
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
                        {option.description ? (
                          <span className="mt-0.5 block text-xs text-muted-foreground">{option.description}</span>
                        ) : null}
                        {option.durationLabel ? (
                          <span className="mt-1 block text-[11px] font-medium text-primary">
                            {option.durationLabel}
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <FeePriceLabel quote={quote} />
                  </button>
                );
              })}
            </section>

            {selectedOption.hasSpecialDays && entityFees ? (
              <section className="rounded-2xl border border-border bg-card p-4">
                <p className="mb-2 text-sm font-semibold text-foreground">مدت نمایش ویژه</p>
                {entityFees.specialSalePerDay ? (
                  <p className="mb-3 text-[11px] text-muted-foreground">
                    نرخ روزانه:{" "}
                    {entityFees.specialSalePerDay.listAmount != null &&
                    entityFees.specialSalePerDay.listAmount > entityFees.specialSalePerDay.amount ? (
                      <>
                        <span className="line-through">
                          {formatCurrency(entityFees.specialSalePerDay.listAmount)}
                        </span>
                        {" → "}
                      </>
                    ) : null}
                    <span className="font-semibold text-foreground">
                      {formatCurrency(entityFees.specialSalePerDay.amount)}
                    </span>{" "}
                    تومان
                  </p>
                ) : null}
                <div className="grid grid-cols-3 gap-2">
                  {entityFees.specialSalePackages.map((pkg) => (
                    <button
                      key={pkg.days}
                      type="button"
                      onClick={() => setSpecialSaleDays(pkg.days as 3 | 5 | 7)}
                      className={cn(
                        "rounded-xl border px-2 py-3 text-center transition",
                        specialSaleDays === pkg.days
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-muted-foreground",
                      )}
                    >
                      <p className="text-sm font-bold">{pkg.days.toLocaleString("fa-IR")} روز</p>
                      <div className="mt-1 flex flex-col items-center gap-0.5 text-[11px]">
                        {pkg.listAmount != null && pkg.listAmount > pkg.amount ? (
                          <span className="text-[10px] line-through opacity-70">
                            {formatCurrency(pkg.listAmount)}
                          </span>
                        ) : null}
                        <span className="font-bold">{formatCurrency(pkg.amount)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            {selectedType === "SPECIAL_SALE" && (kind === "products" || kind === "ads") ? (
              <section className="rounded-2xl border border-border bg-card p-4">
                <p className="mb-1 text-sm font-semibold text-foreground">برچسب نمایش روی کارت</p>
                <p className="mb-3 text-[11px] leading-5 text-muted-foreground">
                  این برچسب روی تصویر کارت فروش ویژه نشان داده می‌شود.
                </p>
                <PromotionStyleBadgePicker
                  value={promotionStyleBadge}
                  options={styleBadgeOptions}
                  disabled={purchase.isPending}
                  onChange={setPromotionStyleBadge}
                />
              </section>
            ) : null}

            {selectedOption.requiresDiscount || selectedOption.optionalDiscount ? (
              <section className="rounded-2xl border border-border bg-card p-4">
                <label className="mb-2 block text-sm font-semibold text-foreground">
                  درصد تخفیف {selectedOption.requiresDiscount ? "" : "(اختیاری)"}
                </label>
                <ProductDiscountInput
                  value={discountPercent ? Number(discountPercent) : undefined}
                  onChange={(next) => setDiscountPercent(next == null ? "" : String(next))}
                />
              </section>
            ) : null}

            {step === "upgrade" ? (
              <Button
                type="button"
                className="h-12 w-full rounded-2xl text-sm font-bold"
                disabled={payableAmount <= 0}
                onClick={handleProceedToPayment}
              >
                ادامه و انتخاب روش پرداخت
              </Button>
            ) : (
              <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">روش پرداخت</p>
                  <button
                    type="button"
                    className="text-xs font-semibold text-primary"
                    onClick={() => setStep("upgrade")}
                  >
                    تغییر نوع ارتقاء
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod("DIRECT");
                    setPaymentError(null);
                  }}
                  className={cn(
                    "w-full rounded-xl border px-3 py-3 text-right transition",
                    paymentMethod === "DIRECT"
                      ? "border-primary bg-primary/8"
                      : "border-border bg-background",
                  )}
                >
                  <p className="text-sm font-bold">پرداخت مستقیم</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    پرداخت درگاه انجام می‌شود و ارتقاء فعال خواهد شد.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod("WALLET");
                    setPaymentError(null);
                  }}
                  className={cn(
                    "w-full rounded-xl border px-3 py-3 text-right transition",
                    paymentMethod === "WALLET"
                      ? "border-primary bg-primary/8"
                      : "border-border bg-background",
                  )}
                >
                  <p className="text-sm font-bold">پرداخت از کیف پول</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    موجودی کیف پول: {formatCurrency(walletBalance)} تومان
                  </p>
                </button>

                {paymentError ? (
                  <p className="text-xs font-medium text-destructive">{paymentError}</p>
                ) : null}

                <Button
                  type="button"
                  className="h-12 w-full rounded-2xl text-sm font-bold"
                  disabled={purchase.isPending || payableAmount <= 0}
                  onClick={handlePurchase}
                >
                  {purchase.isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      در حال پرداخت...
                    </>
                  ) : paymentMethod === "WALLET" ? (
                    `پرداخت ${formatCurrency(payableAmount)} از کیف پول`
                  ) : (
                    `پرداخت مستقیم ${formatCurrency(shortfall > 0 ? shortfall : payableAmount)} تومان`
                  )}
                </Button>
              </section>
            )}
          </>
        )}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};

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

const resolvePayableAmount = (
  fees: PromotionEntityFees,
  type: ListingPromotionType,
  specialSaleDays: number,
) => resolveFeeQuote(fees, type, specialSaleDays).amount;

const FeePriceLabel = ({ quote }: { quote: PromotionFeeQuote | null }) => {
  if (!quote) return <span className="shrink-0 text-sm font-bold">—</span>;

  const hasDiscount = quote.listAmount != null && quote.listAmount > quote.amount;
  if (!hasDiscount) {
    return (
      <span className="shrink-0 text-left text-sm font-bold text-foreground">
        {formatCurrency(quote.amount)}
      </span>
    );
  }

  return (
    <span className="flex shrink-0 flex-col items-end gap-0.5 text-left">
      {quote.discountPercent != null ? (
        <span className="rounded bg-rose-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
          {quote.discountPercent}%
        </span>
      ) : null}
      <span className="text-[10px] text-muted-foreground line-through">
        {formatCurrency(quote.listAmount)}
      </span>
      <span className="text-sm font-bold text-rose-600">{formatCurrency(quote.amount)}</span>
    </span>
  );
};
