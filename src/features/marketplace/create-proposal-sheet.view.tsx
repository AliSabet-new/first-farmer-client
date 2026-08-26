"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImageIcon, Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { BusinessProfile, PriceUnit } from "@/features/businesses/types";
import {
  PRICE_UNIT_LABELS,
  SUPPLIER_APPLICATION_CATEGORY_LABELS,
  resolveBusinessServiceCategory,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { useCreateProposal } from "@/features/marketplace/api/use-marketplace.api";
import {
  INPUTS_QUANTITY_UNITS,
  QUANTITY_UNITS,
} from "@/features/marketplace/components/supply-request-form.shared";
import {
  formatMarketplaceQuantity,
  toQuantityNumber,
} from "@/features/marketplace/marketplace-request.utils";
import { ProductPriceUnitInput } from "@/features/products/create/components/product-price-unit-input.view";
import { ProductWeightInput } from "@/features/products/create/components/product-weight-input.view";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const MAX_IMAGES = 5;

type CreateProposalSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: number;
  requestTitle: string;
  businesses: BusinessProfile[];
  remainingQuantity?: number | string | null;
  unit?: PriceUnit | null;
  supplierProductId?: number | null;
  isPriceInquiry?: boolean;
  stack?: "PRODUCT" | "INPUTS";
};

