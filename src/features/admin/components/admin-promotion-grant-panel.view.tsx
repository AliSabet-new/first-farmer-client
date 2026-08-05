"use client";

import { useMemo, useState } from "react";
import { Crown, Loader2, Percent, TrendingUp, X, Zap } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PROMOTION_TIER } from "@/lib/listing-promotion";
import { ProductDiscountInput } from "@/features/products/create/components/product-discount-input.view";
import { useAdminGrantPromotion } from "@/features/admin/api/use-admin-grant-promotion.api";
import {
  PROMOTION_STYLE_BADGE_OPTIONS,
  normalizePromotionStyleBadge,
  type PromotionStyleBadge,
} from "@/features/special-sales/promotion-style-badge";
import type {
  ListingPromotionEntity,
  ListingPromotionType,
} from "@/features/profile/listings/manage/listing-manage.types";

type AdminPromotionGrantPanelProps = {
  entity: ListingPromotionEntity;
  listingId: number;
  title?: string;
  compact?: boolean;
  invalidateKeys?: string[][];
  currentTier?: number | null;
  currentBadge?: string | null;
  currentStyleBadge?: string | null;
  currentDiscountPercent?: number | null;
};

type Option = {
  id: ListingPromotionType;
  label: string;
  icon: typeof TrendingUp;
};

const ALL_OPTIONS: Option[] = [
  { id: "UPGRADE", label: "ارتقاء", icon: TrendingUp },
  { id: "SPECIAL_SALE", label: "فروش ویژه", icon: Crown },
  { id: "DISCOUNT", label: "تخفیف", icon: Percent },
  { id: "QUICK_SALE", label: "فوری", icon: Zap },
];

const tierToType = (tier?: number | null): ListingPromotionType => {
  switch (tier) {
    case PROMOTION_TIER.SPECIAL_SALE:
      return "SPECIAL_SALE";
    case PROMOTION_TIER.QUICK_SALE:
      return "QUICK_SALE";
    case PROMOTION_TIER.DISCOUNT:
      return "DISCOUNT";
    default:
      return "UPGRADE";
  }
};

