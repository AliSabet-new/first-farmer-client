"use client";

import Link from "next/link";
import { Image } from "@/components/app-image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  MapPin,
  Package,
  Phone,
  Plus,
  Settings2,
  ShieldCheck,
  Tractor,
  Trash2,
  TrendingUp,
} from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import {
  ProvinceMultiSelect,
  coverageNotesFromProvinceIds,
  provinceIdsFromCoverageNotes,
} from "@/components/province-multi-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { useMyBusinessById } from "@/features/businesses/api/use-my-business.api";
import { useUpdateBusiness } from "@/features/businesses/api/use-update-business.api";
import type { BusinessProduct, BusinessProfile } from "@/features/businesses/types";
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
  resolveBusinessServiceCategory,
  SUPPLIER_APPLICATION_CATEGORY_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { SpecialtyCompleteSheet } from "@/features/businesses/components/specialty-complete-sheet.view";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { TrustUpgradeSheet } from "@/features/trust/components/trust-upgrade-sheet.view";
import { SupplierTrustBadge } from "@/features/trust/components/supplier-trust-badge.view";
import { cn } from "@/lib/utils";

export type ProfileBusinessManagePageViewProps = {
  businessId: number;
};

export const ProfileBusinessManagePageView = ({
  businessId,
}: ProfileBusinessManagePageViewProps) => {
  const router = useRouter();
  const { data: business, isLoading, isError } = useMyBusinessById(businessId);
  const [editOpen, setEditOpen] = useState(false);
  const [specialtyOpen, setSpecialtyOpen] = useState(false);
  const [trustOpen, setTrustOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="mx-auto min-h-dvh max-w-md space-y-4 bg-background px-4 py-5" dir="rtl">
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-20 w-full rounded-lg" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !business) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center" dir="rtl">
        <p className="text-sm text-muted-foreground">کسب‌وکار یافت نشد</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/profile/business")}>
          بازگشت
        </Button>
      </div>
    );
  }

  const location = [business.cityName, business.provinceName].filter(Boolean).join("، ");
  const products = business.products ?? [];
  const pendingCount = products.filter((p) => p.approvalStatus === "PENDING").length;
  const approvedCount = products.filter((p) => p.approvalStatus === "APPROVED").length;
  const isActive = business.status === "ACTIVE";
  const category = resolveBusinessServiceCategory(business);
  const kindLabel = SUPPLIER_APPLICATION_CATEGORY_LABELS[category];
  const isEquipmentKind = category === "DRONE" || category === "COMBINE";

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border/70 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={() => router.push("/profile/business")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-bold">{kindLabel}</h1>
          </div>
          {isActive ? (
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
              aria-label="ویرایش"
            >
              <Settings2 className="size-4" />
            </button>
          ) : null}
        </div>
      </header>

      <div className="space-y-6 px-4 py-5">
        <section className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-primary">{kindLabel}</p>
              <div className="flex items-center gap-1.5">
                <h2 className="text-[17px] font-bold leading-7">{business.name}</h2>
                {category === "SUPPLIER" ? (
                  <SupplierTrustBadge trustLevel={business.trustLevel ?? (isActive ? 1 : 0)} />
                ) : null}
              </div>
              {location ? (
                <p className="mt-1 flex items-center gap-1 text-[12px] text-muted-foreground">
                  <MapPin className="size-3.5 shrink-0" />
                  {location}
                </p>
              ) : null}
              {business.contactPhone ? (
                <p className="mt-1 flex items-center gap-1 text-[12px] text-muted-foreground" dir="ltr">
                  <Phone className="size-3.5 shrink-0" />
                  {business.contactPhone}
                </p>
              ) : null}
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                isActive ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground",
              )}
            >
              {isActive ? "فعال" : business.status}
            </span>
          </div>

          {business.description ? (
            <p className="text-[13px] leading-6 text-muted-foreground">{business.description}</p>
          ) : (
            <p className="text-[12px] text-muted-foreground">توضیحی ثبت نشده است.</p>
          )}

          {(business.capacityNotes || business.coverageNotes) && (
            <div className="space-y-1 pt-1 text-[12px] leading-5 text-muted-foreground">
              {business.capacityNotes ? <p>ظرفیت: {business.capacityNotes}</p> : null}
              {business.coverageNotes ? <p>پوشش: {business.coverageNotes}</p> : null}
            </div>
          )}

          {category === "SUPPLIER" && isActive ? (
            <button
              type="button"
              onClick={() => setSpecialtyOpen(true)}
              className="mt-2 w-full rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-3 text-right transition hover:bg-emerald-50"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[13px] font-bold text-emerald-900">تکمیل پروفایل تخصصی</p>
                  <p className="mt-0.5 text-[11px] text-emerald-800/80">
                    {business.specialtyCompletedAt
                      ? "پروفایل تخصصی ذخیره شده — برای ویرایش بزنید"
                      : "پس از تأیید ادمین، اطلاعات تخصصی را کامل کنید"}
                  </p>
                </div>
                <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                  {(business.profileCompletionPercent ?? 0).toLocaleString("fa-IR")}٪
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{ width: `${Math.min(100, business.profileCompletionPercent ?? 0)}%` }}
                />
              </div>
            </button>
          ) : null}

          {category === "SUPPLIER" && isActive ? (
            <button
              type="button"
              onClick={() => setTrustOpen(true)}
              className="mt-2 w-full rounded-xl border border-sky-200 bg-sky-50/80 px-3 py-3 text-right transition hover:bg-sky-50"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[13px] font-bold text-sky-950">
                    <ShieldCheck className="size-4 text-sky-700" />
                    ارتقاء اعتماد (سطح ۲)
                  </p>
                  <p className="mt-0.5 text-[11px] text-sky-900/80">
                    {(business.trustLevel ?? 1) >= 2
                      ? "هویت شما تأیید شده است"
                      : "عکس و کد ملی بفرستید تا نشان هویت تأییدشده بگیرید"}
                  </p>
                </div>
                <SupplierTrustBadge
                  trustLevel={business.trustLevel ?? 1}
                  showLabel
                  className="shrink-0"
                />
              </div>
            </button>
          ) : null}
        </section>

        <div className="flex items-stretch border-b border-border pb-4">
          {category === "SUPPLIER" ? (
            <>
              <StatCell label="همه" value={business.productCount ?? products.length} />
              <div className="w-px self-stretch bg-border" aria-hidden />
              <StatCell label="تأیید شده" value={approvedCount} />
              <div className="w-px self-stretch bg-border" aria-hidden />
              <StatCell label="در انتظار" value={pendingCount} />
            </>
          ) : (
            <>
              <StatCell
                label="ماشین"
                value={business.equipmentCount ?? business.equipmentOfferings?.length ?? 0}
              />
              <div className="w-px self-stretch bg-border" aria-hidden />
              <StatCell
                label="آماده"
                value={
                  (business.equipmentOfferings ?? []).filter((item) => item.isAvailable !== false)
                    .length
                }
              />
            </>
          )}
        </div>

        {isActive ? (
          <div className="grid grid-cols-1 gap-2">
            {category === "SUPPLIER" ? (
              <button
                type="button"
                onClick={() => router.push(`/products/new?businessId=${business.id}`)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-[13px] font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.98]"
              >
                <Plus className="size-4" strokeWidth={2.5} />
                محصول جدید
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
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-600 bg-emerald-50 px-3 py-2.5 text-[13px] font-semibold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.98]"
              >
                <Plus className="size-4" strokeWidth={2.5} />
                {category === "DRONE" ? "پهپاد جدید" : "کمباین جدید"}
              </button>
            ) : null}
          </div>
        ) : null}

        <MenuSection title="اقدامات">
          <MenuRow
            icon={<ExternalLink size={18} />}
            title="صفحه عمومی"
            href={`/businesses/${business.slug}`}
          />
          {isActive ? (
            <MenuRow
              icon={<TrendingUp size={18} />}
              title="ارتقاء پروفایل"
              href={`/profile/business/${business.id}/upgrade`}
            />
          ) : null}
          {isActive ? (
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60 active:bg-muted"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-foreground/70">
                <Settings2 size={18} />
              </span>
              <span className="min-w-0 flex-1 text-right text-[13px] font-semibold">
                ویرایش اطلاعات
              </span>
              <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
            </button>
          ) : null}
        </MenuSection>

        {isEquipmentKind ? (
          <section className="space-y-1.5">
            <h3 className="px-1 text-[11px] font-semibold text-muted-foreground">
              {category === "DRONE" ? "پهپادها" : "کمباین‌ها"}
            </h3>
            {(business.equipmentOfferings?.length ?? 0) === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/70 bg-card px-5 py-8 text-center shadow-sm">
                <Tractor className="mx-auto size-8 text-muted-foreground/40" />
                <p className="mt-3 text-[13px] font-medium">ماشینی ثبت نشده</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  ماشین را با موقعیت دقیق روی نقشه ثبت کنید
                </p>
              </div>
            ) : (
              <div className="space-y-0.5 rounded-2xl border border-border/70 bg-card p-1.5 shadow-sm">
                {(business.equipmentOfferings ?? []).map((item) => (
                  <OwnedEquipmentRow key={item.id} item={item} />
                ))}
              </div>
            )}
          </section>
        ) : null}

        {category === "SUPPLIER" ? (
          <section className="space-y-1.5">
            <h3 className="px-1 text-[11px] font-semibold text-muted-foreground">محصولات</h3>

            {products.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/70 bg-card px-5 py-10 text-center shadow-sm">
                <Package className="mx-auto size-8 text-muted-foreground/40" />
                <p className="mt-3 text-[13px] font-medium">محصولی ثبت نشده</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  پس از تأیید ادمین در صفحه عمومی نمایش داده می‌شوند
                </p>
              </div>
            ) : (
              <div className="space-y-0.5 rounded-2xl border border-border/70 bg-card p-1.5 shadow-sm">
                {products.map((product) => (
                  <OwnedProductRow key={product.id} product={product} />
                ))}
              </div>
            )}
          </section>
        ) : null}
      </div>

      <EditBusinessSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        businessId={business.id}
        defaults={{
          description: business.description ?? "",
          contactPhone: business.contactPhone ?? "",
          provinceId: business.provinceId ?? 0,
          cityId: business.cityId ?? 0,
          capacityNotes: business.capacityNotes ?? "",
          coverageNotes: business.coverageNotes ?? "",
        }}
      />
      {category === "SUPPLIER" ? (
        <>
          <SpecialtyCompleteSheet
            open={specialtyOpen}
            onOpenChange={setSpecialtyOpen}
            business={business}
          />
          <TrustUpgradeSheet
            open={trustOpen}
            onOpenChange={setTrustOpen}
            businessId={business.id}
            trustLevel={business.trustLevel ?? 1}
          />
        </>
      ) : null}
    </div>
  );
};

