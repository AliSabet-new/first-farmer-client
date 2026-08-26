"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Image } from "@/components/app-image";
import { useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Package,
  Phone,
  Plus,
  Settings2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import { useMyListings } from "@/features/businesses/api/use-my-listings.api";
import {
  buildBusinessManageHref,
  buildBusinessPublicHref,
  resolveKindTradeName,
  type BusinessKind,
  type BusinessManageTab,
} from "@/features/businesses/business-kind";
import type { BusinessProduct, SupplierCatalogProduct } from "@/features/businesses/types";
import {
  formatSupplierBasePrice,
  formatSupplierCapacity,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { formatCatalogSpecLine } from "@/features/supplier-products/utils/listing-display.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useSupplierProductVisibility } from "@/features/supplier-products/api/use-supplier-product-visibility.api";
import { FeaturedRequestSheet } from "@/features/trust/components/featured-request-sheet.view";
import { SupplierProfileCompletionPanel } from "@/features/trust/components/supplier-profile-completion-panel.view";
import { TRUST_LEVEL } from "@/features/trust/trust.types";
import { BusinessIncomingRequestsSection } from "@/features/marketplace/business-incoming-requests-section.view";
import { BusinessIncomingInquiriesSection } from "@/features/marketplace/business-incoming-inquiries-section.view";
import { BusinessIncomingOrdersSection } from "@/features/marketplace/business-incoming-orders-section.view";
import {
  useIncomingMarketplaceRequests,
  useLockProductCollateral,
  useMyMarketplaceOrders,
} from "@/features/marketplace/api/use-marketplace.api";
import { cn } from "@/lib/utils";

export type ProfileBusinessManagePageViewProps = {
  businessId: number;
};

type ManageTab = BusinessManageTab;

const MANAGE_TABS: Array<{ id: ManageTab; label: string }> = [
  { id: "requests", label: "درخواست‌ها" },
  { id: "inquiries", label: "استعلام‌ها" },
  { id: "contracts", label: "قراردادها" },
  { id: "catalog", label: "کاتالوگ" },
];

const listingToProduct = (row: SupplierCatalogProduct): BusinessProduct => ({
  id: row.id,
  title: row.title,
  price: row.basePrice ?? null,
  coverImage: row.coverImage,
  status: row.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
  kind: "SUPPLIER_CATALOG",
  priceOnRequest: row.basePrice == null,
  basePrice: row.basePrice,
  unit: row.unit,
  priceUnit: row.priceUnit,
  minOrderQty: row.minOrderQty,
  minOrderUnit: row.minOrderUnit,
  capacityAmount: row.capacityAmount,
  capacityUnit: row.capacityUnit,
  capacityPeriod: row.capacityPeriod,
  variety: row.variety,
  grade: row.grade,
  originRegion: row.originRegion,
  activityCategory: row.activityCategory,
  brand: row.brand,
  packSize: row.packSize,
  specLine: formatCatalogSpecLine(row),
});

export const ProfileBusinessManagePageView = ({
  businessId,
}: ProfileBusinessManagePageViewProps) => {
  const router = useRouter();
  const goBack = useNavigateBack("/profile/business");
  const [kindParam] = useQueryState(
    "kind",
    parseAsStringLiteral(["PRODUCT", "INPUTS"]),
  );
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(["requests", "inquiries", "contracts", "catalog"])
      .withDefault("requests")
      .withOptions({ clearOnDefault: false }),
  );
  const { data: hub, isLoading, isError } = useMyBusinessHub();
  const business = hub?.business?.id === businessId ? hub.business : null;
  const hasProduct = hub?.product?.status === "ACTIVE";
  const hasInputs = hub?.inputs?.status === "ACTIVE";
  const kind: BusinessKind | null =
    kindParam ?? (hasProduct && !hasInputs ? "PRODUCT" : hasInputs && !hasProduct ? "INPUTS" : null);
  const listingsQuery = useMyListings(kind ?? "PRODUCT", Boolean(business) && Boolean(kind));
  const incomingQuery = useIncomingMarketplaceRequests(
    Boolean(business) && Boolean(kind) && (kind === "PRODUCT" ? hasProduct : hasInputs),
    "PRODUCT",
    kind ?? "PRODUCT",
  );
  const incomingInquiriesQuery = useIncomingMarketplaceRequests(
    Boolean(business) && Boolean(kind) && (kind === "PRODUCT" ? hasProduct : hasInputs),
    "PRICE_INQUIRY",
    kind ?? "PRODUCT",
  );
  const supplierOrdersQuery = useMyMarketplaceOrders(
    "supplier",
    kind ?? "PRODUCT",
    Boolean(business) && Boolean(kind) && (kind === "PRODUCT" ? hasProduct : hasInputs),
  );
  const [featuredOpen, setFeaturedOpen] = useState(false);
  const lockCollateral = useLockProductCollateral();

  useEffect(() => {
    if (isLoading || !business || !kind) return;
    if (hasProduct && hasInputs && !kindParam) {
      router.replace("/profile/business");
      return;
    }
    if (!kindParam) {
      router.replace(buildBusinessManageHref(business.id, kind, tab));
      return;
    }
    // Keep tab in the URL (default: requests).
    if (typeof window !== "undefined" && !new URLSearchParams(window.location.search).has("tab")) {
      void setTab(tab);
    }
  }, [isLoading, business, kindParam, hasProduct, hasInputs, kind, tab, router, setTab]);

  if (isLoading || (!kindParam && hasProduct && hasInputs)) {
    return (
      <div
        className="mx-auto min-h-dvh max-w-md space-y-4 bg-[#f6f8f6] px-5 py-5"
        dir="rtl"
      >
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !business || !kind || (kind === "PRODUCT" && !hasProduct) || (kind === "INPUTS" && !hasInputs)) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center" dir="rtl">
        <p className="text-sm text-muted-foreground">کسب‌وکار یافت نشد</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/profile/business")}
        >
          بازگشت
        </Button>
      </div>
    );
  }

  const location = [business.cityName, business.provinceName]
    .filter(Boolean)
    .join("، ");
  const items = (listingsQuery.data ?? []).map(listingToProduct);
  const activeCatalogCount = items.filter((p) => (p.status ?? "ACTIVE") === "ACTIVE").length;
  const inactiveCatalogCount = items.filter((p) => p.status === "INACTIVE").length;
  const isActive = business.status === "ACTIVE" && (kind === "PRODUCT" ? hasProduct : hasInputs);
  const tradeName = resolveKindTradeName(
    business.name,
    kind === "PRODUCT" ? hub?.product : hub?.inputs,
  );
  const logo = resolveStorageUrl(business.logoUrl || business.logoPath);
  const incomingCount = (incomingQuery.data?.items ?? []).length;
  const inquiriesCount = (incomingInquiriesQuery.data?.items ?? []).length;
  const contractsCount = supplierOrdersQuery.items.length;
  const catalogTabLabel = kind === "INPUTS" ? "نهاده‌ها" : "محصولات";

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-[#f6f8f6] pb-28 text-foreground"
      dir="rtl"
    >
      <header className="sticky top-0 z-20 border-b border-black/[0.04] bg-[#f6f8f6]/95 backdrop-blur-md">
        <div className="px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="mb-4 flex items-center gap-1">
            <button
              type="button"
              onClick={goBack}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-black/[0.04] text-foreground transition hover:bg-black/[0.07]"
              aria-label="بازگشت"
            >
              <ChevronRight className="size-5" />
            </button>
            <p className="min-w-0 flex-1 truncate text-center text-[13px] font-bold">
              مدیریت {kind === "INPUTS" ? "نهاده" : "محصول"}
            </p>
            {isActive ? (
              <button
                type="button"
                onClick={() => router.push(`/profile/business/${business.id}/edit?kind=${kind}`)}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-black/[0.04] text-foreground transition hover:bg-black/[0.07]"
                aria-label="ویرایش"
              >
                <Settings2 className="size-4" />
              </button>
            ) : (
              <span className="size-9 shrink-0" aria-hidden />
            )}
          </div>

          <section className="rounded-2xl bg-white/80 p-3.5 shadow-[0_1px_0_rgba(15,40,20,0.04)] ring-1 ring-black/[0.04]">
            <div className="flex items-center gap-3">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-emerald-100 shadow-[0_8px_20px_rgba(15,40,20,0.1)] ring-[3px] ring-white">
                {logo ? (
                  <Image src={logo} alt="" fill unoptimized className="object-cover" />
                ) : (
                  <div className="flex size-full items-center justify-center text-base font-bold text-emerald-800">
                    {tradeName?.charAt(0) || "ک"}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <h1 className="truncate text-[1.05rem] font-bold tracking-tight">
                    {tradeName}
                  </h1>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    {kind === "INPUTS" ? "تأمین نهاده" : "تأمین محصول"}
                  </span>
                  {business.status && business.status !== "ACTIVE" ? (
                    <BusinessStatusBadge status={business.status} />
                  ) : null}
                </div>
                {business.description ? (
                  <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-muted-foreground">
                    {business.description}
                  </p>
                ) : location ? (
                  <p className="mt-1 truncate text-[12px] text-muted-foreground">{location}</p>
                ) : null}
                {business.contactPhone ? (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-emerald-800" dir="ltr">
                    <Phone className="size-3.5 shrink-0" />
                    {business.contactPhone}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <TopChip label="درخواست‌های باز" value={incomingCount} />
              <TopChip label="قراردادها" value={contractsCount} />
              <TopChip label={catalogTabLabel} value={items.length} />
            </div>
          </section>

          {isActive ? (
            <div className="mb-3 space-y-2 mt-2">
              <SupplierProfileCompletionPanel
                businessId={business.id}
                business={business}
                compact
              />

              {(business.trustLevel ?? TRUST_LEVEL.BASE) >= TRUST_LEVEL.VERIFIED ? (
                <button
                  type="button"
                  onClick={() => setFeaturedOpen(true)}
                  className="w-full rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-200/80 transition hover:bg-amber-100/80"
                >
                  درخواست نشان طلایی
                </button>
              ) : null}

              {kind === "PRODUCT" &&
              (business.trustLevel ?? TRUST_LEVEL.BASE) >= TRUST_LEVEL.VERIFIED ? (
                <button
                  type="button"
                  disabled={lockCollateral.isPending}
                  onClick={() => lockCollateral.mutate(undefined)}
                  className="w-full rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-900 ring-1 ring-emerald-200/80 transition hover:bg-emerald-100/80 disabled:opacity-60"
                >
                  {lockCollateral.isPending ? "در حال قفل وثیقه..." : "قفل وثیقه برای قرارداد امن"}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-1 px-2">
          {MANAGE_TABS.map((option) => {
            const active = tab === option.id;
            const label = option.id === "catalog" ? catalogTabLabel : option.label;
            const count =
              option.id === "requests"
                ? incomingCount
                : option.id === "inquiries"
                  ? inquiriesCount
                  : option.id === "contracts"
                    ? contractsCount
                    : items.length;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => void setTab(option.id)}
                className={cn(
                  "relative min-w-0 flex-1 px-1 py-2.5 text-[12px] font-semibold transition",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {label}
                <span className="ms-1 text-[11px] font-medium tabular-nums text-muted-foreground">
                  ({count.toLocaleString("fa-IR")})
                </span>
                {active ? (
                  <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-foreground" />
                ) : null}
              </button>
            );
          })}
        </div>
      </header>

      <div className="space-y-4 px-4 py-5">
        {tab === "requests" ? (
          isActive ? (
            <BusinessIncomingRequestsSection kind={kind} enabled={isActive} hideHeading />
          ) : (
            <div className="rounded-2xl bg-white/80 px-4 py-10 text-center ring-1 ring-black/[0.04]">
              <p className="text-[13px] text-muted-foreground">
                برای دریافت درخواست، کسب‌وکار باید فعال باشد.
              </p>
            </div>
          )
        ) : tab === "inquiries" ? (
          isActive ? (
            <BusinessIncomingInquiriesSection kind={kind} enabled={isActive} />
          ) : (
            <div className="rounded-2xl bg-white/80 px-4 py-10 text-center ring-1 ring-black/[0.04]">
              <p className="text-[13px] text-muted-foreground">
                برای دریافت استعلام، کسب‌وکار باید فعال باشد.
              </p>
            </div>
          )
        ) : tab === "contracts" ? (
          isActive ? (
            <BusinessIncomingOrdersSection kind={kind} enabled={isActive} />
          ) : (
            <div className="rounded-2xl bg-white/80 px-4 py-10 text-center ring-1 ring-black/[0.04]">
              <p className="text-[13px] text-muted-foreground">
                برای مشاهده قراردادها، کسب‌وکار باید فعال باشد.
              </p>
            </div>
          )
        ) : (
          <>
            <div className="grid grid-cols-3 overflow-hidden rounded-2xl bg-white/80 shadow-[0_1px_0_rgba(15,40,20,0.04)] ring-1 ring-black/[0.04]">
              <StatCell
                label={kind === "INPUTS" ? "نهاده‌ها" : "محصولات"}
                value={items.length}
              />
              <StatCell label="فعال" value={activeCatalogCount} bordered />
              <StatCell label="غیرفعال" value={inactiveCatalogCount} bordered />
            </div>

            {isActive ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/supplier-products/new?businessId=${business.id}&kind=${kind}`,
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-3 py-3 text-[13px] font-bold text-white transition hover:bg-emerald-800 active:scale-[0.98]"
                >
                  <Plus className="size-4" strokeWidth={2.5} />
                  {kind === "INPUTS" ? "ثبت نهاده" : "ثبت محصول"}
                </button>
                {business.slug ? (
                  <PublicLink
                    href={buildBusinessPublicHref(business.slug, kind)}
                    label={kind === "INPUTS" ? "صفحه عمومی نهاده" : "صفحه عمومی محصول"}
                  />
                ) : null}
              </div>
            ) : null}

            <CatalogSection
              title={kind === "INPUTS" ? "نهاده‌های من" : "محصولات من"}
              items={items}
              businessId={business.id}
              kind={kind}
              isActive={isActive}
              isLoading={listingsQuery.isLoading}
            />
          </>
        )}
      </div>

      <FeaturedRequestSheet
        open={featuredOpen}
        onOpenChange={setFeaturedOpen}
        businessId={business.id}
      />
    </div>
  );
};

const PublicLink = ({ href, label }: { href: string; label: string }) => (
  <Link
    href={href}
    className="flex items-center justify-between rounded-2xl bg-white/80 px-3.5 py-3 text-[13px] font-semibold ring-1 ring-black/[0.04] transition hover:bg-white"
  >
    <span className="inline-flex items-center gap-2 text-emerald-800">
      <ExternalLink className="size-4" />
      {label}
    </span>
    <ChevronLeft className="size-4 text-muted-foreground" />
  </Link>
);

const CatalogSection = ({
  title,
  items,
  businessId,
  kind,
  isActive,
  isLoading,
}: {
  title: string;
  items: BusinessProduct[];
  businessId: number;
  kind: BusinessKind;
  isActive: boolean;
  isLoading: boolean;
}) => {
  const unitLabel = kind === "INPUTS" ? "نهاده" : "محصول";
  const router = useRouter();
  return (
    <section>
      <div className="mb-2.5 flex items-center justify-between px-0.5">
        <h3 className="text-[12px] font-bold text-emerald-900/70">{title}</h3>
        {items.length > 0 ? (
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {items.length.toLocaleString("fa-IR")} {unitLabel}
          </span>
        ) : null}
      </div>
      {isLoading ? (
        <Skeleton className="h-24 w-full rounded-2xl" />
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white/80 px-4 py-10 text-center ring-1 ring-black/[0.04]">
          <p className="text-[13px] text-muted-foreground">
            {kind === "INPUTS" ? "نهاده‌ای ثبت نشده" : "محصولی ثبت نشده"}
          </p>
          {isActive ? (
            <button
              type="button"
              onClick={() =>
                router.push(`/supplier-products/new?businessId=${businessId}&kind=${kind}`)
              }
              className="mt-2 text-[12px] font-bold text-emerald-700"
            >
              {kind === "INPUTS" ? "ثبت اولین نهاده" : "ثبت اولین محصول"}
            </button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((product) => (
            <OwnedProductRow
              key={`${kind}-${product.id}`}
              product={product}
              businessId={businessId}
              kind={kind}
            />
          ))}
        </div>
      )}
    </section>
  );
};

const StatCell = ({
  label,
  value,
  bordered = false,
}: {
  label: string;
  value: number;
  bordered?: boolean;
}) => (
  <div
    className={cn(
      "flex min-w-0 flex-1 flex-col items-center gap-0.5 px-2 py-3.5 text-center",
      bordered && "border-r border-black/[0.04]",
    )}
  >
    <span className="text-[15px] font-bold tabular-nums tracking-tight">
      {value.toLocaleString("fa-IR")}
    </span>
    <span className="text-[10px] font-medium text-muted-foreground">{label}</span>
  </div>
);

const TopChip = ({ label, value }: { label: string; value: number }) => (
  <div className="rounded-xl bg-muted/60 px-2 py-2 text-center">
    <p className="text-[12px] font-bold tabular-nums text-foreground">{value.toLocaleString("fa-IR")}</p>
    <p className="mt-0.5 truncate text-[10px] font-medium text-muted-foreground">{label}</p>
  </div>
);

const CatalogStatusBadge = ({
  active,
  className,
}: {
  active: boolean;
  className?: string;
}) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
      active ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground",
      className,
    )}
  >
    <span
      className={cn(
        "size-1.5 rounded-full",
        active ? "animate-pulse bg-emerald-500" : "bg-muted-foreground/50",
      )}
    />
    {active ? "فعال" : "غیرفعال"}
  </span>
);

const OwnedProductRow = ({
  product,
  businessId,
  kind,
}: {
  product: BusinessProduct;
  businessId: number;
  kind: BusinessKind;
}) => {
  const cover = resolveStorageUrl(product.coverImage);
  const href = `/profile/business/${businessId}/products/${product.id}/edit?kind=${kind}`;
  const capacityLabel = formatSupplierCapacity(
    product.capacityAmount,
    product.capacityUnit,
    product.capacityPeriod,
  );
  const priceLabel =
    formatSupplierBasePrice(
      product.basePrice ?? product.price,
      product.priceUnit ?? product.unit,
    ) || "قیمت با درخواست";
  const isActive = product.status !== "INACTIVE";
  const visibilityMutation = useSupplierProductVisibility(product.id, {
    businessId,
    kind,
  });

  return (
    <div className="flex items-center gap-2.5 rounded-2xl bg-white/80 p-3 ring-1 ring-black/[0.04]">
      <Link href={href} className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
        {cover ? (
          <Image src={cover} alt="" fill unoptimized className="object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Package className="size-4" />
          </div>
        )}
      </Link>
      <Link href={href} className="min-w-0 flex-1 text-right">
        <p className="truncate text-[13px] font-semibold">{product.title || "بدون عنوان"}</p>
        {product.specLine ? (
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{product.specLine}</p>
        ) : null}
        <p className="mt-0.5 text-[11px] font-medium text-emerald-800">
          {priceLabel}
          {capacityLabel ? ` · ${capacityLabel}` : ""}
        </p>
      </Link>
      <button
        type="button"
        onClick={() => visibilityMutation.mutate(isActive ? "INACTIVE" : "ACTIVE")}
        disabled={visibilityMutation.isPending}
        className="shrink-0"
        aria-label={isActive ? "غیرفعال کردن" : "فعال کردن"}
      >
        {visibilityMutation.isPending ? (
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        ) : (
          <CatalogStatusBadge active={isActive} />
        )}
      </button>
      <Link
        href={href}
        className="flex size-8 shrink-0 items-center justify-center text-muted-foreground/50"
        aria-label="ویرایش"
      >
        <ChevronLeft className="size-4" />
      </Link>
    </div>
  );
};
