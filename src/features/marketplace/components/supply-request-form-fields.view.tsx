"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Image } from "@/components/app-image";
import { ImagePlus, Trash2 } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { useWatch } from "react-hook-form";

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
import type { SupplyStack } from "@/features/marketplace/api/use-marketplace.api";
import { SupplyDeliveryLocationField } from "@/features/marketplace/components/supply-delivery-location-field.view";
import { ProductWeightInput } from "@/features/products/create/components/product-weight-input.view";
import {
  ACTIVE_DAY_PRESETS,
  CUSTOM_ACTIVE_DAYS_ID,
  INPUTS_QUANTITY_UNITS,
  EQUIPMENT_QUANTITY_UNITS,
  MAX_IMAGE_BYTES,
  QUANTITY_UNITS,
  supplyRequestCopy,
  type SupplyRequestFormValues,
} from "@/features/marketplace/components/supply-request-form.shared";
import {
  EQUIPMENT_ACTIVITY_CATEGORIES,
  EQUIPMENT_ACTIVITY_CATEGORY_GROUPS,
  EQUIPMENT_ACTIVITY_CATEGORY_LABELS,
} from "@/features/suppliers/apply/supplier-apply.constants";
import { ChipSearchMultiSelect } from "@/components/chip-search-multi-select/chip-search-multi-select.view";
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
  stack?: SupplyStack;
  isPending?: boolean;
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
  stack = "PRODUCT",
  isPending = false,
  compact = false,
  referenceImage,
  onReferenceImageChange,
  customActiveDays,
  onCustomActiveDaysChange,
  customActiveDaysInput,
  onCustomActiveDaysInputChange,
}: SupplyRequestFormFieldsProps) => {
  const copy = supplyRequestCopy(stack);
  const quantityUnits =
    stack === "INPUTS"
      ? INPUTS_QUANTITY_UNITS
      : stack === "EQUIPMENT"
        ? EQUIPMENT_QUANTITY_UNITS
        : QUANTITY_UNITS;
  const equipmentCategoryGroups = useMemo(
    () =>
      EQUIPMENT_ACTIVITY_CATEGORY_GROUPS.map((group) => ({
        title: group.title,
        options: group.categories.map((id) => ({
          id,
          label: EQUIPMENT_ACTIVITY_CATEGORY_LABELS[id],
        })),
      })),
    [],
  );
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [draggingImage, setDraggingImage] = useState(false);

  const imagePreview = useMemo(
    () => (referenceImage ? URL.createObjectURL(referenceImage) : null),
    [referenceImage],
  );

  useEffect(() => {
    if (!imagePreview?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const unit = useWatch({ control: form.control, name: "unit" });
  const activeDays = useWatch({ control: form.control, name: "activeDays" });
  const cityId = useWatch({ control: form.control, name: "cityId" });
  const provinceId = useWatch({ control: form.control, name: "provinceId" });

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
          required: copy.titleRequired,
          minLength: { value: 3, message: "حداقل ۳ کاراکتر" },
        }}
        render={({ field }) => (
          <FormItem>
            <FormLabel className={labelClass}>
              <RequiredFieldLabel>{copy.titleLabel}</RequiredFieldLabel>
            </FormLabel>
            <FormControl>
              <Input
                {...field}
                disabled={isPending}
                placeholder={copy.titlePlaceholder}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {stack === "INPUTS" ? (
        <div className="grid grid-cols-2 gap-2">
          <FormField
            control={form.control}
            name="brand"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  برند{" "}
                  <span className="font-normal text-muted-foreground">
                    — اختیاری
                  </span>
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={isPending}
                    placeholder="مثلاً شرکت سازنده"
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="packSize"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  بسته‌بندی{" "}
                  <span className="font-normal text-muted-foreground">
                    — اختیاری
                  </span>
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={isPending}
                    placeholder="مثلاً کیسه ۲۵ کیلویی"
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      ) : stack === "EQUIPMENT" ? (
        <>
          <FormField
            control={form.control}
            name="productType"
            rules={{ required: "انتخاب دسته تجهیزات الزامی است" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  <RequiredFieldLabel>{copy.varietyLabel}</RequiredFieldLabel>
                </FormLabel>
                <FormControl>
                  <ChipSearchMultiSelect
                    placeholder={copy.varietyPlaceholder}
                    groups={equipmentCategoryGroups}
                    value={field.value ? [field.value] : []}
                    onChange={(next) => field.onChange(next[0] ?? "")}
                    disabled={isPending}
                    maxItems={1}
                    resolveLabel={(id) =>
                      EQUIPMENT_ACTIVITY_CATEGORY_LABELS[
                        id as (typeof EQUIPMENT_ACTIVITY_CATEGORIES)[number]
                      ] ?? id
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-2">
            <FormField
              control={form.control}
              name="brand"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={labelClass}>
                    برند{" "}
                    <span className="font-normal text-muted-foreground">
                      — اختیاری
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={isPending}
                      placeholder="مثلاً جان دیر"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="packSize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={labelClass}>
                    مدل / مشخصات{" "}
                    <span className="font-normal text-muted-foreground">
                      — اختیاری
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={isPending}
                      placeholder="مثلاً ۵ اینچ، ۹۰ اسب"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </>
      ) : (
        <FormField
          control={form.control}
          name="productType"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>
                {copy.varietyLabel}{" "}
                <span className="font-normal text-muted-foreground">
                  — اختیاری
                </span>
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  disabled={isPending}
                  placeholder={copy.varietyPlaceholder}
                />
              </FormControl>
            </FormItem>
          )}
        />
      )}

      <FormField
        control={form.control}
        name="cityId"
        rules={{ required: "انتخاب محل تحویل الزامی است" }}
        render={() => (
          <FormItem>
            <FormLabel className={labelClass}>
              <RequiredFieldLabel>محل تحویل</RequiredFieldLabel>
            </FormLabel>
            <SupplyDeliveryLocationField
              cityId={cityId}
              provinceId={provinceId}
              disabled={isPending}
              onProvinceChange={(nextProvinceId) => {
                form.setValue("provinceId", nextProvinceId, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
              onCityChange={(nextCityId) => {
                form.setValue("cityId", nextCityId, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
            />
            <FormMessage />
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
              <RequiredFieldLabel>{copy.quantityLabel}</RequiredFieldLabel>
            </FormLabel>
            <FormControl>
              <ProductWeightInput
                value={field.value}
                unit={unit}
                units={quantityUnits}
                disabled={isPending}
                hint={copy.quantityHint}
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
                placeholder={copy.descriptionPlaceholder}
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
              <Image
                src={imagePreview}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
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
            <span className="text-xs text-muted-foreground">
              JPG، PNG یا WebP — حداکثر ۸ مگابایت
            </span>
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
        <FormLabel className={labelClass}>
          <RequiredFieldLabel>مدت اعتبار درخواست</RequiredFieldLabel>
        </FormLabel>
        <SearchSelect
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
              form.setValue("activeDays", undefined, {
                shouldDirty: true,
                shouldValidate: true,
              });
              return;
            }

            onCustomActiveDaysChange(false);
            onCustomActiveDaysInputChange("");
            form.setValue("activeDays", Number(value), {
              shouldDirty: true,
              shouldValidate: true,
            });
            form.clearErrors("activeDays");
          }}
        />
        <div className="text-xs text-muted-foreground">
          {copy.activeDaysHint}
        </div>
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
                    form.setValue("activeDays", days, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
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
