"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Check, ImageIcon, Loader2, Pencil, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/app-image";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminApprovalBadge, AdminEntityBadge } from "@/features/admin/components/admin-status-badges";
import type { BusinessKind } from "@/features/businesses/business-kind";
import { BUSINESS_KIND_SHORT_LABELS } from "@/features/businesses/business-kind";
import {
  formatSupplierBasePriceValue,
  formatSupplierCapacity,
  formatSupplierMinOrderValue,
  PRICE_UNIT_LABELS,
  SUPPLIER_LISTING_AVAILABILITY_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import type { PriceUnit } from "@/features/businesses/types";
import {
  EQUIPMENT_ACTIVITY_CATEGORY_LABELS,
  INPUTS_ACTIVITY_CATEGORY_LABELS,
} from "@/features/suppliers/apply/supplier-apply.constants";
import {
  EQUIPMENT_SPEC_FIELD_META,
  INPUTS_SPEC_FIELD_META,
} from "@/features/supplier-products/create/api/create-supplier-product.schema";
import type { ListingVideo } from "@/features/video/api/video.types";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import { hasLinkedListingVideo } from "@/features/video/utils/listing-video.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

type ListingMedia = {
  id: number;
  filePath: string;
  mediaKind?: string | null;
  sortOrder?: number | null;
};

type SupplierListingDetail = {
  id: number;
  businessId: number;
  title: string;
  description?: string | null;
  categoryId?: number | null;
  unit?: string | null;
  basePrice?: string | number | null;
  discount?: string | number | null;
  priceUnit?: string | null;
  minOrderQty?: string | number | null;
  minOrderUnit?: string | null;
  capacityNotes?: string | null;
  capacityAmount?: string | number | null;
  capacityUnit?: string | null;
  capacityPeriod?: string | null;
  seasonalityNotes?: string | null;
  packagingNotes?: string | null;
  variety?: string | null;
  grade?: string | null;
  originRegion?: string | null;
  moistureNotes?: string | null;
  activityCategory?: string | null;
  brand?: string | null;
  originType?: string | null;
  originCountry?: string | null;
  itemCondition?: string | null;
  packSize?: string | null;
  specs?: Record<string, string> | null;
  status?: string;
  approvalStatus?: ApprovalStatus | string;
  approvalRejectReason?: string | null;
  availabilityStatus?: string | null;
  publishedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  media?: ListingMedia[];
  coverImage?: string | null;
  video?: Partial<ListingVideo> & { publicId?: string | null } | null;
};

const RESOURCE: Record<BusinessKind, string> = {
  PRODUCT: "product-supply/listings",
  INPUTS: "inputs-supply/listings",
  EQUIPMENT: "equipment-supply/listings",
};

const ORIGIN_LABELS: Record<string, string> = {
  DOMESTIC: "داخلی",
  IMPORT: "وارداتی",
};

const CONDITION_LABELS: Record<string, string> = {
  NEW: "نو",
  USED: "دست‌دوم",
};

const activityLabel = (value?: string | null) => {
  if (!value) return null;
  if (value in INPUTS_ACTIVITY_CATEGORY_LABELS) {
    return INPUTS_ACTIVITY_CATEGORY_LABELS[value as keyof typeof INPUTS_ACTIVITY_CATEGORY_LABELS];
  }
  if (value in EQUIPMENT_ACTIVITY_CATEGORY_LABELS) {
    return EQUIPMENT_ACTIVITY_CATEGORY_LABELS[value as keyof typeof EQUIPMENT_ACTIVITY_CATEGORY_LABELS];
  }
  return value;
};

const unitLabel = (value?: string | null) => {
  if (!value) return null;
  const key = value.toUpperCase() as PriceUnit;
  return PRICE_UNIT_LABELS[key] ?? value;
};

const availabilityLabel = (value?: string | null) => {
  if (!value) return null;
  if (value in SUPPLIER_LISTING_AVAILABILITY_LABELS) {
    return SUPPLIER_LISTING_AVAILABILITY_LABELS[
      value as keyof typeof SUPPLIER_LISTING_AVAILABILITY_LABELS
    ];
  }
  return value;
};

const formatWhen = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("fa-IR", { timeZone: "Asia/Tehran" });
};

const text = (value?: string | number | null) => {
  if (value == null) return null;
  const trimmed = String(value).trim();
  return trimmed || null;
};

