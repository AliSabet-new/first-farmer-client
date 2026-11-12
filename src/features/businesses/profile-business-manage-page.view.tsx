"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Image } from "@/components/app-image";
import { useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import {
  ChevronLeft,
  ExternalLink,
  Loader2,
  Package,
  Pencil,
  Phone,
  Plus,
  Settings2,
  Tag,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Z_INDEX } from "@/constants";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useMyBusinessHubById } from "@/features/businesses/api/use-my-business.api";
import { useMyListings } from "@/features/businesses/api/use-my-listings.api";
import {
  buildBusinessManageHref,
  buildBusinessPublicHref,
  businessKindCatalogPluralLabel,
  businessKindCatalogSingularLabel,
  businessKindChildFromHub,
  resolveKindDescription,
  resolveKindLogoSource,
  resolveKindTradeName,
  type BusinessKind,
  type BusinessManageTab,
} from "@/features/businesses/business-kind";
import type {
  BusinessChildProfile,
  BusinessProduct,
  BusinessShell,
  SupplierCatalogProduct,
} from "@/features/businesses/types";
import {
  formatSupplierBasePrice,
  formatSupplierCapacity,
  formatSupplierMinOrderValue,
  resolveSupplierListingAvailability,
  SUPPLIER_LISTING_AVAILABILITY_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import {
  formatActivityCategoryLabel,
  formatCatalogSpecLine,
} from "@/features/supplier-products/utils/listing-display.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useSupplierProductVisibility } from "@/features/supplier-products/api/use-supplier-product-visibility.api";
import { SupplierListingDeleteDialog } from "@/features/supplier-products/components/supplier-listing-delete-dialog.view";
import { SupplierProfileCompletionPanel } from "@/features/trust/components/supplier-profile-completion-panel.view";
import { TRUST_LEVEL } from "@/features/trust/trust.types";
import { BusinessIncomingRequestsSection } from "@/features/marketplace/business-incoming-requests-section.view";
import { BusinessIncomingInquiriesSection } from "@/features/marketplace/business-incoming-inquiries-section.view";
import { BusinessIncomingOrdersSection } from "@/features/marketplace/business-incoming-orders-section.view";
import {
  useIncomingMarketplaceRequests,
  useMyMarketplaceOrders,
} from "@/features/marketplace/api/use-marketplace.api";
import { filterIncomingSupplierRfpItems } from "@/features/marketplace/marketplace-request.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export type ProfileBusinessManagePageViewProps = {
  businessId: number;
};

type ManageTab = BusinessManageTab;
type ManageSection = "activity" | "catalog";

const ACTIVITY_TABS: Array<{
  id: Exclude<ManageTab, "catalog">;
  label: string;
}> = [
  { id: "requests", label: "درخواست‌ها" },
  { id: "inquiries", label: "استعلام‌ها" },
  { id: "contracts", label: "سفارش‌ها" },
];

const manageSectionFromTab = (tab: ManageTab): ManageSection =>
  tab === "catalog" ? "catalog" : "activity";

const listingToProduct = (row: SupplierCatalogProduct): BusinessProduct => ({
  id: row.id,
  title: row.title,
  price: row.basePrice ?? null,
  coverImage: row.coverImage,
  status: row.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
  kind: "SUPPLIER_CATALOG",
  priceOnRequest: row.basePrice == null,
  basePrice: row.basePrice,
  discount: row.discount ?? null,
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
  availabilityStatus: row.availabilityStatus ?? null,
  specLine: formatCatalogSpecLine(row),
});

