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
  Trash2,
} from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import {
  coverageNotesFromProvinceIds,
  provinceIdsFromCoverageNotes,
} from "@/components/province-multi-select";
import { SearchMultiSelect } from "@/components/search-multi-select";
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
import {
  galleryKeptPaths,
  galleryNewFiles,
  ImageGalleryPicker,
  type GalleryItem,
} from "@/features/businesses/components/image-gallery-picker.view";
import type { ListingVideo } from "@/features/video/api/video.types";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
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
  resolveBusinessServiceCategory,
  SUPPLIER_APPLICATION_CATEGORY_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { BusinessStatusBadge } from "@/features/businesses/components/business-status-badge.view";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { FeaturedRequestSheet } from "@/features/trust/components/featured-request-sheet.view";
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
  const { data: business, isLoading, isError } = useMyBusinessById(businessId);
  const [editOpen, setEditOpen] = useState(false);
  const [featuredOpen, setFeaturedOpen] = useState(false);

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
  const pendingCount = products.filter(
    (p) => p.approvalStatus === "PENDING",
  ).length;
  const approvedCount = products.filter(
    (p) => p.approvalStatus === "APPROVED",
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
            onClick={() => {
              if (window.history.length > 1) {
                router.back();
              } else {
                router.push("/profile/business");
              }
            }}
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
              onClick={() => setEditOpen(true)}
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
              onOpenIdentity={() => undefined}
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
              <StatCell label="تأیید شده" value={approvedCount} bordered />
              <StatCell label="در انتظار" value={pendingCount} bordered />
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
                    router.push(`/products/new?businessId=${business.id}`)
                  }
                  className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-3 py-3 text-[13px] font-bold text-white transition hover:bg-emerald-800 active:scale-[0.98]"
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
                  className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-3 py-3 text-[13px] font-bold text-white transition hover:bg-emerald-800 active:scale-[0.98]"
                >
                  <Plus className="size-4" strokeWidth={2.5} />
                  {category === "DRONE" ? "پهپاد جدید" : "کمباین جدید"}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setEditOpen(true)}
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
          business.capacityNotes ||
          business.coverageNotes ||
          business.contactPhone) && (
          <section className="rounded-2xl bg-white/80 p-4 ring-1 ring-black/[0.04]">
            <h3 className="text-[12px] font-bold text-emerald-900/70">
              درباره
            </h3>
            <div className="mt-2.5 space-y-2 text-[12px] leading-6 text-foreground/75">
              {business.description ? <p>{business.description}</p> : null}
              {business.capacityNotes ? (
                <p>
                  <span className="font-semibold text-foreground/90">
                    ظرفیت:{" "}
                  </span>
                  {business.capacityNotes}
                </p>
              ) : null}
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
                محصولات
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
                      router.push(`/products/new?businessId=${business.id}`)
                    }
                    className="mt-2 text-[12px] font-bold text-emerald-700"
                  >
                    ثبت اولین محصول
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="space-y-2">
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
          gallery:
            business.media?.gallery ??
            (business.galleryPaths ?? []).map((path) => ({ path, url: path })),
          videoPublicId:
            business.media?.videoPublicId ?? business.videoPublicId ?? null,
          video: toListingVideo(
            business.media?.video ?? business.video ?? null,
          ),
        }}
      />
      {isSupplier ? (
        <FeaturedRequestSheet
          open={featuredOpen}
          onOpenChange={setFeaturedOpen}
          businessId={business.id}
        />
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

const OwnedProductRow = ({ product }: { product: BusinessProduct }) => {
  const cover = resolveStorageUrl(product.coverImage);
  const approval =
    product.approvalStatus === "APPROVED"
      ? { label: "تأیید شده", className: "text-emerald-700" }
      : product.approvalStatus === "REJECTED"
        ? { label: "رد شده", className: "text-rose-700" }
        : { label: "در انتظار", className: "text-amber-700" };

  return (
    <Link
      href={`/profile/products/${product.id}`}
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
          product.approvalStatus === "APPROVED" &&
            "bg-emerald-50 text-emerald-700",
          product.approvalStatus === "REJECTED" && "bg-rose-50 text-rose-700",
          (!product.approvalStatus || product.approvalStatus === "PENDING") &&
            "bg-amber-50 text-amber-800",
        )}
      >
        {approval.label}
      </span>
      <ChevronLeft className="size-4 shrink-0 text-muted-foreground/40" />
    </Link>
  );
};