const specRecord = (value: unknown): Record<string, string> => {
  let current = value;
  for (let attempt = 0; attempt < 2 && typeof current === "string"; attempt += 1) {
    const trimmed = current.trim();
    if (!trimmed.startsWith("{")) break;
    try {
      current = JSON.parse(trimmed) as unknown;
    } catch {
      return {};
    }
  }
  if (!current || typeof current !== "object" || Array.isArray(current)) return {};
  const record: Record<string, string> = {};
  for (const [key, item] of Object.entries(current)) {
    if (item == null || typeof item === "object") continue;
    const next = String(item).trim();
    if (next) record[key] = next;
  }
  return record;
};

const specLabel = (key: string) => {
  const inputs = INPUTS_SPEC_FIELD_META as Record<string, { label: string }>;
  const equipment = EQUIPMENT_SPEC_FIELD_META as Record<string, { label: string }>;
  return inputs[key]?.label ?? equipment[key]?.label ?? key;
};

const Fact = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl bg-muted/40 px-3 py-2.5">
    <p className="text-[11px] text-muted-foreground">{label}</p>
    <p className="mt-0.5 text-sm font-medium leading-6 break-words">{value}</p>
  </div>
);

const FactGroup = ({
  title,
  items,
}: {
  title: string;
  items: Array<{ label: string; value: string | null }>;
}) => {
  const visible = items.filter((item) => item.value);
  if (visible.length === 0) return null;
  return (
    <section className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {visible.map((item) => (
          <Fact key={item.label} label={item.label} value={item.value!} />
        ))}
      </div>
    </section>
  );
};

