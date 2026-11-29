"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Loader2 } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format-currency";
import { useWallet } from "@/features/profile/wallet/api/use-wallet.api";
import { usePromotionFees } from "@/features/profile/listings/promotion/api/use-promotion-fees.api";
import { usePurchasePromotion } from "@/features/profile/listings/promotion/api/use-purchase-promotion.api";
import type {
  ListingPromotionEntity,
  ListingPromotionType,
  PromotionEntityFees,
  PromotionFeeQuote,
} from "@/features/profile/listings/manage/listing-manage.types";

type UpgradeKind = "products" | "ads" | "business" | "equipment";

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
  const { data: fees, isLoading } = usePromotionFees();
  const { data: wallet } = useWallet();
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
  const walletBalance = wallet?.balance ?? 0;

  const purchase = usePurchasePromotion(config.entity, listingId, () =>
    router.push(manageHref),
  );

  const handlePurchase = () => {
    if (paymentMethod === "WALLET" && walletBalance < payableAmount) {
      setPaymentError("موجودی کیف پول کافی نیست. روش پرداخت مستقیم را انتخاب کنید.");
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
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={() => router.back()}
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

      <main className="space-y-4 px-4 py-4">
        <section className="rounded-2xl border border-border bg-card p-4 text-center">
          <p className="text-xs text-muted-foreground">مبلغ نهایی پرداخت</p>
          <p className="mt-2 text-xl font-black text-foreground">
            {isLoading ? "..." : `${formatCurrency(payableAmount)} تومان`}
          </p>
        </section>

        <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <p className="text-sm font-semibold text-foreground">روش پرداخت</p>

          <button
            type="button"
            onClick={() => {
              setPaymentMethod("DIRECT");
              setPaymentError(null);
            }}
            className={cn(
              "w-full rounded-xl border px-3 py-3 text-right transition",
              paymentMethod === "DIRECT" ? "border-primary bg-primary/8" : "border-border bg-background",
            )}
          >
            <p className="text-sm font-bold">پرداخت مستقیم</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setPaymentMethod("WALLET");
              setPaymentError(null);
            }}
            className={cn(
              "w-full rounded-xl border px-3 py-3 text-right transition",
              paymentMethod === "WALLET" ? "border-primary bg-primary/8" : "border-border bg-background",
            )}
          >
            <p className="text-sm font-bold">پرداخت از کیف پول</p>
          </button>

          {paymentError ? <p className="text-xs font-medium text-destructive">{paymentError}</p> : null}

          <Button
            type="button"
            className="h-12 w-full rounded-2xl text-sm font-bold"
            disabled={purchase.isPending || isLoading || payableAmount <= 0}
            onClick={handlePurchase}
          >
            {purchase.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                در حال پرداخت...
              </>
            ) : (
              `پرداخت ${formatCurrency(payableAmount)} تومان`
            )}
          </Button>
        </section>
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
