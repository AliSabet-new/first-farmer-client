"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Image as ImageIcon, ImagePlus, Loader2, Trash2, X } from "lucide-react";

import { Image, ListingImage } from "@/components/app-image";
import { SearchSelect } from "@/components/search-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { followBusiness } from "@/features/business-follows/api/business-follows.api";
import { PRICE_UNIT_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import type { PriceUnit } from "@/features/businesses/types";
import { useCreatePriceInquiry, type SupplyStack } from "@/features/marketplace/api/use-marketplace.api";
import { SupplyDeliveryLocationField } from "@/features/marketplace/components/supply-delivery-location-field.view";
import { supplyRequestCopy } from "@/features/marketplace/components/supply-request-form.shared";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { cn } from "@/lib/utils";

export type PriceInquiryListingOption = {
  id: number;
  title: string;
  unit?: PriceUnit | string | null;
  minOrderUnit?: PriceUnit | string | null;
  coverImageUrl?: string | null;
};

const inquiryListingSelectConfig = {
  valueField: "id" as const,
  searchFields: ["title" as const],
  getOptionLabel: (item: PriceInquiryListingOption) => item.title,
  getOptionImageUrl: (item: PriceInquiryListingOption) =>
    item.coverImageUrl?.trim() || null,
};

type PriceInquirySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: PriceInquiryListingOption | null;
  /** When set, the sheet lets the user pick (or change) a listing from this supplier. */
  listingOptions?: PriceInquiryListingOption[];
  businessSlug: string;
  businessName: string;
  businessId: number;
  stack?: SupplyStack;
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export const PriceInquirySheet = ({
  open,
  onOpenChange,
  product,
  listingOptions = [],
  businessSlug,
  businessName,
  businessId,
  stack = "PRODUCT",
}: PriceInquirySheetProps) => {
  const copy = supplyRequestCopy(stack);
  const router = useRouter();
  const { data: profile } = useProfile();
  const createInquiry = useCreatePriceInquiry(stack);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const [selectedId, setSelectedId] = useState<number | null>(product?.id ?? null);
  const [quantity, setQuantity] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [packSize, setPackSize] = useState("");
  const [provinceId, setProvinceId] = useState<number | undefined>();
  const [cityId, setCityId] = useState<number | undefined>();
  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [draggingImage, setDraggingImage] = useState(false);
  const [followSupplier, setFollowSupplier] = useState(false);

  const canPickListing = listingOptions.length > 0;
  const selectedProduct = canPickListing
    ? (listingOptions.find((item) => item.id === selectedId) ?? null)
    : (product ?? null);

  const quantityUnit = selectedProduct?.minOrderUnit ?? selectedProduct?.unit;
  const unitLabel =
    quantityUnit && quantityUnit in PRICE_UNIT_LABELS
      ? PRICE_UNIT_LABELS[quantityUnit as PriceUnit]
      : quantityUnit
        ? String(quantityUnit)
        : "";

  useEffect(() => {
    if (!open) return;
    // Only pre-select when the caller passed an explicit product; otherwise leave empty.
    setSelectedId(product?.id ?? null);
    setQuantity("");
    setDescription("");
    setBrand("");
    setPackSize("");
    setProvinceId(undefined);
    setCityId(undefined);
    setAttachment(null);
    setAttachmentPreview(null);
    setImageError(null);
    setFollowSupplier(false);
  }, [open, product?.id]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      descriptionRef.current?.focus();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!attachment) {
      setAttachmentPreview(null);
      return;
    }
    const url = URL.createObjectURL(attachment);
    setAttachmentPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [attachment]);

  const pickImage = (file: File | null | undefined) => {
    setImageError(null);
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("فقط فایل تصویری مجاز است.");
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setImageError("هر تصویر حداکثر ۸ مگابایت باشد.");
      return;
    }

    setAttachment(file);
  };

  const canSend = Boolean(
    selectedProduct &&
      quantity &&
      description.trim() &&
      cityId &&
      !createInquiry.isPending,
  );

  const handleSubmit = async () => {
    if (!selectedProduct || !canSend || cityId == null) return;

    if (!profile?.id) {
      const backlink = `/${
        stack === "INPUTS"
          ? "inputs-suppliers"
          : stack === "EQUIPMENT"
            ? "equipment-suppliers"
            : "product-suppliers"
      }/${businessSlug}?inquiry=1`;
      router.push(`/auth/signin?backlink=${encodeURIComponent(backlink)}`);
      return;
    }

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) return;

    const extras =
      stack === "INPUTS" || stack === "EQUIPMENT"
        ? [
            brand.trim() ? `برند موردنظر: ${brand.trim()}` : null,
            packSize.trim()
              ? stack === "EQUIPMENT"
                ? `مشخصات: ${packSize.trim()}`
                : `بسته‌بندی: ${packSize.trim()}`
              : null,
          ].filter(Boolean)
        : [];
    const message = [description.trim(), extras.join(" · ")].filter(Boolean).join("\n");

    createInquiry.mutate(
      {
        listingId: selectedProduct.id,
        quantity: qty,
        message: message || undefined,
        cityId,
        referenceImage: attachment,
        stack,
      },
      {
        onSuccess: async () => {
          if (followSupplier && businessId > 0) {
            try {
              await followBusiness(businessId);
            } catch {
              // inquiry already sent — follow is optional
            }
          }
          onOpenChange(false);
          router.push("/chats?tab=inquiries");
        },
      },
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        hideCloseButton
        overlayClassName="z-[300]"
        className="z-[310] mx-auto flex h-[92dvh] max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 p-0"
      >
        <header className="flex shrink-0 items-center gap-2 border-b border-border/70 px-3 py-2.5">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بستن"
          >
            <X className="size-5" />
          </button>
          <h2 className="min-w-0 flex-1 text-center text-[15px] font-bold text-foreground">
            {copy.inquiryTitle}
          </h2>
          <div className="size-9 shrink-0" aria-hidden />
        </header>

        <div className="shrink-0 border-b border-border/60 bg-muted/40 px-4 py-2.5 text-[13px] text-muted-foreground">
          به: <span className="font-semibold text-foreground">{businessName}</span>
        </div>

        {canPickListing ? (
          <div className="shrink-0 border-b border-border/60 px-4 py-3">
            <SearchSelect
              label="انتخاب کالا"
              placeholder="انتخاب کنید…"
              searchPlaceholder="جستجوی کالا..."
              emptyState="کالایی یافت نشد"
              data={listingOptions}
              value={selectedId}
              config={inquiryListingSelectConfig}
              onChange={(value) => {
                setSelectedId(typeof value === "number" ? value : null);
              }}
            />
            {selectedProduct ? (
              <p className="mt-2 truncate text-[12px] text-muted-foreground">
                {copy.inquirySubtitle}
              </p>
            ) : null}
          </div>
        ) : selectedProduct ? (
          <div className="flex shrink-0 items-center gap-3 border-b border-border/60 px-4 py-3">
            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
              {selectedProduct.coverImageUrl ? (
                <ListingImage
                  kind="product"
                  src={selectedProduct.coverImageUrl}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center text-muted-foreground">
                  <ImageIcon className="size-5" />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-foreground">
                {selectedProduct.title}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{copy.inquirySubtitle}</p>
            </div>
          </div>
        ) : null}

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <Textarea
            ref={descriptionRef}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={5}
            className="min-h-[7rem] resize-none rounded-xl border-border/80 bg-muted/20 text-[14px] leading-7"
            placeholder="پیام خود را بنویسید..."
          />

          <div className="mt-4 space-y-1.5">
            <label className="text-[13px] font-medium text-foreground" htmlFor="inquiry-quantity">
              {copy.quantityLabel}
            </label>
            <div className="flex items-center gap-2">
              <Input
                id="inquiry-quantity"
                inputMode="decimal"
                dir="ltr"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                placeholder="مثلاً 10"
                className="rounded-xl"
                required
              />
              {unitLabel ? (
                <span className="shrink-0 text-[12px] text-muted-foreground">{unitLabel}</span>
              ) : null}
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <SupplyDeliveryLocationField
              cityId={cityId}
              provinceId={provinceId}
              disabled={createInquiry.isPending}
              invalid={!cityId && Boolean(quantity && description.trim())}
              overlayClassName="z-[320]"
              contentClassName="z-[330]"
              onProvinceChange={setProvinceId}
              onCityChange={setCityId}
            />
          </div>

          {stack === "INPUTS" || stack === "EQUIPMENT" ? (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-foreground" htmlFor="inquiry-brand">
                  برند موردنظر
                </label>
                <Input
                  id="inquiry-brand"
                  value={brand}
                  onChange={(event) => setBrand(event.target.value)}
                  placeholder="اختیاری"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-foreground" htmlFor="inquiry-pack">
                  {stack === "EQUIPMENT" ? "مشخصات" : "بسته‌بندی"}
                </label>
                <Input
                  id="inquiry-pack"
                  value={packSize}
                  onChange={(event) => setPackSize(event.target.value)}
                  placeholder={
                    stack === "EQUIPMENT" ? "مثلاً مدل / توان" : "مثلاً کیسه ۲۵ک"
                  }
                  className="rounded-xl"
                />
              </div>
            </div>
          ) : null}

          <div className="mt-4 space-y-2">
            <p className="text-[13px] font-medium text-foreground">
              عکس نمونه{" "}
              <span className="font-normal text-muted-foreground">— اختیاری</span>
            </p>

            {attachmentPreview ? (
              <div className="relative overflow-hidden rounded-xl">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={attachmentPreview}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAttachment(null);
                    setImageError(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="absolute left-2 top-2 inline-flex size-8 items-center justify-center rounded-full bg-black/55 text-white"
                  aria-label="حذف تصویر"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={createInquiry.isPending}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDraggingImage(true);
                }}
                onDragLeave={() => setDraggingImage(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDraggingImage(false);
                  pickImage(event.dataTransfer.files?.[0]);
                }}
                className={cn(
                  "flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-primary transition hover:border-primary/50 hover:bg-primary/10 disabled:opacity-60",
                  draggingImage
                    ? "border-primary/60 bg-primary/10"
                    : "border-primary/30 bg-primary/5",
                )}
              >
                <ImagePlus className="size-6" />
                <span className="text-sm font-semibold">افزودن یا کشیدن تصویر</span>
                <span className="text-xs text-muted-foreground">
                  JPG، PNG یا WebP — حداکثر ۸ مگابایت
                </span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={createInquiry.isPending}
              onChange={(event) => {
                pickImage(event.target.files?.[0]);
                event.target.value = "";
              }}
            />

            {imageError ? (
              <p className="text-sm font-medium text-destructive">{imageError}</p>
            ) : null}
          </div>

          <label className="mt-5 flex items-start gap-2.5 text-[12px] leading-6 text-muted-foreground">
            <input
              type="checkbox"
              checked={followSupplier}
              onChange={(event) => setFollowSupplier(event.target.checked)}
              className="mt-1 size-4 shrink-0 rounded border-border"
            />
            <span>{copy.followLabel}</span>
          </label>
        </div>

        <div className="shrink-0 border-t border-border/70 bg-background px-4 py-3">
          <Button
            type="button"
            className="w-full rounded-xl py-5"
            disabled={!canSend}
            onClick={() => void handleSubmit()}
          >
            {createInquiry.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                در حال ارسال...
              </>
            ) : (
              copy.inquirySubmit
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