export const CreateProposalSheet = ({
  open,
  onOpenChange,
  requestId,
  requestTitle,
  businesses,
  remainingQuantity,
  unit,
  supplierProductId,
  isPriceInquiry = false,
  stack = "PRODUCT",
}: CreateProposalSheetProps) => {
  const { mutate: createProposal, isPending } = useCreateProposal(stack);
  const unitOptions = stack === "INPUTS" ? INPUTS_QUANTITY_UNITS : QUANTITY_UNITS;
  const requestUnit =
    unit && unitOptions.some((option) => option.id === unit)
      ? unit
      : unitOptions[0]!.id;
  /** Bid unit must match request unit — only expose that option. */
  const lockedUnits = useMemo(
    () => unitOptions.filter((option) => option.id === requestUnit),
    [unitOptions, requestUnit],
  );

  const [businessId, setBusinessId] = useState(businesses[0]?.id ?? 0);
  const [price, setPrice] = useState<number | undefined>();
  const [message, setMessage] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("");
  const [availableQty, setAvailableQty] = useState<number | undefined>();
  const [images, setImages] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxQty = toQuantityNumber(remainingQuantity);
  const unitLabel = PRICE_UNIT_LABELS[requestUnit] || undefined;
  const remainingLabel =
    maxQty > 0
      ? formatMarketplaceQuantity(maxQty, isPriceInquiry ? undefined : unitLabel)
      : null;

  const previews = useMemo(
    () => images.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [images],
  );

  useEffect(() => {
    return () => {
      previews.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [previews]);

  useEffect(() => {
    if (!open) return;
    setBusinessId(businesses[0]?.id ?? 0);
    setPrice(undefined);
    setAvailableQty(maxQty > 0 ? maxQty : undefined);
    setImages([]);
  }, [open, businesses, maxQty]);

  const addImages = (fileList: FileList | null) => {
    if (!fileList?.length) return;
    const next = [...images];
    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith("image/")) continue;
      if (next.length >= MAX_IMAGES) break;
      next.push(file);
    }
    setImages(next);
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = availableQty ?? 0;
    if (!price || !businessId) return;
    if (!isPriceInquiry && (!Number.isFinite(qty) || qty <= 0)) return;

    if (!isPriceInquiry && maxQty > 0 && qty > maxQty) {
      toast.error(`مقدار نباید از باقی‌مانده درخواست (${remainingLabel}) بیشتر باشد.`);
      return;
    }

    createProposal(
      {
        requestId,
        businessId,
        price,
        unit: requestUnit,
        message: message.trim() || undefined,
        deliveryDays: deliveryDays ? Number(deliveryDays) : undefined,
        availableQty: Number.isFinite(qty) && qty > 0 ? qty : undefined,
        listingId: supplierProductId ?? undefined,
        images,
        stack,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          setPrice(undefined);
          setMessage("");
          setDeliveryDays("");
          setAvailableQty(undefined);
          setImages([]);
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
        className="z-[310] mx-auto flex max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-0 pt-2"
        onOpenAutoFocus={
          isPriceInquiry
            ? (event) => {
                event.preventDefault();
              }
            : undefined
        }
      >
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
        <SheetHeader className="shrink-0 space-y-1 px-5 pb-3 pt-3 text-right">
          <SheetTitle className="text-[15px] font-bold">
            {isPriceInquiry ? "پاسخ استعلام قیمت" : "ثبت پیشنهاد تأمین"}
          </SheetTitle>
          <SheetDescription className="text-[12px] leading-5 text-muted-foreground">
            {requestTitle}
            {remainingLabel ? ` · باقی‌مانده ${remainingLabel}` : ""}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
          dir="rtl"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pb-4">
            {businesses.length > 1 ? (
              <Field label="از طرف کدام کسب‌وکار؟">
                <select
                  className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
                  value={businessId}
                  onChange={(e) => setBusinessId(Number(e.target.value))}
                  required
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ·{" "}
                      {SUPPLIER_APPLICATION_CATEGORY_LABELS[resolveBusinessServiceCategory(b)]}
                    </option>
                  ))}
                </select>
              </Field>
            ) : null}

            <Field label="قیمت پیشنهادی">
              <ProductPriceUnitInput
                value={price}
                unit={requestUnit}
                units={lockedUnits}
                disabled={isPending}
                hint={
                  unitLabel
                    ? `قیمت به تومان برای هر ${unitLabel}`
                    : "قیمت به تومان برای هر واحد درخواست"
                }
                onValueChange={setPrice}
                onUnitChange={() => undefined}
              />
            </Field>

            {isPriceInquiry ? null : (
              <Field
                label="مقدار قابل تأمین"
                hint={
                  remainingLabel
                    ? `حداکثر ${remainingLabel} — می‌توانید بخشی از مقدار را پیشنهاد دهید`
                    : undefined
                }
              >
                <ProductWeightInput
                  value={availableQty}
                  unit={requestUnit}
                  units={lockedUnits}
                  disabled={isPending}
                  hint={
                    unitLabel
                      ? `مقدار قابل عرضه بر حسب ${unitLabel}`
                      : "مقدار قابل عرضه برای این پیشنهاد"
                  }
                  onValueChange={setAvailableQty}
                  onUnitChange={() => undefined}
                />
              </Field>
            )}

            <Field label="زمان تحویل" hint="تعداد روز تا آماده‌سازی / تحویل (اختیاری)">
              <Input
                className="rounded-xl"
                type="number"
                dir="ltr"
                min={0}
                max={365}
                placeholder="مثلاً ۷"
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(e.target.value)}
              />
            </Field>

            <Field label="توضیحات" hint="شرایط، کیفیت، بسته‌بندی یا نکات مهم">
              <Textarea
                className="min-h-24 resize-none rounded-xl"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="مثلاً محصول درجه یک، بسته‌بندی کارتنی، تحویل درب انبار..."
              />
            </Field>

            <Field
              label="تصاویر پیشنهاد"
              hint={`تا ${MAX_IMAGES.toLocaleString("fa-IR")} تصویر — اختیاری اما برای خریدار مفید است`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => {
                  addImages(e.target.files);
                  e.target.value = "";
                }}
              />
              <div className="flex flex-wrap gap-2">
                {previews.map((item, index) => (
                  <div
                    key={`${item.file.name}-${index}`}
                    className="relative size-20 overflow-hidden rounded-xl bg-muted ring-1 ring-black/5"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt="" className="size-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute end-1 top-1 flex size-6 items-center justify-center rounded-full bg-black/55 text-white"
                      aria-label="حذف تصویر"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
                {images.length < MAX_IMAGES ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "flex size-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-muted/40 text-muted-foreground transition hover:bg-muted/70",
                    )}
                  >
                    <ImageIcon className="size-5" />
                    <span className="text-[10px] font-medium">افزودن</span>
                  </button>
                ) : null}
              </div>
            </Field>
          </div>

          <div className="shrink-0 border-t border-border/70 bg-background px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <Button
              type="submit"
              className="h-11 w-full rounded-xl text-[14px] font-bold"
              disabled={
                isPending ||
                !businessId ||
                !price ||
                (!isPriceInquiry && !(availableQty && availableQty > 0))
              }
            >
              {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              {isPriceInquiry ? "ارسال پاسخ" : "ارسال پیشنهاد"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
};

const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  <div>
    <label className="text-[13px] font-semibold text-foreground">{label}</label>
    {hint ? <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{hint}</p> : null}
    <div className="mt-1.5">{children}</div>
  </div>
);