const toListingVideo = (
  video: BusinessProfile["media"] extends infer M
    ? M extends { video?: infer V }
      ? V
      : null
    : null,
): ListingVideo | null => {
  if (!video?.publicId) return null;
  return {
    publicId: video.publicId,
    title: video.title ?? null,
    status: (video.status as ListingVideo["status"]) ?? "ready",
    playerUrl: video.playerUrl ?? null,
    hlsUrl: video.hlsUrl ?? null,
    mp4Url: video.mp4Url ?? null,
    thumbnailUrl: video.thumbnailUrl ?? null,
    durationSec: video.durationSec ?? null,
  };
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
    gallery: Array<{ path: string; url: string }>;
    videoPublicId: string | null;
    video: ListingVideo | null;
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
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [videoPublicId, setVideoPublicId] = useState<string | null>(
    defaults.videoPublicId,
  );
  const [initialVideo, setInitialVideo] = useState<ListingVideo | null>(
    defaults.video,
  );
  const [videoBusy, setVideoBusy] = useState(false);

  const { data: cities = [], isLoading: citiesLoading } = useCities(
    provinceId || null,
  );

  useEffect(() => {
    if (!open) return;
    setDescription(defaults.description);
    setContactPhone(defaults.contactPhone);
    setProvinceId(defaults.provinceId);
    setCityId(defaults.cityId);
    setCapacityNotes(defaults.capacityNotes);
    setCoverageProvinceIds(
      provinceIdsFromCoverageNotes(defaults.coverageNotes, provinces),
    );
    setGalleryItems(
      defaults.gallery.map((item) => ({
        source: "existing" as const,
        path: item.path,
        url: item.url,
      })),
    );
    setVideoPublicId(defaults.videoPublicId);
    setInitialVideo(defaults.video);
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
    provinceLabel && cityLabel
      ? `${provinceLabel}، ${cityLabel}`
      : provinceLabel;

  const coverageOptions = useMemo(
    () =>
      provinces.map((province) => ({
        id: String(province.id),
        label: province.name,
      })),
    [provinces],
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusiness(
      {
        description: description || null,
        contactPhone: contactPhone || undefined,
        provinceId: provinceId || undefined,
        cityId: cityId || undefined,
        capacityNotes: capacityNotes || null,
        coverageNotes:
          coverageNotesFromProvinceIds(coverageProvinceIds, provinces) || null,
        gallery: galleryNewFiles(galleryItems),
        keptGalleryPaths: galleryKeptPaths(galleryItems),
        videoPublicId: videoPublicId || undefined,
        clearVideo: !videoPublicId && Boolean(defaults.videoPublicId),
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
          className="z-[310] mx-auto max-h-[90dvh] w-full max-w-md gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-6 pt-2"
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
            <SearchMultiSelect
              label="استان‌های تحت پوشش"
              hint="استان‌هایی که پوشش می‌دهید را جستجو و انتخاب کنید"
              placeholder="انتخاب استان‌های پوشش"
              searchPlaceholder="جستجوی استان..."
              options={coverageOptions}
              value={coverageProvinceIds.map(String)}
              onChange={(selected) =>
                setCoverageProvinceIds(
                  selected
                    .map((id) => Number(id))
                    .filter((id) => Number.isFinite(id) && id > 0),
                )
              }
              allowCustom={false}
              maxItems={40}
              disabled={isPending || provincesLoading}
            />
            <ImageGalleryPicker
              title="گالری تصاویر"
              description="تصاویر عمومی پروفایل — حداکثر ۱۲ عدد"
              items={galleryItems}
              onChange={setGalleryItems}
              maxCount={12}
              disabled={isPending}
            />
            <div className="space-y-2">
              <p className="text-[13px] font-medium">ویدیوی معرفی</p>
              <ListingVideoUploader
                channel="general"
                size="compact"
                disabled={isPending}
                initialVideo={initialVideo}
                onPublicIdChange={setVideoPublicId}
                onBusyChange={setVideoBusy}
              />
            </div>
            <Button
              type="submit"
              className="w-full rounded-xl"
              disabled={isPending || videoBusy}
            >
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