const StatCell = ({ label, value }: { label: string; value: number }) => (
  <div className="flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1 text-center">
    <span className="text-base font-bold tabular-nums">{value.toLocaleString("fa-IR")}</span>
    <span className="text-[11px] text-muted-foreground">{label}</span>
  </div>
);

const MenuSection = ({ title, children }: { title?: string; children: React.ReactNode }) => (
  <section className="space-y-1.5">
    {title ? (
      <h3 className="px-1 text-[11px] font-semibold text-muted-foreground">{title}</h3>
    ) : null}
    <div className="space-y-0.5 rounded-2xl border border-border/70 bg-card p-1.5 shadow-sm">
      {children}
    </div>
  </section>
);

const MenuRow = ({
  icon,
  title,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  href: string;
}) => (
  <Link
    href={href}
    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60 active:bg-muted"
  >
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-foreground/70">
      {icon}
    </span>
    <span className="min-w-0 flex-1 text-right text-[13px] font-semibold">{title}</span>
    <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
  </Link>
);

type OwnedEquipmentItem = NonNullable<BusinessProfile["equipmentOfferings"]>[number];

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
    <div className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60">
      <Link href={`/equipment/${item.id}`} className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
        {cover ? (
          <Image src={cover} alt="" fill unoptimized className="object-cover" />
        ) : (
          <span className="flex size-full items-center justify-center text-muted-foreground">
            <EquipmentKindIcon kind={item.equipmentKind} className="size-5 opacity-50" />
          </span>
        )}
      </Link>
      <Link href={`/equipment/${item.id}`} className="min-w-0 flex-1 text-right">
        <p className="truncate text-[13px] font-semibold">{item.title}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          {item.equipmentKind === "DRONE" ? "پهپاد" : "کمباین"}
          {item.cityName ? ` · ${item.cityName}` : ""}
          {item.promotionBadgeLabel ? (
            <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
              {item.promotionBadgeLabel}
            </span>
          ) : null}
        </p>
      </Link>
      <Link
        href={`/equipment/${item.id}/upgrade`}
        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-primary transition hover:bg-primary/10"
        aria-label="ارتقاء"
        title="ارتقاء"
      >
        <TrendingUp className="size-4" />
      </Link>
      <button
        type="button"
        onClick={toggleAvailability}
        disabled={updateMutation.isPending}
        className="shrink-0"
        aria-label={available ? "علامت‌گذاری به‌عنوان مشغول" : "علامت‌گذاری به‌عنوان آماده"}
        title={available ? "برای «مشغول» شدن بزنید" : "برای «آماده» شدن بزنید"}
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
        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-rose-50 hover:text-rose-600"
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

