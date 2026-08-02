"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Image } from "@/components/app-image";
import { ImagePlus, Trash2 } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";

import { ChipSearchMultiSelect } from "@/components/chip-search-multi-select";
import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { SearchMultiSelect } from "@/components/search-multi-select";
import { SearchSelect } from "@/components/search-select";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PriceUnit } from "@/features/businesses/types";
import {
  MARKETPLACE_DELIVERY_MODE_LABELS,
  MARKETPLACE_PRICE_PREFERENCE_LABELS,
  SUPPLIER_ROLE_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { useCatalogProducts } from "@/features/catalog/api/use-catalog-products.api";
import { ProductDatePicker } from "@/features/products/create/components/product-date-picker.view";
import { ProductPriceInput } from "@/features/products/create/components/product-price-input.view";
import { ProductWeightInput } from "@/features/products/create/components/product-weight-input.view";
import {
  ACTIVE_DAY_PRESETS,
  CUSTOM_ACTIVE_DAYS_ID,
  DELIVERY_OPTIONS,
  MAX_IMAGE_BYTES,
  PRICE_OPTIONS,
  PRODUCT_SUGGESTIONS,
  PRODUCT_TYPE_OPTIONS,
  QUANTITY_UNITS,
  TARGET_ROLE_OPTIONS,
  type SupplyRequestFormValues,
  toUniqueOptions,
} from "@/features/marketplace/components/supply-request-form.shared";
import { cn } from "@/lib/utils";

type SelectOption = { id: string; label: string };

const RequiredMark = () => (
  <span className="text-destructive" aria-hidden>
    *
  </span>
);

const RequiredFieldLabel = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center gap-1">
    {children}
    <RequiredMark />
  </span>
);

const searchSelectConfig = {
  valueField: "id" as const,
  searchFields: ["label"] as Array<keyof SelectOption>,
  getOptionLabel: (item: SelectOption) => item.label,
};

export type SupplyRequestFormFieldsProps = {
  form: UseFormReturn<SupplyRequestFormValues>;
  isPending?: boolean;
  locationLabel?: string;
  provincesLoading?: boolean;
  onOpenLocation: () => void;
  showTargetSupplierRoles?: boolean;
  compact?: boolean;
  referenceImage: File | null;
  onReferenceImageChange: (file: File | null) => void;
  customActiveDays: boolean;
  onCustomActiveDaysChange: (value: boolean) => void;
  customActiveDaysInput: string;
  onCustomActiveDaysInputChange: (value: string) => void;
};

