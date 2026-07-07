"use client";

import { useMemo, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format-currency";
import { usePromotionFees } from "@/features/profile/listings/promotion/api/use-promotion-fees.api";
import { usePurchasePromotion } from "@/features/profile/listings/promotion/api/use-purchase-promotion.api";
import type {
  ListingPromotionEntity,
  ListingPromotionType,
  PromotionEntityFees,
} from "@/features/profile/listings/manage/listing-manage.types";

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

const PRODUCT_OPTIONS: UpgradeOption[] = [
  {
    id: "UPGRADE",
    title: "ارتقاء",
    description: "محصول شما دوباره به ابتدای لیست برمی‌گردد",
    icon: TrendingUp,
    durationLabel: "۲۴ ساعته",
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
    description: "برچسب تخفیف روی قیمت + ارتقاء در لیست",
    icon: Percent,
    durationLabel: "همراه ارتقاء",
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

type ListingUpgradePageViewProps = {
  kind: "products" | "ads";
  listingId: number;
};

export const ListingUpgradePageView = ({ kind, listingId }: ListingUpgradePageViewProps) => {
  const router = useRouter();
  const { data: fees, isLoading } = usePromotionFees();
  const entity: ListingPromotionEntity = kind === "products" ? "OWNER_PRODUCT" : "CLASSIFIED";
  const manageHref = kind === "products" ? `/profile/products/${listingId}` : `/profile/ads/${listingId}`;

  const [selectedType, setSelectedType] = useState<ListingPromotionType>("UPGRADE");
  const [discountPercent, setDiscountPercent] = useState("");
  const [specialSaleDays, setSpecialSaleDays] = useState<3 | 5 | 7>(3);

  const purchase = usePurchasePromotion(entity, listingId, () => router.push(manageHref));

  const entityFees = useMemo(() => {
    if (!fees) return null;
    return kind === "products" ? fees.ownerProduct : fees.classified;
  }, [fees, kind]);

  const selectedOption = PRODUCT_OPTIONS.find((option) => option.id === selectedType) ?? PRODUCT_OPTIONS[0];
  const payableAmount = entityFees ? resolvePayableAmount(entityFees, selectedType, specialSaleDays) : 0;

  const handlePurchase = () => {
    const parsedDiscount = discountPercent ? Number(discountPercent) : undefined;

    if (selectedOption.requiresDiscount && (!parsedDiscount || parsedDiscount < 1 || parsedDiscount > 100)) {
      return;
    }

    purchase.mutate({
      type: selectedType,
      discountPercent: parsedDiscount,
      specialSaleDays: selectedType === "SPECIAL_SALE" ? specialSaleDays : undefined,
    });
  };

  const labels =
    kind === "products"
      ? { title: "ارتقاء محصول", item: "محصول" }
      : { title: "ارتقاء آگهی", item: "آگهی" };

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
            <h1 className="truncate text-sm font-bold text-foreground">{labels.title}</h1>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">پرداخت از کیف پول</p>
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
        ) : (
          <>
            <section className="rounded-2xl border border-border bg-card p-4">
              <p className="text-sm leading-7 text-muted-foreground">
                با ارتقاء {labels.item}، شانس دیده شدن بیشتر می‌شود. مبلغ از کیف پول شما کسر می‌شود.
              </p>
            </section>

            <section className="space-y-2">
              {PRODUCT_OPTIONS.map((option) => {
                const Icon = option.icon;
                const amount = entityFees ? resolvePayableAmount(entityFees, option.id, specialSaleDays) : 0;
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
                        <span className="mt-0.5 block text-xs text-muted-foreground">{option.description}</span>
                        <span className="mt-1 block text-[11px] font-medium text-primary">
                          {option.durationLabel}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 text-left text-sm font-bold text-foreground">
                      {formatCurrency(amount)}
                    </span>
                  </button>
                );
              })}
            </section>

            {selectedOption.hasSpecialDays && entityFees ? (
              <section className="rounded-2xl border border-border bg-card p-4">
                <p className="mb-2 text-sm font-semibold text-foreground">مدت نمایش ویژه</p>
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
                      <p className="mt-1 text-[11px]">{formatCurrency(pkg.amount)}</p>
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            {selectedOption.requiresDiscount || selectedOption.optionalDiscount ? (
              <section className="rounded-2xl border border-border bg-card p-4">
                <label className="mb-2 block text-sm font-semibold text-foreground">
                  درصد تخفیف {selectedOption.requiresDiscount ? "" : "(اختیاری)"}
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={discountPercent}
                  onChange={(event) => setDiscountPercent(event.target.value.replace(/[^\d]/g, ""))}
                  placeholder="مثال: ۱۰"
                  className="text-left"
                  dir="ltr"
                />
              </section>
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
              ) : (
                `پرداخت ${formatCurrency(payableAmount)}`
              )}
            </Button>
          </>
        )}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};

const resolvePayableAmount = (
  fees: PromotionEntityFees,
  type: ListingPromotionType,
  specialSaleDays: number,
) => {
  switch (type) {
    case "UPGRADE":
      return fees.upgrade.amount;
    case "DISCOUNT":
      return fees.discount.amount;
    case "QUICK_SALE":
      return fees.quickSale.amount;
    case "SPECIAL_SALE":
      return fees.specialSalePackages.find((item) => item.days === specialSaleDays)?.amount ?? 0;
    default:
      return 0;
  }
};
