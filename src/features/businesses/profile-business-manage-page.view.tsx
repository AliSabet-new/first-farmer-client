"use client";

import Link from "next/link";
import { Image } from "@/components/app-image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Package,
  Phone,
  Plus,
  Settings2,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useMyBusinessById } from "@/features/businesses/api/use-my-business.api";
import type {
  BusinessProduct,
  BusinessProfile,
} from "@/features/businesses/types";
import {
  useDeleteEquipmentOffering,
  useUpdateEquipmentOffering,
} from "@/features/equipment/api/use-equipment.api";
import {
  AvailabilityBadge,
  EquipmentKindIcon,
} from "@/features/equipment/components/equipment-badges";
import {
  formatPrice,
  formatSupplierBasePrice,
  formatSupplierCapacity,
  resolveBusinessServiceCategory,
  SUPPLIER_APPLICATION_CATEGORY_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { BusinessCoworkersManager } from "@/features/businesses/components/business-coworkers-manager.view";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useSupplierProductVisibility } from "@/features/supplier-products/api/use-supplier-product-visibility.api";
import { FeaturedRequestSheet } from "@/features/trust/components/featured-request-sheet.view";
import { TrustUpgradeSheet } from "@/features/trust/components/trust-upgrade-sheet.view";
import { SupplierTrustBadge } from "@/features/trust/components/supplier-trust-badge.view";
import { SupplierTrustHub } from "@/features/trust/components/supplier-trust-hub.view";
import { cn } from "@/lib/utils";

export type ProfileBusinessManagePageViewProps = {
  businessId: number;
};

