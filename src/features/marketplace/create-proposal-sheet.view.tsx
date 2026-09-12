"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImageIcon, Loader2, X } from "lucide-react";

import { ChipSearchMultiSelect } from "@/components/chip-search-multi-select";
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
import type { PriceUnit, SupplyDeliveryKind } from "@/features/businesses/types";
import {
  PRICE_UNIT_LABELS,
  SUPPLIER_APPLICATION_CATEGORY_LABELS,
  SUPPLY_DELIVERY_KIND_LABELS,
  SUPPLY_DELIVERY_KINDS,
  resolveBusinessServiceCategory,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { useCreateProposal, type SupplyStack } from "@/features/marketplace/api/use-marketplace.api";
import {
  EQUIPMENT_QUANTITY_UNITS,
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

const DELIVERY_KIND_OPTIONS = SUPPLY_DELIVERY_KINDS.map((id) => ({
  id,
  label: SUPPLY_DELIVERY_KIND_LABELS[id],
}));

type CreateProposalBusiness = Parameters<typeof resolveBusinessServiceCategory>[0] & {
  id: number;
  name?: string | null;
  status?: string;
};

type CreateProposalSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: number;
  requestTitle: string;
  businesses: CreateProposalBusiness[];
  remainingQuantity?: number | string | null;
  unit?: PriceUnit | null;
  supplierProductId?: number | null;
  isPriceInquiry?: boolean;
  stack?: SupplyStack;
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
  const unitOptions =
    stack === "INPUTS"
      ? INPUTS_QUANTITY_UNITS
      : stack === "EQUIPMENT"
        ? EQUIPMENT_QUANTITY_UNITS
        : QUANTITY_UNITS;
  const defaultUnit =
    unit && unitOptions.some((option) => option.id === unit)
      ? unit
      : unitOptions[0]!.id;
  const requestUnit =
    unit && unitOptions.some((option) => option.id === unit) ? unit : defaultUnit;

  const [businessId, setBusinessId] = useState(businesses[0]?.id ?? 0);
  const [price, setPrice] = useState<number | undefined>();
  /** Price-per-unit sent as bid `unit` — independent from request / qty unit. */
  const [priceUnit, setPriceUnit] = useState<PriceUnit>(defaultUnit);
  /** Quantity entry unit — converted to request unit before submit for remaining checks. */
  const [qtyUnit, setQtyUnit] = useState<PriceUnit>(defaultUnit);
  const [message, setMessage] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("");
  const [deliveryKind, setDeliveryKind] = useState<SupplyDeliveryKind | null>(
    null,
  );
  const [availableQty, setAvailableQty] = useState<number | undefined>();
  const [images, setImages] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxQty = toQuantityNumber(remainingQuantity);
  const requestUnitLabel = PRICE_UNIT_LABELS[requestUnit] || undefined;
  const remainingLabel =
    maxQty > 0
      ? formatMarketplaceQuantity(maxQty, isPriceInquiry ? undefined : requestUnitLabel)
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
    setQtyUnit(defaultUnit);
    setPrice(undefined);
    setAvailableQty(maxQty > 0 ? maxQty : undefined);
    setDeliveryKind(null);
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
    const qtyEntered = availableQty ?? 0;
    if (!price || !businessId || !deliveryKind) return;
    if (!isPriceInquiry && (!Number.isFinite(qtyEntered) || qtyEntered <= 0)) return;

    // Remaining qty is tracked in the request unit; convert when units differ.
    const qtyInRequestUnit = isPriceInquiry
      ? qtyEntered
      : convertQuantity(qtyEntered, qtyUnit, requestUnit);
    if (!isPriceInquiry && qtyInRequestUnit == null) {
      toast.error("واحد مقدار با واحد درخواست سازگار نیست. واحد مقدار را تغییر دهید.");
      return;
    }
    const qty = isPriceInquiry ? qtyEntered : (qtyInRequestUnit as number);
    if (!isPriceInquiry && maxQty > 0 && qty > maxQty) {
      toast.error(`مقدار نباید از باقی‌مانده درخواست (${remainingLabel}) بیشتر باشد.`);
      return;
    }

    createProposal(
      {
        requestId,
        businessId,
        price,
        unit: priceUnit,
        message: message.trim() || undefined,
        deliveryDays: deliveryDays ? Number(deliveryDays) : undefined,
        deliveryKind,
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
          setDeliveryKind(null);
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
        <SheetHeader className="shrink-0 space-y-0 border-b border-slate-100 px-5 pb-3 pt-3 text-right">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <ImageIcon className="size-4" aria-hidden />
              </div>
              <div className="min-w-0">
                <SheetTitle className="text-sm font-bold text-slate-900">
                  {isPriceInquiry
                    ? "فرم پاسخ استعلام قیمت"
                    : "فرم ثبت پیشنهاد تأمین"}
                </SheetTitle>
                <SheetDescription className="truncate text-[11px] text-slate-500">
                  {requestTitle}
                  {remainingLabel && !isPriceInquiry
                    ? ` (سقف مجاز: ${remainingLabel})`
                    : ""}
                </SheetDescription>
              </div>
            </div>
          </div>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
          dir="rtl"
        >
          <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-5 pb-4 pt-4">
            {businesses.length > 1 ? (
              <Field label="از طرف کدام کسب‌وکار؟">
                <select
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-800 outline-none transition focus:border-emerald-600 focus:bg-white"
                  value={businessId}
                  onChange={(e) => setBusinessId(Number(e.target.value))}
                  required
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name?.trim() || `کسب‌وکار ${b.id.toLocaleString("fa-IR")}`} ·{" "}
                      {SUPPLIER_APPLICATION_CATEGORY_LABELS[resolveBusinessServiceCategory(b)]}
                    </option>
                  ))}
                </select>
              </Field>
            ) : null}

            {isPriceInquiry ? null : (
              <Field
                label={`مقدار پیشنهادی تأمین${requestUnitLabel ? ` (${requestUnitLabel})` : ""}`}
              >
                <div className="mb-1 flex items-center justify-between">
                  {remainingLabel ? (
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      حداکثر {remainingLabel}
                    </span>
                  ) : (
                    <span />
                  )}
                </div>
                <ProductWeightInput
                  value={availableQty}
                  unit={qtyUnit}
                  units={unitOptions}
                  disabled={isPending}
                  hint="مقدار قابل عرضه برای این پیشنهاد"
                  onValueChange={setAvailableQty}
                  onUnitChange={(nextUnit) => setQtyUnit(nextUnit as PriceUnit)}
                />
              </Field>
            )}

            <Field label={`قیمت پیشنهادی هر ${requestUnitLabel || "واحد"} (تومان)`}>
              <ProductPriceUnitInput
                value={price}
                unit={priceUnit}
                units={unitOptions}
                disabled={isPending}
                hint="قیمت به تومان برای هر واحد انتخاب‌شده"
                onValueChange={setPrice}
                onUnitChange={(nextUnit) => setPriceUnit(nextUnit as PriceUnit)}
              />
            </Field>

            <ChipSearchMultiSelect
              label="نوع تحویل"
              required
              placeholder="انتخاب نوع تحویل"
              hint="نحوه ارسال یا تحویل کالا را انتخاب کنید"
              options={DELIVERY_KIND_OPTIONS}
              value={deliveryKind ? [deliveryKind] : []}
              onChange={(next) =>
                setDeliveryKind((next[0] as SupplyDeliveryKind | undefined) ?? null)
              }
              disabled={isPending}
              maxItems={1}
              resolveLabel={(id) =>
                SUPPLY_DELIVERY_KIND_LABELS[id as SupplyDeliveryKind]
              }
              overlayClassName="z-[320]"
              contentClassName="z-[330]"
            />

            <Field label="زمان تحویل بار" hint="تعداد روز تا آماده‌سازی / تحویل (اختیاری)">
              <Input
                className="rounded-xl border-slate-300 bg-slate-50 font-medium focus:border-emerald-600 focus:bg-white"
                type="number"
                dir="ltr"
                min={0}
                max={365}
                placeholder="مثلاً ۳"
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(e.target.value)}
              />
            </Field>

            <Field
              label="توضیحات و مشخصات برند تأمینی (اختیاری)"
              hint="شرایط، کیفیت، بسته‌بندی یا نکات مهم"
            >
              <Textarea
                className="min-h-20 resize-none rounded-xl border-slate-300 bg-slate-50 text-xs focus:border-emerald-600 focus:bg-white"
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="مثلاً: برند درجه یک صادراتی با ضمانت کتبی مقاومت در برابر آفتاب..."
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

          <div className="shrink-0 border-t border-slate-100 bg-white px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-2">
              <Button
                type="submit"
                className="h-11 flex-1 rounded-xl bg-emerald-600 text-sm font-bold hover:bg-emerald-700"
                disabled={
                  isPending ||
                  !businessId ||
                  !price ||
                  !deliveryKind ||
                  (!isPriceInquiry && !(availableQty && availableQty > 0))
                }
              >
                {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                {isPriceInquiry ? "ارسال قطعی پاسخ" : "ارسال قطعی پیشنهاد تأمین"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="h-11 w-24 rounded-xl bg-slate-100 text-xs font-medium text-slate-700 hover:bg-slate-200"
                disabled={isPending}
                onClick={() => onOpenChange(false)}
              >
                انصراف
              </Button>
            </div>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
};

const Field = ({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) => (
  <div>
    <label className="text-[13px] font-semibold text-foreground">
      {label}
      {required ? <span className="mr-1 text-destructive">*</span> : null}
    </label>
    {hint ? <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{hint}</p> : null}
    <div className="mt-1.5">{children}</div>
  </div>
);

/** Convert mass-compatible units; identical units pass through; otherwise null. */
const KG_FACTOR: Partial<Record<PriceUnit, number>> = {
  KG: 1,
  TON: 1000,
};

const convertQuantity = (
  amount: number,
  from: PriceUnit,
  to: PriceUnit,
): number | null => {
  if (from === to) return amount;
  const fromFactor = KG_FACTOR[from];
  const toFactor = KG_FACTOR[to];
  if (fromFactor == null || toFactor == null) return null;
  return (amount * fromFactor) / toFactor;
};