export const SupplyRequestFormFields = ({
  form,
  isPending = false,
  locationLabel,
  provincesLoading = false,
  onOpenLocation,
  showTargetSupplierRoles = true,
  compact = false,
  referenceImage,
  onReferenceImageChange,
  customActiveDays,
  onCustomActiveDaysChange,
  customActiveDaysInput,
  onCustomActiveDaysInputChange,
}: SupplyRequestFormFieldsProps) => {
  const { data: catalogProducts = [] } = useCatalogProducts();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [draggingImage, setDraggingImage] = useState(false);

  const unit = form.watch("unit");
  const deliveryMode = form.watch("deliveryMode");
  const pricePreference = form.watch("pricePreference");
  const activeDays = form.watch("activeDays");

  const productOptions = useMemo(() => {
    const fromCatalog = catalogProducts.map((item) => item.name).filter(Boolean);
    return toUniqueOptions([...PRODUCT_SUGGESTIONS, ...fromCatalog]);
  }, [catalogProducts]);

  const productTypeOptions = useMemo(
    () => toUniqueOptions([...PRODUCT_TYPE_OPTIONS]),
    [],
  );

  const deliverySelectOptions = useMemo<SelectOption[]>(
    () =>
      DELIVERY_OPTIONS.map((id) => ({
        id,
        label: MARKETPLACE_DELIVERY_MODE_LABELS[id],
      })),
    [],
  );

  const priceSelectOptions = useMemo<SelectOption[]>(
    () =>
      PRICE_OPTIONS.map((id) => ({
        id,
        label: MARKETPLACE_PRICE_PREFERENCE_LABELS[id],
      })),
    [],
  );

  const targetRoleOptions = useMemo(
    () =>
      TARGET_ROLE_OPTIONS.map((role) => ({
        id: role,
        label: SUPPLIER_ROLE_LABELS[role],
      })),
    [],
  );

  const activeDayOptions = useMemo<SelectOption[]>(
    () => [
      ...ACTIVE_DAY_PRESETS.map((days) => ({
        id: String(days),
        label: `${days.toLocaleString("fa-IR")} روز`,
      })),
      { id: CUSTOM_ACTIVE_DAYS_ID, label: "سفارشی" },
    ],
    [],
  );

  const activeDaySelectValue = customActiveDays
    ? CUSTOM_ACTIVE_DAYS_ID
    : activeDays != null
      ? String(activeDays)
      : null;

  useEffect(() => {
    if (!referenceImage) {
      setImagePreview(null);
      return;
    }

    const nextUrl = URL.createObjectURL(referenceImage);
    setImagePreview(nextUrl);
    return () => URL.revokeObjectURL(nextUrl);
  }, [referenceImage]);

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

    onReferenceImageChange(file);
  };

  const labelClass = compact ? "text-[13px]" : undefined;
  const fieldSpacing = compact ? "space-y-3.5" : "space-y-5";

  return (
    <div className={fieldSpacing}>
      <FormField
        control={form.control}
        name="title"
        rules={{
          required: "نام محصول الزامی است",
          minLength: { value: 2, message: "حداقل ۲ کاراکتر" },
        }}
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <SearchMultiSelect
                label="نام محصول"
                required
                hint="جستجو کنید و انتخاب کنید؛ در صورت نیاز مورد جدید بسازید"
                placeholder="انتخاب محصول"
                searchPlaceholder="جستجوی محصول..."
                options={productOptions}
                value={field.value?.trim() ? [field.value.trim()] : []}
                onChange={(next) => field.onChange(next[0] ?? "")}
                allowCustom
                maxItems={1}
                disabled={isPending}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="productType"
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <SearchMultiSelect
                label="نوع محصول"
                hint="اختیاری — مثلاً صادراتی یا درجه یک"
                placeholder="انتخاب نوع محصول"
                searchPlaceholder="جستجوی نوع محصول..."
                options={productTypeOptions}
                value={field.value?.trim() ? [field.value.trim()] : []}
                onChange={(next) => field.onChange(next[0] ?? "")}
                allowCustom
                maxItems={1}
                disabled={isPending}
              />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="quantity"
        rules={{ required: "مقدار الزامی است" }}
        render={({ field }) => (
          <FormItem>
            <FormLabel className={labelClass}>
              <RequiredFieldLabel>مقدار / وزن</RequiredFieldLabel>
            </FormLabel>
            <FormControl>
              <ProductWeightInput
                value={field.value}
                unit={unit}
                units={QUANTITY_UNITS}
                disabled={isPending}
                hint="مقدار مورد نیاز برای تأمین"
                onUnitChange={(nextUnit) =>
                  form.setValue("unit", nextUnit as PriceUnit, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                onValueChange={field.onChange}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormItem>
        <MobileSearchPickerRow
          label="محل تحویل"
          required
          value={locationLabel}
          placeholder="انتخاب استان و شهر"
          isLoading={provincesLoading}
          onClick={onOpenLocation}
        />
        {form.formState.errors.cityId?.message ? (
          <p className="text-sm font-medium text-destructive">
            {form.formState.errors.cityId.message}
          </p>
        ) : null}
      </FormItem>

      <div className="space-y-2">
        <SearchSelect
          label="زمان تحویل"
          placeholder="انتخاب زمان تحویل"
          searchPlaceholder="جستجوی زمان تحویل..."
          data={deliverySelectOptions}
          value={deliveryMode}
          disabled={isPending}
          config={searchSelectConfig}
          onChange={(value) => {
            if (!value) return;
            form.setValue("deliveryMode", value as SupplyRequestFormValues["deliveryMode"], {
              shouldValidate: true,
            });
            if (value !== "EXACT_DATE") {
              form.setValue("deadlineAt", "");
              form.clearErrors("deadlineAt");
            }
          }}
        />
        {deliveryMode === "EXACT_DATE" ? (
          <FormField
            control={form.control}
            name="deadlineAt"
            rules={{ required: "تاریخ تحویل را مشخص کنید" }}
            render={({ field }) => (
              <FormItem>
                <div className="space-y-1.5">
                  <FormLabel className={labelClass}>
                    <RequiredFieldLabel>تاریخ تحویل</RequiredFieldLabel>
                  </FormLabel>
                  <ProductDatePicker
                    value={field.value || undefined}
                    disabled={isPending}
                    minYearOffset={0}
                    maxYearOffset={2}
                    onChange={(iso) => {
                      field.onChange(iso);
                      form.clearErrors("deadlineAt");
                    }}
                    onClear={() => field.onChange("")}
                  />
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}
      </div>

      <FormField
        control={form.control}
        name="description"
        rules={{
          required: "توضیحات الزامی است",
          minLength: { value: 10, message: "حداقل ۱۰ کاراکتر" },
        }}
        render={({ field }) => (
          <FormItem>
            <FormLabel className={labelClass}>
              <RequiredFieldLabel>توضیحات</RequiredFieldLabel>
            </FormLabel>
            <FormControl>
              <Textarea
                {...field}
                rows={compact ? 4 : 5}
                disabled={isPending}
                placeholder="نوع بسته‌بندی، کیفیت، اندازه، شرایط بارگیری، شرایط پرداخت و هر توضیح دیگری..."
                className="resize-none"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="space-y-2">
        <FormLabel className={labelClass}>
          عکس نمونه{" "}
          <span className="font-normal text-muted-foreground">— اختیاری</span>
        </FormLabel>

        {imagePreview ? (
          <div className="relative overflow-hidden rounded-xl">
            <div className="relative aspect-[4/3] w-full max-w-xs">
              <Image src={imagePreview} alt="" fill unoptimized className="object-cover" />
            </div>
            <button
              type="button"
              onClick={() => {
                onReferenceImageChange(null);
                setImageError(null);
                if (imageInputRef.current) imageInputRef.current.value = "";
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
            disabled={isPending}
            onClick={() => imageInputRef.current?.click()}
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
            <span className="text-xs text-muted-foreground">JPG، PNG یا WebP — حداکثر ۸ مگابایت</span>
          </button>
        )}

        <input
          ref={imageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          disabled={isPending}
          onChange={(event) => {
            pickImage(event.target.files?.[0]);
            event.target.value = "";
          }}
        />

        {imageError ? (
          <p className="text-sm font-medium text-destructive">{imageError}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <SearchSelect
          label="قیمت"
          placeholder="انتخاب وضعیت قیمت"
          searchPlaceholder="جستجوی وضعیت قیمت..."
          data={priceSelectOptions}
          value={pricePreference}
          disabled={isPending}
          config={searchSelectConfig}
          onChange={(value) => {
            if (!value) return;
            form.setValue("pricePreference", value as SupplyRequestFormValues["pricePreference"], {
              shouldValidate: true,
            });
            if (value !== "HAS_PRICE") {
              form.setValue("budgetPrice", undefined);
              form.clearErrors("budgetPrice");
            }
          }}
        />
        {pricePreference === "HAS_PRICE" ? (
          <FormField
            control={form.control}
            name="budgetPrice"
            rules={{ required: "قیمت پیشنهادی را وارد کنید" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  <RequiredFieldLabel>قیمت پیشنهادی</RequiredFieldLabel>
                </FormLabel>
                <FormControl>
                  <ProductPriceInput
                    value={field.value}
                    disabled={isPending}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}
      </div>

      {showTargetSupplierRoles ? (
        <FormField
          control={form.control}
          name="targetSupplierRoles"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <ChipSearchMultiSelect
                  label="تأمین‌کنندگان هدف"
                  hint="مشخص کنید چه نوع تأمین‌کننده‌هایی پیشنهاد بدهند"
                  placeholder="انتخاب تأمین‌کنندگان هدف"
                  options={targetRoleOptions}
                  value={field.value}
                  onChange={(next) => field.onChange(next as SupplyRequestFormValues["targetSupplierRoles"])}
                  disabled={isPending}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ) : null}

      <div className="space-y-2">
        <SearchSelect
          label="مدت فعال بودن درخواست"
          placeholder="انتخاب مدت فعال بودن"
          searchPlaceholder="جستجوی مدت..."
          data={activeDayOptions}
          value={activeDaySelectValue}
          disabled={isPending}
          config={searchSelectConfig}
          onChange={(value) => {
            if (!value) return;
            if (value === CUSTOM_ACTIVE_DAYS_ID) {
              onCustomActiveDaysChange(true);
              onCustomActiveDaysInputChange(
                customActiveDaysInput ||
                  (activeDays != null &&
                  !ACTIVE_DAY_PRESETS.includes(
                    activeDays as (typeof ACTIVE_DAY_PRESETS)[number],
                  )
                    ? String(activeDays)
                    : ""),
              );
              form.setValue("activeDays", undefined, { shouldValidate: true });
              return;
            }

            onCustomActiveDaysChange(false);
            onCustomActiveDaysInputChange("");
            form.setValue("activeDays", Number(value), { shouldValidate: true });
            form.clearErrors("activeDays");
          }}
        />
        {!customActiveDays && form.formState.errors.activeDays?.message ? (
          <p className="text-sm font-medium text-destructive">
            {form.formState.errors.activeDays.message}
          </p>
        ) : null}
        {customActiveDays ? (
          <FormItem>
            <FormLabel className={labelClass}>
              <RequiredFieldLabel>تعداد روز</RequiredFieldLabel>
            </FormLabel>
            <FormControl>
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                max={90}
                placeholder="مثلاً ۱۰"
                dir="ltr"
                value={customActiveDaysInput}
                disabled={isPending}
                onChange={(event) => {
                  const next = event.target.value;
                  onCustomActiveDaysInputChange(next);
                  const days = Number(next);
                  if (Number.isInteger(days) && days >= 1 && days <= 90) {
                    form.setValue("activeDays", days, { shouldValidate: true });
                    form.clearErrors("activeDays");
                  }
                }}
              />
            </FormControl>
            <p className="text-xs text-muted-foreground">بین ۱ تا ۹۰ روز</p>
            {form.formState.errors.activeDays?.message ? (
              <p className="text-sm font-medium text-destructive">
                {form.formState.errors.activeDays.message}
              </p>
            ) : null}
          </FormItem>
        ) : null}
      </div>
    </div>
  );
};

export const useSupplyRequestFormExtras = () => {
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [customActiveDays, setCustomActiveDays] = useState(false);
  const [customActiveDaysInput, setCustomActiveDaysInput] = useState("");

  const resetExtras = () => {
    setReferenceImage(null);
    setCustomActiveDays(false);
    setCustomActiveDaysInput("");
  };

  return {
    referenceImage,
    setReferenceImage,
    customActiveDays,
    setCustomActiveDays,
    customActiveDaysInput,
    setCustomActiveDaysInput,
    resetExtras,
  };
};
