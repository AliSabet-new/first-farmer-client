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
import { formatMarketplaceQuantity, toQuantityNumber } from "@/features/marketplace/marketplace-request.utils";
import { cn } from "@/lib/utils";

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
  const defaultUnit =
    unit && unitOptions.some((option) => option.id === unit)
      ? unit
      : unitOptions[0]!.id;

  const [businessId, setBusinessId] = useState(businesses[0]?.id ?? 0);
  const [price, setPrice] = useState("");
  const [priceUnit, setPriceUnit] = useState<PriceUnit>(defaultUnit);
  const [message, setMessage] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("");
  const [availableQty, setAvailableQty] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxQty = toQuantityNumber(remainingQuantity);
  const unitLabel = unit ? PRICE_UNIT_LABELS[unit] : "";
  const priceUnitLabel = PRICE_UNIT_LABELS[priceUnit] ?? priceUnit;
  const remainingLabel =
    maxQty > 0
      ? formatMarketplaceQuantity(maxQty, isPriceInquiry ? undefined : unitLabel || undefined)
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
    setPriceUnit(defaultUnit);
    if (maxQty > 0) setAvailableQty(String(maxQty));
    setImages([]);
  }, [open, businesses, maxQty, defaultUnit]);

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
    const qty = Number(availableQty);
    if (!price || !businessId) return;
    if (!isPriceInquiry && (!Number.isFinite(qty) || qty <= 0)) return;
    if (!isPriceInquiry && maxQty > 0 && qty > maxQty) return;

    createProposal(
      {
        requestId,
        businessId,
        price: Number(price),
        unit: priceUnit,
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
          setPrice("");
          setMessage("");
          setDeliveryDays("");
          setAvailableQty("");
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

            <Field
              label="قیمت پیشنهادی"
              hint={`به ازای هر ${priceUnitLabel} (تومان)`}
            >
              <div className="flex gap-2">
                <Input
                  className="min-w-0 flex-1 rounded-xl"
                  type="number"
                  dir="ltr"
                  inputMode="decimal"
                  placeholder="مثلاً 850000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
                <select
                  className="w-[7.75rem] shrink-0 rounded-xl border border-border bg-background px-2 py-2 text-sm"
                  value={priceUnit}
                  onChange={(e) => setPriceUnit(e.target.value as PriceUnit)}
                  aria-label="واحد قیمت"
                >
                  {unitOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      / {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </Field>

            {isPriceInquiry ? null : (
              <Field
                label="مقدار قابل تأمین"
                hint={
                  remainingLabel
                    ? `حداکثر ${remainingLabel} — می‌توانید بخشی از مقدار را پیشنهاد دهید`
                    : unitLabel
                      ? `واحد: ${unitLabel}`
                      : undefined
                }
              >
                <div className="relative">
                  <Input
                    className="rounded-xl pe-16"
                    type="number"
                    dir="ltr"
                    min={0}
                    max={maxQty > 0 ? maxQty : undefined}
                    value={availableQty}
                    onChange={(e) => setAvailableQty(e.target.value)}
                    required
                  />
                  {unitLabel ? (
                    <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[12px] text-muted-foreground">
                      {unitLabel}
                    </span>
                  ) : null}
                </div>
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
                isPending || !businessId || !price || (!isPriceInquiry && !availableQty)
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