export const AdminPromotionGrantPanel = ({
  entity,
  listingId,
  title = "ارتقاء / تبلیغ (رایگان)",
  compact = false,
  invalidateKeys = [],
  currentTier,
  currentBadge,
  currentStyleBadge,
  currentDiscountPercent,
}: AdminPromotionGrantPanelProps) => {
  const options = useMemo(
    () => (entity === "BUSINESS" ? ALL_OPTIONS.filter((item) => item.id !== "DISCOUNT") : ALL_OPTIONS),
    [entity],
  );

  const [selectedType, setSelectedType] = useState<ListingPromotionType>(() => tierToType(currentTier));
  const [discountPercent, setDiscountPercent] = useState(
    currentDiscountPercent != null && currentDiscountPercent > 0 ? String(currentDiscountPercent) : "",
  );
  const [specialSaleDays, setSpecialSaleDays] = useState<3 | 5 | 7>(3);
  const [promotionStyleBadge, setPromotionStyleBadge] = useState<PromotionStyleBadge>(
    () => normalizePromotionStyleBadge(currentStyleBadge) ?? "TODAY_SPECIAL",
  );

  const grant = useAdminGrantPromotion(entity, listingId, invalidateKeys);

  const selected = options.find((item) => item.id === selectedType) ?? options[0];
  const needsDiscount = selected.id === "DISCOUNT";
  const optionalDiscount = selected.id === "QUICK_SALE" || selected.id === "SPECIAL_SALE";
  const needsSpecialDays = selected.id === "SPECIAL_SALE";
  const needsStyleBadge =
    selected.id === "SPECIAL_SALE" && (entity === "OWNER_PRODUCT" || entity === "CLASSIFIED");
  const hasActivePromotion = (currentTier ?? 0) > 0;
  const hasActiveDiscount = (currentDiscountPercent ?? 0) > 0;

  const handleGrant = () => {
    const parsedDiscount = discountPercent !== "" ? Number(discountPercent) : undefined;

    if (needsDiscount && (parsedDiscount == null || parsedDiscount < 1 || parsedDiscount > 100)) {
      toast.error("درصد تخفیف معتبر وارد کنید");
      return;
    }

    if (needsStyleBadge && !promotionStyleBadge) {
      toast.error("برچسب نمایش فروش ویژه را انتخاب کنید");
      return;
    }

    grant.mutate({
      type: selectedType,
      discountPercent:
        needsDiscount || optionalDiscount
          ? parsedDiscount ?? (optionalDiscount ? 0 : undefined)
          : undefined,
      clearDiscount: optionalDiscount && (parsedDiscount == null || parsedDiscount === 0),
      specialSaleDays: needsSpecialDays ? specialSaleDays : undefined,
      promotionStyleBadge: needsStyleBadge ? promotionStyleBadge : null,
    });
  };

  const handleClearPromotion = () => {
    grant.mutate({ clearPromotion: true });
  };

  const handleClearDiscountOnly = () => {
    grant.mutate({
      type: selectedType,
      clearDiscount: true,
      discountPercent: 0,
      specialSaleDays: needsSpecialDays ? specialSaleDays : undefined,
      promotionStyleBadge: needsStyleBadge ? promotionStyleBadge : null,
    });
    setDiscountPercent("");
  };

  return (
    <section className={cn("rounded-xl border border-border bg-muted/10", compact ? "p-3" : "p-4")} dir="rtl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            تغییر نوع ارتقاء یا حذف تخفیف — بدون محدودیت سطح قبلی
          </p>
        </div>
        {currentBadge ? (
          <span className="shrink-0 rounded-md bg-primary/10 px-2 py-1 text-[10px] font-bold text-primary">
            فعلی: {currentBadge}
          </span>
        ) : currentTier && currentTier > 0 ? (
          <span className="shrink-0 rounded-md bg-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground">
            سطح {currentTier.toLocaleString("fa-IR")}
          </span>
        ) : null}
      </div>

      <div className={cn("mt-3 grid gap-2", compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4")}>
        {options.map((option) => {
          const Icon = option.icon;
          const active = selectedType === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setSelectedType(option.id)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-semibold transition",
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:border-primary/30",
              )}
            >
              <Icon className="size-3.5" />
              {option.label}
            </button>
          );
        })}
      </div>

      {needsSpecialDays ? (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {([3, 5, 7] as const).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setSpecialSaleDays(days)}
              className={cn(
                "rounded-lg border px-2 py-2 text-center text-[11px] font-semibold transition",
                specialSaleDays === days
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground",
              )}
            >
              {days.toLocaleString("fa-IR")} روز
            </button>
          ))}
        </div>
      ) : null}

      {needsStyleBadge ? (
        <div className="mt-3 space-y-2">
          <p className="text-xs font-medium text-muted-foreground">برچسب نمایش روی کارت</p>
          <div className="grid gap-2">
            {PROMOTION_STYLE_BADGE_OPTIONS.map((option) => {
              const active = promotionStyleBadge === option.value;
              const Icon = option.icon;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPromotionStyleBadge(option.value)}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-right transition",
                    active
                      ? "border-primary bg-primary/5 ring-1 ring-primary/15"
                      : "border-border bg-background hover:border-primary/25",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
                      option.className,
                    )}
                  >
                    <Icon
                      size={12}
                      className={cn(option.value === "FEATURED" && "fill-current")}
                    />
                    {option.label}
                  </span>
                  <span
                    className={cn(
                      "size-4 rounded-full border",
                      active ? "border-primary bg-primary" : "border-muted-foreground/30",
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {needsDiscount || optionalDiscount ? (
        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-muted-foreground">
              درصد تخفیف {needsDiscount ? "" : "(خالی = بدون تخفیف)"}
            </label>
            {hasActiveDiscount || discountPercent ? (
              <button
                type="button"
                onClick={handleClearDiscountOnly}
                disabled={grant.isPending}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:underline"
              >
                <X className="size-3" />
                حذف تخفیف
              </button>
            ) : null}
          </div>
          <ProductDiscountInput
            value={discountPercent ? Number(discountPercent) : undefined}
            onChange={(next) => setDiscountPercent(next == null ? "" : String(next))}
          />
        </div>
      ) : null}

      <div className={cn("mt-3 flex gap-2", compact ? "flex-col" : "flex-row")}>
        <Button
          type="button"
          size="sm"
          className="flex-1"
          disabled={grant.isPending}
          onClick={handleGrant}
        >
          {grant.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              در حال اعمال...
            </>
          ) : (
            "اعمال ارتقاء"
          )}
        </Button>
        {hasActivePromotion ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="shrink-0 text-rose-600 hover:text-rose-700"
            disabled={grant.isPending}
            onClick={handleClearPromotion}
          >
            حذف ارتقاء
          </Button>
        ) : null}
      </div>
    </section>
  );
};