export const ProfileBusinessManagePageView = ({
  businessId,
}: ProfileBusinessManagePageViewProps) => {
  const router = useRouter();
  const goBack = useNavigateBack("/profile");
  const { data: profile } = useProfile();
  const [kindParam] = useQueryState(
    "kind",
    parseAsStringLiteral(["PRODUCT", "INPUTS", "EQUIPMENT"]),
  );
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(["requests", "inquiries", "contracts", "catalog"])
      .withDefault("requests")
      .withOptions({
        clearOnDefault: false,
        history: "replace",
        shallow: true,
      }),
  );
  const { data: hub, isLoading, isError } = useMyBusinessHubById(businessId);
  const shell = hub?.business ?? null;
  const hasProduct = hub?.product?.status === "ACTIVE";
  const hasInputs = hub?.inputs?.status === "ACTIVE";
  const hasEquipment = hub?.equipment?.status === "ACTIVE";
  const activeKinds = [
    hasProduct ? "PRODUCT" : null,
    hasInputs ? "INPUTS" : null,
    hasEquipment ? "EQUIPMENT" : null,
  ].filter(Boolean) as BusinessKind[];
  const kind: BusinessKind | null =
    kindParam ??
    (activeKinds.length === 1 ? activeKinds[0]! : null);
  const kindReady =
    Boolean(shell) &&
    Boolean(kind) &&
    ((kind === "PRODUCT" && hasProduct) ||
      (kind === "INPUTS" && hasInputs) ||
      (kind === "EQUIPMENT" && hasEquipment));
  const isActiveKind =
    Boolean(shell) && shell?.status === "ACTIVE" && kindReady;
  // Tab bodies fetch their own data; prefetch counts + catalog listings for tab badges.
  const listingsQuery = useMyListings(kind ?? "PRODUCT", kindReady);
  const supplierVerified =
    (shell?.trustLevel ?? TRUST_LEVEL.BASE) >= TRUST_LEVEL.VERIFIED;
  const incomingRfpQuery = useIncomingMarketplaceRequests(
    kindReady && supplierVerified,
    "PRODUCT",
    kind ?? "PRODUCT",
  );
  const incomingInquiriesQuery = useIncomingMarketplaceRequests(
    kindReady,
    "PRICE_INQUIRY",
    kind ?? "PRODUCT",
  );
  const supplierOrdersQuery = useMyMarketplaceOrders(
    "supplier",
    kind ?? "PRODUCT",
    kindReady,
  );
  const catalogCount =
    listingsQuery.data?.total ?? listingsQuery.data?.items?.length ?? 0;
  const tabCounts = useMemo(
    () => ({
      requests: supplierVerified
        ? filterIncomingSupplierRfpItems(
            incomingRfpQuery.data?.items ?? [],
            profile?.id,
          ).length
        : 0,
      inquiries:
        incomingInquiriesQuery.data?.total ??
        incomingInquiriesQuery.data?.items?.length ??
        0,
      contracts: supplierOrdersQuery.total,
      catalog: catalogCount,
    }),
    [
      catalogCount,
      incomingInquiriesQuery.data?.items?.length,
      incomingInquiriesQuery.data?.total,
      incomingRfpQuery.data?.items,
      profile?.id,
      supplierOrdersQuery.total,
      supplierVerified,
    ],
  );

  useEffect(() => {
    if (isLoading || !shell || !kind) return;
    if (activeKinds.length > 1 && !kindParam) {
      router.replace("/profile");
      return;
    }
    if (!kindParam) {
      router.replace(buildBusinessManageHref(shell.id, kind, tab));
      return;
    }
    // Keep tab in the URL (default: requests).
    if (
      typeof window !== "undefined" &&
      !new URLSearchParams(window.location.search).has("tab")
    ) {
      void setTab(tab);
    }
  }, [
    isLoading,
    shell,
    kindParam,
    hasProduct,
    hasInputs,
    hasEquipment,
    activeKinds.length,
    kind,
    tab,
    router,
    setTab,
  ]);

  if (isLoading || (!kindParam && activeKinds.length > 1)) {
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

  if (
    isError ||
    !shell ||
    !kind ||
    (kind === "PRODUCT" && !hasProduct) ||
    (kind === "INPUTS" && !hasInputs) ||
    (kind === "EQUIPMENT" && !hasEquipment)
  ) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center" dir="rtl">
        <p className="text-sm text-muted-foreground">کسب‌وکار یافت نشد</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/profile")}
        >
          بازگشت
        </Button>
      </div>
    );
  }

  const location = [shell.cityName, shell.provinceName]
    .filter(Boolean)
    .join("، ");
  const items = (listingsQuery.data?.items ?? []).map(listingToProduct);
  const activeCatalogCount = items.filter(
    (p) => (p.status ?? "ACTIVE") === "ACTIVE",
  ).length;
  const inactiveCatalogCount = items.filter(
    (p) => p.status === "INACTIVE",
  ).length;
  const isActive = Boolean(isActiveKind);
  const kindChild = businessKindChildFromHub(hub, kind) as
    | BusinessChildProfile
    | null
    | undefined;
  const tradeName = resolveKindTradeName(kindChild);
  const kindDescription = resolveKindDescription(kindChild);
  const logo = resolveStorageUrl(resolveKindLogoSource(kindChild));
  const catalogTabLabel = businessKindCatalogPluralLabel(kind);
  const manageSection = manageSectionFromTab(tab);
  const activityCount =
    tabCounts.requests + tabCounts.inquiries + tabCounts.contracts;

  const selectSection = (section: ManageSection) => {
    if (section === "catalog") {
      void setTab("catalog");
      return;
    }
    if (tab === "catalog") {
      void setTab("requests");
    }
  };

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-[#fafbfa] pb-28 text-slate-800"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title="مدیریت کسب‌وکار"
        onBack={goBack}
        centerTitle
        borderClassName="border-transparent"
        className="bg-[#fafbfa]/95"
        right={
          isActive ? (
            <button
              type="button"
              onClick={() =>
                router.push(`/profile/business/${shell.id}/edit?kind=${kind}`)
              }
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
              aria-label="ویرایش"
            >
              <Settings2 className="size-4" />
            </button>
          ) : (
            <span className="size-8 shrink-0" aria-hidden />
          )
        }
      />

      <div className={cn(MOBILE_FIXED_HEADER_PT, "flex flex-col gap-4 px-4 pb-5")}>
        <section className="relative rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-1 flex-col items-start pt-1">
              <div className="mb-1 flex min-w-0 flex-wrap items-center gap-1.5">
                <h1 className="text-xl font-extrabold text-slate-900">
                  {tradeName}
                </h1>
                {shell.status && shell.status !== "ACTIVE" ? (
                  <BusinessStatusBadge status={shell.status} />
                ) : null}
              </div>
              {kindDescription ? (
                <p className="mb-3 text-xs font-medium leading-relaxed text-slate-500">
                  {kindDescription}
                </p>
              ) : location ? (
                <p className="mb-3 text-xs font-medium text-slate-500">
                  {location}
                </p>
              ) : null}
              {shell.contactPhone ? (
                <a
                  href={`tel:${shell.contactPhone}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-slate-600 transition hover:text-emerald-600"
                >
                  <Phone className="size-4 text-emerald-600" />
                  <span dir="ltr">{shell.contactPhone}</span>
                </a>
              ) : null}
            </div>
            <div className="relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-slate-100 bg-slate-900 shadow-inner">
              {logo ? (
                <Image
                  src={logo}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-xl font-bold text-emerald-300">
                  {tradeName?.charAt(0) || "ک"}
                </div>
              )}
            </div>
          </div>
        </section>

        {isActive ? (
          <SupplierProfileCompletionPanel
            businessId={shell.id}
            shell={shell}
            child={kindChild}
            kind={kind}
            compact
          />
        ) : (
          <div className="space-y-2 rounded-2xl bg-amber-50 px-3.5 py-3 text-[12px] leading-6 text-amber-950 ring-1 ring-amber-200/80">
            <p>
              {shell.status === "SUSPENDED"
                ? "پروفایل شما توسط مدیریت غیرفعال شده است. از لیست و نقشه عمومی حذف شده‌اید و تا فعال‌سازی مجدد، درخواست‌ها، استعلام‌ها و افزودن محصول قفل است."
                : "برای دریافت درخواست و مدیریت فهرست، کسب‌وکار باید فعال باشد."}
            </p>
            {shell.statusReason?.trim() ? (
              <p className="rounded-xl bg-white/80 px-3 py-2 font-medium">
                دلیل: {shell.statusReason.trim()}
              </p>
            ) : null}
            {shell.status === "SUSPENDED" ? (
              <Link
                href="/support/tickets/new"
                className="inline-flex font-bold text-emerald-800 underline underline-offset-2"
              >
                ثبت تیکت پشتیبانی
              </Link>
            ) : null}
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center gap-1.5 rounded-2xl bg-slate-200/60 p-1.5">
            <ManageSectionButton
              active={manageSection === "activity"}
              label="فعالیت‌ها"
              count={activityCount}
              onClick={() => selectSection("activity")}
            />
            <ManageSectionButton
              active={manageSection === "catalog"}
              label={catalogTabLabel}
              count={tabCounts.catalog}
              onClick={() => selectSection("catalog")}
            />
          </div>

          {manageSection === "activity" ? (
            <nav className="mt-1 flex items-center border-b border-slate-200">
              {ACTIVITY_TABS.map((option) => {
                const active = tab === option.id;
                const count = tabCounts[option.id];
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => void setTab(option.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-4 pb-2.5 text-sm transition-colors",
                      active
                        ? "border-b-2 border-emerald-600 font-bold text-slate-900"
                        : "font-medium text-slate-500 hover:text-slate-800",
                    )}
                  >
                    <span>{option.label}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums",
                        active
                          ? "bg-emerald-100/70 text-emerald-700"
                          : count > 0
                            ? "text-slate-500"
                            : "text-slate-400",
                      )}
                    >
                      ({count.toLocaleString("fa-IR")})
                    </span>
                  </button>
                );
              })}
            </nav>
          ) : null}
        </div>
        {manageSection === "activity" && tab === "requests" ? (
          isActive ? (
            <BusinessIncomingRequestsSection
              kind={kind}
              businessId={shell.id}
              enabled={isActive}
              hideHeading
            />
          ) : (
            <div className="rounded-2xl bg-white/80 px-4 py-10 text-center ring-1 ring-black/[0.04]">
              <p className="text-[13px] text-muted-foreground">
                برای دریافت درخواست، کسب‌وکار باید فعال باشد.
              </p>
            </div>
          )
        ) : manageSection === "activity" && tab === "inquiries" ? (
          isActive ? (
            <BusinessIncomingInquiriesSection kind={kind} enabled={isActive} />
          ) : (
            <div className="rounded-2xl bg-white/80 px-4 py-10 text-center ring-1 ring-black/[0.04]">
              <p className="text-[13px] text-muted-foreground">
                برای دریافت استعلام، کسب‌وکار باید فعال باشد.
              </p>
            </div>
          )
        ) : manageSection === "activity" && tab === "contracts" ? (
          isActive ? (
            <BusinessIncomingOrdersSection kind={kind} enabled={isActive} />
          ) : (
            <div className="rounded-2xl bg-white/80 px-4 py-10 text-center ring-1 ring-black/[0.04]">
              <p className="text-[13px] text-muted-foreground">
                برای مشاهده سفارش‌ها، کسب‌وکار باید فعال باشد.
              </p>
            </div>
          )
        ) : (
          <>
            <div className="grid grid-cols-3 overflow-hidden rounded-2xl bg-white/80 shadow-[0_1px_0_rgba(15,40,20,0.04)] ring-1 ring-black/[0.04]">
              <StatCell
                label={catalogTabLabel}
                value={items.length}
              />
              <StatCell label="فعال" value={activeCatalogCount} bordered />
              <StatCell label="غیرفعال" value={inactiveCatalogCount} bordered />
            </div>

            {isActive && shell.slug ? (
              <PublicLink
                href={buildBusinessPublicHref(shell.slug, kind)}
                label={`صفحه عمومی ${businessKindCatalogSingularLabel(kind)}`}
              />
            ) : null}

            <CatalogSection
              title={`${catalogTabLabel} من`}
              items={items}
              businessId={shell.id}
              kind={kind}
              isLoading={listingsQuery.isLoading}
            />
          </>
        )}

      </div>

      {isActive ? (
        <div
          className="fixed inset-x-0 bottom-0 flex justify-center border-t border-slate-200/80 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur-md"
          style={{ zIndex: Z_INDEX.mobileTabBar }}
        >
          <button
            type="button"
            onClick={() =>
              router.push(
                `/supplier-products/new?businessId=${shell.id}&kind=${kind}`,
              )
            }
            className="flex h-12 w-full max-w-md items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-3 text-[13px] font-bold text-white transition hover:bg-emerald-800 active:scale-[0.98]"
          >
            <Plus className="size-4" strokeWidth={2.5} />
            ثبت {businessKindCatalogSingularLabel(kind)}
          </button>
        </div>
      ) : null}
    </div>
  );
};

const TabCountLabel = ({
  label,
  count,
  active,
}: {
  label: string;
  count: number;
  active: boolean;
}) => (
  <span className="flex items-center justify-center gap-1.5 text-sm">
    <span className={cn("truncate", active ? "font-bold" : "font-medium")}>
      {label}
    </span>
    <span
      className={cn(
        "shrink-0 tabular-nums text-xs font-semibold leading-none",
        count > 0
          ? active
            ? "text-slate-800"
            : "text-slate-500"
          : "text-slate-400",
      )}
    >
      ({count.toLocaleString("fa-IR")})
    </span>
  </span>
);

const ManageSectionButton = ({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "flex-1 rounded-xl px-3 py-2.5 text-center transition-all",
      active
        ? "bg-white font-bold text-slate-800 shadow-sm"
        : "font-medium text-slate-500 hover:text-slate-700",
    )}
  >
    <TabCountLabel label={label} count={count} active={active} />
  </button>
);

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
  isLoading,
}: {
  title: string;
  items: BusinessProduct[];
  businessId: number;
  kind: BusinessKind;
  isLoading: boolean;
}) => {
  const unitLabel = businessKindCatalogSingularLabel(kind);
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
        <Skeleton className="h-44 w-full rounded-2xl" />
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white/80 px-4 py-10 text-center ring-1 ring-black/[0.04]">
          <p className="text-[13px] text-muted-foreground">
            {businessKindCatalogSingularLabel(kind)} ثبت نشده
          </p>
        </div>
      ) : (
        <div className="space-y-3">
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
    <span className="text-[10px] font-medium text-muted-foreground">
      {label}
    </span>
  </div>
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
  const [deleteOpen, setDeleteOpen] = useState(false);
  const cover = resolveStorageUrl(product.coverImage);
  const href = `/supplier-products/${product.id}/edit?businessId=${businessId}&kind=${kind}`;
  const capacityLabel = formatSupplierCapacity(
    product.capacityAmount,
    product.capacityUnit,
    product.capacityPeriod,
  );
  const minOrderLabel = formatSupplierMinOrderValue(
    product.minOrderQty,
    product.minOrderUnit ?? product.unit,
  );
  const discountPercent =
    product.discount != null && Number(product.discount) > 0
      ? Math.min(100, Math.round(Number(product.discount)))
      : null;
  const priceLabel =
    formatSupplierBasePrice(
      product.basePrice ?? product.price,
      product.priceUnit ?? product.unit,
      product.discount,
    ) || "";
  const hasBasePrice = Boolean(
    formatSupplierBasePrice(
      product.basePrice ?? product.price,
      product.priceUnit ?? product.unit,
    ),
  );
  const availability = resolveSupplierListingAvailability(
    product.availabilityStatus,
    { hasBasePrice },
  );
  const needsInquiry = availability === "INQUIRY";
  const isLimited = availability === "LIMITED";
  const isActive = product.status !== "INACTIVE";
  const approvalStatus = product.approvalStatus ?? "APPROVED";
  const isPendingApproval = approvalStatus === "PENDING";
  const isRejected = approvalStatus === "REJECTED";
  const canPublish = approvalStatus === "APPROVED";
  const brand = product.brand?.trim() || null;
  const categoryLabel =
    formatActivityCategoryLabel(product.activityCategory) ??
    businessKindCatalogSingularLabel(kind);
  const visibilityMutation = useSupplierProductVisibility(product.id, {
    businessId,
    kind,
  });

  return (
    <article className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
        {isPendingApproval || isRejected ? (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-bold",
              isRejected
                ? "bg-destructive/10 text-destructive"
                : "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80",
            )}
          >
            {isRejected ? "رد شده" : "در انتظار تأیید"}
          </span>
        ) : (
          <div className="inline-flex items-center gap-1">
            <span
              className={cn(
                "inline-block size-1.5 rounded-full",
                !isActive
                  ? "bg-slate-400"
                  : needsInquiry
                    ? "bg-amber-500"
                    : isLimited
                      ? "bg-orange-500"
                      : "bg-emerald-500",
              )}
              aria-hidden
            />
            <span
              className={cn(
                "text-[10px] font-semibold tracking-wide",
                !isActive
                  ? "text-slate-500"
                  : needsInquiry
                    ? "text-amber-700"
                    : isLimited
                      ? "text-orange-700"
                      : "text-emerald-700",
              )}
            >
              {!isActive
                ? "غیرفعال"
                : SUPPLIER_LISTING_AVAILABILITY_LABELS[availability]}
            </span>
          </div>
        )}
        {brand ? (
          <>
            <span className="text-slate-300" aria-hidden>
              •
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700">
              {brand}
            </span>
          </>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            <Tag className="size-3 text-slate-400" aria-hidden />
            <span className="max-w-40 truncate">{categoryLabel}</span>
          </span>
        )}
      </div>

      <div className="mb-2.5 flex items-center gap-2.5">
        <Link
          href={href}
          className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 shadow-sm"
        >
          {cover ? (
            <Image
              src={cover}
              alt=""
              fill
              unoptimized
              className="object-cover"
              sizes="48px"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-slate-400">
              <Package className="size-4" />
            </div>
          )}
        </Link>
        <Link href={href} className="min-w-0 flex-1 text-right">
          <h3 className="line-clamp-1 text-[13px] font-extrabold leading-snug text-slate-900">
            {product.title || "بدون عنوان"}
          </h3>
          {product.specLine ? (
            <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-slate-500">
              {product.specLine}
            </p>
          ) : null}
        </Link>
      </div>

      <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 px-2.5 py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="shrink-0 text-[11px] font-semibold text-emerald-700">
            {needsInquiry ? "نرخ:" : "قیمت از:"}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[13px] font-extrabold text-emerald-700">
            {needsInquiry
              ? "تماس با کارشناس"
              : priceLabel.replace(/^قیمت از:\s*/, "")}
            {!needsInquiry && discountPercent != null ? (
              <span className="shrink-0 rounded bg-rose-50 px-1 py-px text-[10px] font-bold text-rose-600">
                {discountPercent.toLocaleString("fa-IR")}٪
              </span>
            ) : null}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!canPublish && !isActive) {
              toast.error(
                isRejected
                  ? "این آگهی رد شده است — پس از ویرایش دوباره بررسی می‌شود"
                  : "پس از تأیید ادمین قابل انتشار است",
              );
              return;
            }
            visibilityMutation.mutate(isActive ? "INACTIVE" : "ACTIVE");
          }}
          disabled={visibilityMutation.isPending || (!canPublish && !isActive)}
          className="shrink-0"
          aria-label={isActive ? "غیرفعال کردن" : "فعال کردن"}
          title={
            !canPublish
              ? isRejected
                ? "این آگهی رد شده است"
                : "پس از تأیید ادمین قابل انتشار است"
              : undefined
          }
        >
          {visibilityMutation.isPending ? (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          ) : (
            <span
              className={cn(
                "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold leading-none",
                isActive
                  ? "border-emerald-500/30 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-slate-50 text-slate-600",
                !canPublish && !isActive && "opacity-60",
              )}
            >
              <span
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  isActive ? "animate-pulse bg-emerald-500" : "bg-slate-400",
                )}
                aria-hidden
              />
              {isPendingApproval
                ? "در انتظار تأیید"
                : isRejected
                  ? "رد شده"
                  : isActive
                    ? "فعال"
                    : "غیرفعال"}
            </span>
          )}
        </button>
      </div>

      {(capacityLabel || minOrderLabel) && (
        <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-slate-100 bg-slate-50/60 px-2.5 py-2 text-[11px]">
          {capacityLabel ? (
            <div className="flex items-center gap-1 text-slate-600">
              <span className="font-medium text-slate-500">ظرفیت:</span>
              <span className="font-bold text-slate-800">{capacityLabel}</span>
            </div>
          ) : null}
          {minOrderLabel ? (
            <div className="flex items-center gap-1 text-slate-600">
              <span className="font-medium text-slate-500">حداقل:</span>
              <span className="font-bold text-slate-800">{minOrderLabel}</span>
            </div>
          ) : null}
        </div>
      )}

      <div className="grid grid-cols-5 gap-2">
        <Button
          asChild
          className="col-span-3 h-auto rounded-xl bg-emerald-600 py-2.5 text-[13px] font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700"
        >
          <Link href={href}>
            <Pencil className="size-3.5" strokeWidth={2.5} />
            ویرایش
          </Link>
        </Button>
        <Button
          type="button"
          variant="outline"
          className="col-span-2 h-auto rounded-xl border-rose-200 bg-white py-2.5 text-[13px] font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 className="size-3.5" />
          حذف
        </Button>
      </div>

      <SupplierListingDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        listingId={product.id}
        listingTitle={product.title}
        businessId={businessId}
        kind={kind}
      />
    </article>
  );
};