export const AdminSupplierListingDetailPage = ({
  kind,
  listingId,
}: {
  kind: BusinessKind;
  listingId: number;
}) => {
  const queryClient = useQueryClient();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const resource = RESOURCE[kind];

  const detailQuery = useQuery({
    queryKey: ["admin", "supplier-listings", "detail", kind, listingId],
    enabled: Number.isFinite(listingId) && listingId > 0,
    queryFn: async () => {
      const response = await adminApi.one<SupplierListingDetail>(resource, listingId);
      return response.data;
    },
  });

  const review = useMutation({
    mutationFn: async (input: { approvalStatus: ApprovalStatus; approvalRejectReason?: string }) =>
      adminApi.patch(`${resource}/${listingId}/review`, input),
    onSuccess: (_data, input) => {
      toast.success(input.approvalStatus === "APPROVED" ? "آگهی تأیید و منتشر شد" : "آگهی رد شد");
      setRejectOpen(false);
      setRejectReason("");
      void queryClient.invalidateQueries({ queryKey: ["admin", "supplier-listings"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-count"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی وضعیت ناموفق بود");
    },
  });

  const listing = detailQuery.data;
  const images = (listing?.media ?? []).filter((item) => (item.mediaKind ?? "IMAGE") === "IMAGE");
  const fileVideos = (listing?.media ?? []).filter((item) => item.mediaKind === "VIDEO");
  const price = listing
    ? formatSupplierBasePriceValue(
        listing.basePrice,
        listing.priceUnit,
        listing.discount,
      )
    : null;
  const discountPercent =
    listing?.discount != null && Number(listing.discount) > 0
      ? Math.min(100, Math.round(Number(listing.discount)))
      : null;
  const minOrder = listing
    ? formatSupplierMinOrderValue(listing.minOrderQty, listing.minOrderUnit)
    : null;
  const capacity = listing
    ? formatSupplierCapacity(listing.capacityAmount, listing.capacityUnit, listing.capacityPeriod)
    : null;
  const specs = Object.entries(specRecord(listing?.specs)).filter(([, value]) => text(value));

  const imageUrls = [
    ...images.map((item) => resolveStorageUrl(item.filePath)),
    ...(images.length === 0 && listing?.coverImage ? [resolveStorageUrl(listing.coverImage)] : []),
  ].filter((url): url is string => Boolean(url));
  const activeUrl =
    selectedUrl && imageUrls.includes(selectedUrl) ? selectedUrl : (imageUrls[0] ?? null);
  const linkedVideo =
    listing?.video?.publicId
      ? ({
          publicId: listing.video.publicId,
          title: listing.video.title ?? null,
          status: (listing.video.status as ListingVideo["status"] | undefined) ?? "ready",
          playerUrl: listing.video.playerUrl ?? null,
          hlsUrl: listing.video.hlsUrl ?? null,
          mp4Url: listing.video.mp4Url ?? null,
          thumbnailUrl: listing.video.thumbnailUrl ?? null,
          durationSec: listing.video.durationSec ?? null,
        } satisfies ListingVideo)
      : null;

  const saleFacts: Array<{ label: string; value: string | null }> = listing
    ? [
        {
          label: "قیمت",
          value: price ?? (listing.basePrice == null ? "توافقی / استعلام" : null),
        },
        {
          label: "تخفیف",
          value:
            discountPercent != null
              ? `${discountPercent.toLocaleString("fa-IR")}٪`
              : null,
        },
        { label: "واحد فروش", value: unitLabel(listing.unit) },
        { label: "واحد قیمت", value: unitLabel(listing.priceUnit) },
        { label: "حداقل سفارش", value: minOrder },
        { label: "موجودی", value: availabilityLabel(listing.availabilityStatus) },
        { label: "ظرفیت", value: capacity },
      ]
    : [];
  const itemFacts: Array<{ label: string; value: string | null }> = listing
    ? [
        { label: "نوع", value: BUSINESS_KIND_SHORT_LABELS[kind] },
        { label: "دسته", value: activityLabel(listing.activityCategory) },
        { label: "برند", value: text(listing.brand) },
        { label: "بسته‌بندی", value: text(listing.packSize) },
        { label: "وضعیت کالا", value: listing.itemCondition ? (CONDITION_LABELS[listing.itemCondition] ?? listing.itemCondition) : null },
        { label: "مبدأ", value: listing.originType ? (ORIGIN_LABELS[listing.originType] ?? listing.originType) : null },
        { label: "کشور مبدأ", value: text(listing.originCountry) },
        { label: "رقم", value: text(listing.variety) },
        { label: "درجه", value: text(listing.grade) },
        { label: "منطقه تولید", value: text(listing.originRegion) },
      ]
    : [];
  const noteFacts: Array<{ label: string; value: string | null }> = listing
    ? [
        { label: "توضیح ظرفیت", value: text(listing.capacityNotes) },
        { label: "فصل", value: text(listing.seasonalityNotes) },
        { label: "بسته‌بندی و ارسال", value: text(listing.packagingNotes) },
        { label: "رطوبت", value: text(listing.moistureNotes) },
        { label: "شناسه آگهی", value: listing.id.toLocaleString("fa-IR") },
        { label: "شناسه کسب‌وکار", value: listing.businessId.toLocaleString("fa-IR") },
        { label: "ثبت", value: formatWhen(listing.createdAt) },
        { label: "ویرایش", value: formatWhen(listing.updatedAt) },
        { label: "انتشار", value: formatWhen(listing.publishedAt) },
      ]
    : [];

  return (
    <section className="space-y-5" dir="rtl">
      <AdminPageHeader
        title={listing?.title ?? "جزئیات آگهی تأمین‌کننده"}
        description={`${BUSINESS_KIND_SHORT_LABELS[kind]} · آگهی ${listingId.toLocaleString("fa-IR")}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild className="gap-1.5 rounded-xl">
              <Link href={`/admin/supplier-listings/${kind}/${listingId}/edit`}>
                <Pencil className="size-4" />
                ویرایش آگهی
              </Link>
            </Button>
            <Button asChild variant="outline" className="gap-1.5 rounded-xl">
              <Link href="/admin/supplier-listings">
                <ArrowRight className="size-4" />
                بازگشت به فهرست
              </Link>
            </Button>
          </div>
        }
      />

      {detailQuery.isLoading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          در حال بارگذاری…
        </div>
      ) : detailQuery.isError || !listing ? (
        <p className="rounded-2xl border border-border bg-card py-16 text-center text-sm text-muted-foreground">
          آگهی پیدا نشد.
        </p>
      ) : (
        <>
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
            <div className="overflow-hidden rounded-3xl border border-border/80 bg-muted/30 shadow-sm">
              <div className="relative aspect-[4/3] bg-muted/50">
                {activeUrl ? (
                  <Image src={activeUrl} alt="" fill unoptimized className="object-contain" />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <ImageIcon className="size-8" />
                  </div>
                )}
              </div>
              {imageUrls.length > 1 ? (
                <div className="grid grid-cols-5 gap-2 p-3 sm:grid-cols-6">
                  {imageUrls.map((url) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setSelectedUrl(url)}
                      className={cn(
                        "relative aspect-square overflow-hidden rounded-xl bg-background",
                        url === activeUrl ? "ring-2 ring-emerald-600" : "ring-1 ring-border",
                      )}
                    >
                      <Image src={url} alt="" fill unoptimized className="object-cover" />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="flex flex-col rounded-3xl border border-border/80 bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                  {BUSINESS_KIND_SHORT_LABELS[kind]}
                </span>
                <AdminApprovalBadge status={listing.approvalStatus} />
                <AdminEntityBadge status={listing.status} />
              </div>
              <h2 className="mt-3 text-xl font-semibold leading-8">{listing.title}</h2>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
                {price ?? "قیمت توافقی"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {[availabilityLabel(listing.availabilityStatus), unitLabel(listing.unit) ? `واحد ${unitLabel(listing.unit)}` : null]
                  .filter(Boolean)
                  .join(" · ") || "جزئیات فروش در کارت‌های پایین است."}
              </p>
              {activityLabel(listing.activityCategory) ? (
                <p className="mt-3 text-sm text-muted-foreground">{activityLabel(listing.activityCategory)}</p>
              ) : null}
              <div className="mt-auto flex flex-wrap gap-2 pt-6">
                <Button
                  type="button"
                  className="h-10 gap-1.5 rounded-xl bg-emerald-600 px-4 hover:bg-emerald-700"
                  disabled={review.isPending || listing.approvalStatus === "APPROVED"}
                  onClick={() => review.mutate({ approvalStatus: "APPROVED" })}
                >
                  {review.isPending && review.variables?.approvalStatus === "APPROVED" ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Check className="size-4" />
                  )}
                  تأیید و انتشار
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 gap-1.5 rounded-xl px-4"
                  disabled={review.isPending || listing.approvalStatus === "REJECTED"}
                  onClick={() => {
                    setRejectReason("");
                    setRejectOpen(true);
                  }}
                >
                  <X className="size-4" />
                  رد آگهی
                </Button>
              </div>
            </div>
          </div>

          {listing.approvalStatus === "REJECTED" && listing.approvalRejectReason ? (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              دلیل رد: {listing.approvalRejectReason}
            </p>
          ) : null}

          <div className="grid gap-4 lg:grid-cols-2">
            <FactGroup title="فروش" items={saleFacts} />
            <FactGroup title="کالا" items={itemFacts} />
            <FactGroup title="تأمین و زمان" items={noteFacts} />
            {specs.length > 0 ? (
              <FactGroup
                title="مشخصات فنی"
                items={specs.map(([key, value]) => ({
                  label: specLabel(key),
                  value: text(value),
                }))}
              />
            ) : null}
          </div>

          {text(listing.description) ? (
            <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm">
              <h2 className="mb-2 text-sm font-semibold">توضیحات</h2>
              <p className="whitespace-pre-wrap text-sm leading-7 text-foreground/90">
                {text(listing.description)}
              </p>
            </section>
          ) : null}

          {linkedVideo && hasLinkedListingVideo(linkedVideo) ? (
            <section className="overflow-hidden rounded-3xl border border-border/80 bg-card p-4 shadow-sm">
              <h2 className="mb-3 text-sm font-semibold">ویدیو</h2>
              <ListingVideoPlayer
                video={linkedVideo}
                layout="intrinsic"
                objectFit="contain"
                className="overflow-hidden rounded-2xl"
              />
            </section>
          ) : null}

          {fileVideos.length > 0 ? (
            <section className="space-y-3 rounded-3xl border border-border/80 bg-card p-4 shadow-sm">
              <h2 className="text-sm font-semibold">فایل ویدیو</h2>
              {fileVideos.map((item) => {
                const url = resolveStorageUrl(item.filePath);
                if (!url) return null;
                return (
                  <video
                    key={item.id}
                    src={url}
                    controls
                    className="max-h-[28rem] w-full rounded-2xl bg-black"
                  />
                );
              })}
            </section>
          ) : null}
        </>
      )}

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle>رد آگهی</DialogTitle>
          </DialogHeader>
          <Textarea
            value={rejectReason}
            onChange={(event) => setRejectReason(event.target.value)}
            placeholder="دلیل رد (حداقل ۳ کاراکتر)"
            rows={3}
          />
          <DialogFooter className="gap-2 sm:justify-start">
            <Button
              type="button"
              variant="destructive"
              disabled={review.isPending || rejectReason.trim().length < 3}
              onClick={() =>
                review.mutate({
                  approvalStatus: "REJECTED",
                  approvalRejectReason: rejectReason.trim(),
                })
              }
            >
              {review.isPending ? "…" : "ثبت رد"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setRejectOpen(false)}>
              انصراف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};