export const ProfileBusinessManagePageView = ({
  businessId,
}: ProfileBusinessManagePageViewProps) => {
  const router = useRouter();
  const goBack = useNavigateBack("/profile/business");
  const { data: business, isLoading, isError } = useMyBusinessById(businessId);
  const [featuredOpen, setFeaturedOpen] = useState(false);
  const [identityOpen, setIdentityOpen] = useState(false);

  if (isLoading) {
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

  if (isError || !business) {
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
  const products = business.products ?? [];
  const activeCatalogCount = products.filter(
    (p) => (p.status ?? "ACTIVE") === "ACTIVE",
  ).length;
  const inactiveCatalogCount = products.filter(
    (p) => p.status === "INACTIVE",
  ).length;
  const isActive = business.status === "ACTIVE";
  const category = resolveBusinessServiceCategory(business);
  const kindLabel = SUPPLIER_APPLICATION_CATEGORY_LABELS[category];
  const isEquipmentKind = category === "DRONE" || category === "COMBINE";
  const isSupplier = category === "SUPPLIER";
  const logo = resolveStorageUrl(business.logoUrl || business.logoPath);
  const productTotal = business.productCount ?? products.length;
  const equipmentTotal =
    business.equipmentCount ?? business.equipmentOfferings?.length ?? 0;
  const trustLevel = business.trustLevel ?? (isActive ? 1 : 0);
  const availableEquipment = (business.equipmentOfferings ?? []).filter(
    (item) => item.isAvailable !== false,
  ).length;
  const busyEquipment = (business.equipmentOfferings ?? []).filter(
    (item) => item.isAvailable === false,
  ).length;

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-[#f6f8f6] pb-28 text-foreground"
      dir="rtl"
    >
      <header className="border-b border-black/[0.04] bg-[#f6f8f6]/95 px-4 pb-5 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-md">
        <div className="mb-5 flex items-center gap-1">
          <button
            type="button"
            onClick={goBack}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-black/[0.04] text-foreground transition hover:bg-black/[0.07]"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <p className="min-w-0 flex-1 truncate text-center text-[13px] font-bold">
            مدیریت کسب‌وکار
          </p>
          {isActive ? (
            <button
              type="button"
              onClick={() =>
                router.push(`/profile/business/${business.id}/edit`)
              }
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-black/[0.04] text-foreground transition hover:bg-black/[0.07]"
              aria-label="ویرایش"
            >
              <Settings2 className="size-4" />
            </button>
          ) : (
            <span className="size-9 shrink-0" aria-hidden />
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-emerald-100 shadow-[0_8px_20px_rgba(15,40,20,0.1)] ring-[3px] ring-[#f6f8f6]">
            {logo ? (
              <Image
                src={logo}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-base font-bold text-emerald-800">
                {business.name?.charAt(0) || "ک"}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <h1 className="truncate text-[1.05rem] font-bold tracking-tight">
                {business.name}
              </h1>
              {business.status && business.status !== "ACTIVE" ? (
                <BusinessStatusBadge status={business.status} />
              ) : null}
              {isSupplier ? (
                <SupplierTrustBadge trustLevel={trustLevel} size="md" />
              ) : null}
            </div>
            <p className="mt-1 truncate text-[12px] text-muted-foreground">
              {[kindLabel, location || null].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>

        {isSupplier && isActive ? (
          <div className="mt-4 rounded-2xl bg-white/80 p-3.5 ring-1 ring-black/[0.04]">
            <SupplierTrustHub
              businessId={business.id}
              trustLevel={trustLevel}
              onOpenSpecialty={() =>
                router.push(`/profile/business/${business.id}/complete`)
              }
              onOpenIdentity={() => setIdentityOpen(true)}
              onOpenFeatured={() => setFeaturedOpen(true)}
            />
          </div>
        ) : null}
      </header>

      <div className="space-y-4 px-4 py-5">
        <div className="grid grid-cols-3 overflow-hidden rounded-2xl bg-white/80 shadow-[0_1px_0_rgba(15,40,20,0.04)] ring-1 ring-black/[0.04]">
          {isSupplier ? (
            <>
              <StatCell label="محصولات" value={productTotal} />
              <StatCell label="فعال" value={activeCatalogCount} bordered />
              <StatCell label="غیرفعال" value={inactiveCatalogCount} bordered />
            </>
          ) : (
            <>
              <StatCell label="ماشین‌ها" value={equipmentTotal} />
              <StatCell label="آماده" value={availableEquipment} bordered />
              <StatCell label="مشغول" value={busyEquipment} bordered />
            </>
          )}
        </div>

        {isActive ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              {isSupplier ? (
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/supplier-products/new?businessId=${business.id}`,
                    )
                  }
                  className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-3 py-3 text-[13px] font-bold text-white transition hover:bg-emerald-800 active:scale-[0.98]"
                >
                  <Plus className="size-4" strokeWidth={2.5} />
                  محصول ویترین
                </button>
              ) : null}
              {isEquipmentKind ? (
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/equipment/new?businessId=${business.id}&kind=${category}`,
                    )
                  }
                  className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-3 py-3 text-[13px] font-bold text-white transition hover:bg-emerald-800 active:scale-[0.98]"
                >
                  <Plus className="size-4" strokeWidth={2.5} />
                  {category === "DRONE" ? "پهپاد جدید" : "کمباین جدید"}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() =>
                  router.push(`/profile/business/${business.id}/edit`)
                }
                className="flex items-center justify-center gap-2 rounded-2xl bg-white/80 px-3 py-3 text-[13px] font-bold ring-1 ring-black/[0.06] transition hover:bg-white active:scale-[0.98]"
              >
                <Settings2 className="size-4" />
                ویرایش
              </button>
            </div>
            <Link
              href={`/businesses/${business.slug}`}
              className="flex items-center justify-between rounded-2xl bg-white/80 px-3.5 py-3 text-[13px] font-semibold ring-1 ring-black/[0.04] transition hover:bg-white"
            >
              <span className="inline-flex items-center gap-2 text-emerald-800">
                <ExternalLink className="size-4" />
                مشاهده صفحه عمومی
              </span>
              <ChevronLeft className="size-4 text-muted-foreground" />
            </Link>
          </div>
        ) : null}

        {(business.description ||
          business.coverageNotes ||
          business.contactPhone) && (
          <section className="rounded-2xl bg-white/80 p-4 ring-1 ring-black/[0.04]">
            <h3 className="text-[12px] font-bold text-emerald-900/70">
              درباره
            </h3>
            <div className="mt-2.5 space-y-2 text-[12px] leading-6 text-foreground/75">
              {business.description ? <p>{business.description}</p> : null}
              {business.coverageNotes ? (
                <p>
                  <span className="font-semibold text-foreground/90">
                    پوشش:{" "}
                  </span>
                  {business.coverageNotes}
                </p>
              ) : null}
              {business.contactPhone ? (
                <p className="flex items-center gap-1.5 font-medium" dir="ltr">
                  <Phone className="size-3.5 text-emerald-700" />
                  {business.contactPhone}
                </p>
              ) : null}
            </div>
          </section>
        )}

        {isSupplier && isActive ? (
          <div className="rounded-2xl bg-white/80 p-4 ring-1 ring-black/[0.04]">
            <BusinessCoworkersManager businessId={business.id} />
          </div>
        ) : null}

        {isEquipmentKind ? (
          <section>
            <div className="mb-2.5 flex items-center justify-between px-0.5">
              <h3 className="text-[12px] font-bold text-emerald-900/70">
                {category === "DRONE" ? "پهپادها" : "کمباین‌ها"}
              </h3>
              {equipmentTotal > 0 ? (
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {equipmentTotal.toLocaleString("fa-IR")} مورد
                </span>
              ) : null}
            </div>
            {(business.equipmentOfferings?.length ?? 0) === 0 ? (
              <div className="rounded-2xl bg-white/80 px-4 py-10 text-center ring-1 ring-black/[0.04]">
                <p className="text-[13px] text-muted-foreground">
                  ماشینی ثبت نشده
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {(business.equipmentOfferings ?? []).map((item) => (
                  <OwnedEquipmentRow key={item.id} item={item} />
                ))}
              </div>
            )}
          </section>
        ) : null}

        {isSupplier ? (
          <section>
            <div className="mb-2.5 flex items-center justify-between px-0.5">
              <h3 className="text-[12px] font-bold text-emerald-900/70">
                محصولات ویترین
              </h3>
              {products.length > 0 ? (
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {products.length.toLocaleString("fa-IR")} مورد
                </span>
              ) : null}
            </div>
            {products.length === 0 ? (
              <div className="rounded-2xl bg-white/80 px-4 py-10 text-center ring-1 ring-black/[0.04]">
                <p className="text-[13px] text-muted-foreground">
                  محصولی ثبت نشده
                </p>
                {isActive ? (
                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        `/supplier-products/new?businessId=${business.id}`,
                      )
                    }
                    className="mt-2 text-[12px] font-bold text-emerald-700"
                  >
                    ثبت اولین محصول ویترین
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="space-y-2">
                {products.map((product) => (
                  <OwnedProductRow
                    key={product.id}
                    product={product}
                    businessId={business.id}
                  />
                ))}
              </div>
            )}
          </section>
        ) : null}
      </div>

      {isSupplier ? (
        <>
          <FeaturedRequestSheet
            open={featuredOpen}
            onOpenChange={setFeaturedOpen}
            businessId={business.id}
          />
          <TrustUpgradeSheet
            open={identityOpen}
            onOpenChange={setIdentityOpen}
            businessId={business.id}
            trustLevel={trustLevel}
          />
        </>
      ) : null}
    </div>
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

type OwnedEquipmentItem = NonNullable<
  BusinessProfile["equipmentOfferings"]
>[number];

const OwnedEquipmentRow = ({ item }: { item: OwnedEquipmentItem }) => {
  const cover = resolveStorageUrl(item.coverImage);
  const updateMutation = useUpdateEquipmentOffering();
  const deleteMutation = useDeleteEquipmentOffering();
  const available = item.isAvailable !== false;

  const toggleAvailability = () => {
    const fd = new FormData();
    fd.append("isAvailable", String(!available));
    updateMutation.mutate({ id: item.id, formData: fd });
  };

  const remove = () => {
    if (!window.confirm(`«${item.title}» حذف شود؟`)) return;
    deleteMutation.mutate(item.id);
  };

  return (
    <div className="flex items-center gap-2.5 rounded-2xl bg-white/80 p-3 ring-1 ring-black/[0.04]">
      <Link
        href={`/equipment/${item.id}`}
        className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted"
      >
        {cover ? (
          <Image src={cover} alt="" fill unoptimized className="object-cover" />
        ) : (
          <span className="flex size-full items-center justify-center text-muted-foreground">
            <EquipmentKindIcon
              kind={item.equipmentKind}
              className="size-4 opacity-45"
            />
          </span>
        )}
      </Link>
      <Link
        href={`/equipment/${item.id}`}
        className="min-w-0 flex-1 text-right"
      >
        <p className="truncate text-[13px] font-semibold">{item.title}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {item.equipmentKind === "DRONE" ? "پهپاد" : "کمباین"}
          {item.cityName ? ` · ${item.cityName}` : ""}
        </p>
      </Link>
      <button
        type="button"
        onClick={toggleAvailability}
        disabled={updateMutation.isPending}
        className="shrink-0"
      >
        {updateMutation.isPending ? (
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        ) : (
          <AvailabilityBadge available={available} />
        )}
      </button>
      <button
        type="button"
        onClick={remove}
        disabled={deleteMutation.isPending}
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-rose-50 hover:text-rose-600"
        aria-label="حذف"
      >
        {deleteMutation.isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Trash2 className="size-4" />
        )}
      </button>
    </div>
  );
};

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
}: {
  product: BusinessProduct;
  businessId: number;
}) => {
  const cover = resolveStorageUrl(product.coverImage);
  const isCatalog =
    product.kind === "SUPPLIER_CATALOG" || Boolean(product.priceOnRequest);
  const href = isCatalog
    ? `/profile/business/${businessId}/products/${product.id}/edit`
    : `/profile/products/${product.id}`;
  const capacityLabel = formatSupplierCapacity(
    product.capacityAmount,
    product.capacityUnit,
    product.capacityPeriod,
  );
  const priceLabel = isCatalog
    ? formatSupplierBasePrice(product.basePrice ?? product.price, product.unit) ||
      "قیمت با درخواست"
    : null;
  const isActive = product.status !== "INACTIVE";
  const visibilityMutation = useSupplierProductVisibility(product.id, businessId);

  const toggleVisibility = () => {
    visibilityMutation.mutate(isActive ? "INACTIVE" : "ACTIVE");
  };

  if (!isCatalog) {
    const approval =
      product.approvalStatus === "APPROVED"
        ? { label: "تأیید شده", className: "bg-emerald-50 text-emerald-700" }
        : product.approvalStatus === "REJECTED"
          ? { label: "رد شده", className: "bg-rose-50 text-rose-700" }
          : { label: "در انتظار", className: "bg-amber-50 text-amber-800" };

    return (
      <Link
        href={href}
        className="flex items-center gap-3 rounded-2xl bg-white/80 p-3 ring-1 ring-black/[0.04] transition active:scale-[0.99]"
      >
        <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
          {cover ? (
            <Image src={cover} alt="" fill unoptimized className="object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <Package className="size-4" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 text-right">
          <p className="truncate text-[13px] font-semibold">
            {product.title || "بدون عنوان"}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-emerald-800">
            {formatPrice(product.price, {
              isNegotiable:
                Boolean(product.isNegotiable) || Number(product.price) <= 0,
            })}
          </p>
        </div>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-bold",
            approval.className,
          )}
        >
          {approval.label}
        </span>
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground/40" />
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2.5 rounded-2xl bg-white/80 p-3 ring-1 ring-black/[0.04]">
      <Link
        href={href}
        className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted"
      >
        {cover ? (
          <Image src={cover} alt="" fill unoptimized className="object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Package className="size-4" />
          </div>
        )}
      </Link>
      <Link href={href} className="min-w-0 flex-1 text-right">
        <p className="truncate text-[13px] font-semibold">
          {product.title || "بدون عنوان"}
        </p>
        <p className="mt-0.5 text-[11px] font-medium text-emerald-800">
          {priceLabel}
          {capacityLabel ? ` · ${capacityLabel}` : ""}
        </p>
      </Link>
      <button
        type="button"
        onClick={toggleVisibility}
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