const OwnedProductRow = ({ product }: { product: BusinessProduct }) => {
  const cover = resolveStorageUrl(product.coverImage);
  const approval =
    product.approvalStatus === "APPROVED"
      ? { label: "تأیید شده", className: "bg-emerald-50 text-emerald-700" }
      : product.approvalStatus === "REJECTED"
        ? { label: "رد شده", className: "bg-rose-50 text-rose-700" }
        : { label: "در انتظار", className: "bg-amber-50 text-amber-700" };

  return (
    <Link
      href={`/profile/products/${product.id}`}
      className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/60 active:bg-muted"
    >
      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
        {cover ? (
          <Image src={cover} alt="" fill unoptimized className="object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Package className="size-4" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1 text-right">
        <p className="truncate text-[13px] font-semibold">{product.title || "بدون عنوان"}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{formatPrice(product.price)}</p>
      </div>
      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", approval.className)}>
        {approval.label}
      </span>
      <ChevronLeft className="size-4 shrink-0 text-muted-foreground/45" />
    </Link>
  );
};

const EditBusinessSheet = ({
  open,
  onOpenChange,
  businessId,
  defaults,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessId: number;
  defaults: {
    description: string;
    contactPhone: string;
    provinceId: number;
    cityId: number;
    capacityNotes: string;
    coverageNotes: string;
  };
}) => {
  const { mutate: updateBusiness, isPending } = useUpdateBusiness(businessId);
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const [locationOpen, setLocationOpen] = useState(false);
  const [description, setDescription] = useState(defaults.description);
  const [contactPhone, setContactPhone] = useState(defaults.contactPhone);
  const [provinceId, setProvinceId] = useState(defaults.provinceId);
  const [cityId, setCityId] = useState(defaults.cityId);
  const [capacityNotes, setCapacityNotes] = useState(defaults.capacityNotes);
  const [coverageProvinceIds, setCoverageProvinceIds] = useState<number[]>(() =>
    provinceIdsFromCoverageNotes(defaults.coverageNotes, []),
  );

  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId || null);

  useEffect(() => {
    if (!open) return;
    setDescription(defaults.description);
    setContactPhone(defaults.contactPhone);
    setProvinceId(defaults.provinceId);
    setCityId(defaults.cityId);
    setCapacityNotes(defaults.capacityNotes);
    setCoverageProvinceIds(provinceIdsFromCoverageNotes(defaults.coverageNotes, provinces));
  }, [open, defaults, provinces]);

  const provinceLabel = useMemo(
    () => provinces.find((p) => p.id === provinceId)?.name ?? null,
    [provinces, provinceId],
  );
  const cityLabel = useMemo(
    () => cities.find((c) => c.id === cityId)?.name ?? null,
    [cities, cityId],
  );
  const locationLabel =
    provinceLabel && cityLabel ? `${provinceLabel}، ${cityLabel}` : provinceLabel;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusiness(
      {
        description: description || null,
        contactPhone: contactPhone || undefined,
        provinceId: provinceId || undefined,
        cityId: cityId || undefined,
        capacityNotes: capacityNotes || null,
        coverageNotes: coverageNotesFromProvinceIds(coverageProvinceIds, provinces) || null,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          hideCloseButton
          overlayClassName="z-[300]"
          className="z-[310] mx-auto max-h-[90dvh] w-full max-w-md gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-6 pt-2 shadow-[0_-8px_40px_rgba(0,0,0,0.12)]"
        >
          <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
          <SheetHeader className="px-5 pb-0 pt-3 text-right">
            <SheetTitle className="text-base">ویرایش اطلاعات</SheetTitle>
          </SheetHeader>
          <form
            onSubmit={onSubmit}
            className="scrollbar-none mt-4 max-h-[min(70dvh,32rem)] space-y-4 overflow-y-auto px-5"
            dir="rtl"
          >
            <div>
              <label className="text-[13px] font-medium">معرفی</label>
              <Textarea
                className="mt-1"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[13px] font-medium">شماره تماس</label>
              <Input
                className="mt-1"
                dir="ltr"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
            </div>
            <MobileSearchPickerRow
              label="موقعیت"
              value={locationLabel}
              placeholder="انتخاب استان و شهر"
              icon={<MapPin className="h-5 w-5" />}
              isLoading={provincesLoading}
              onClick={() => setLocationOpen(true)}
            />
            <div>
              <label className="text-[13px] font-medium">ظرفیت تأمین</label>
              <Textarea
                className="mt-1"
                rows={2}
                value={capacityNotes}
                onChange={(e) => setCapacityNotes(e.target.value)}
              />
            </div>
            <ProvinceMultiSelect
              provinces={provinces}
              value={coverageProvinceIds}
              onChange={setCoverageProvinceIds}
              loading={provincesLoading}
              disabled={isPending}
              label="استان‌های تحت پوشش"
              hint="استان‌هایی که پوشش می‌دهید را انتخاب کنید"
            />
            <Button type="submit" className="w-full rounded-lg" disabled={isPending}>
              {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              ذخیره تغییرات
            </Button>
          </form>
        </SheetContent>
      </Sheet>

      <ProductLocationSheet
        open={locationOpen}
        onOpenChange={setLocationOpen}
        provinces={provinces}
        cities={cities}
        provinceId={provinceId || null}
        cityId={cityId || null}
        provincesLoading={provincesLoading}
        citiesLoading={citiesLoading}
        overlayClassName="z-[320]"
        contentClassName="z-[330]"
        onProvinceChange={(id) => {
          setProvinceId(id ?? 0);
          setCityId(0);
        }}
        onCityChange={(id) => setCityId(id ?? 0)}
      />
    </>
  );
};
