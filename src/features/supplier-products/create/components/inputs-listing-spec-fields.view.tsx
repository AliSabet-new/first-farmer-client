"use client";

import { useMemo } from "react";
import type { Control } from "react-hook-form";

import { ChipSearchMultiSelect } from "@/components/chip-search-multi-select/chip-search-multi-select.view";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  INPUTS_ACTIVITY_CATEGORIES,
  INPUTS_ACTIVITY_CATEGORY_LABELS,
  LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS,
} from "@/features/suppliers/apply/supplier-apply.constants";
import {
  INPUTS_ORIGIN_TYPE_OPTIONS,
  INPUTS_SPEC_FIELD_META,
  INPUTS_SPEC_KEYS,
  LEGACY_INPUTS_SPEC_KEYS,
  type CreateSupplierProductFormValues,
} from "@/features/supplier-products/create/api/create-supplier-product.schema";

const selectClassName =
  "flex h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

type InputsListingSpecFieldsProps = {
  control: Control<CreateSupplierProductFormValues>;
  activityCategory?: CreateSupplierProductFormValues["activityCategory"];
  disabled?: boolean;
  onActivityChange: (value: CreateSupplierProductFormValues["activityCategory"]) => void;
};

export const InputsListingSpecFields = ({
  control,
  activityCategory,
  disabled,
  onActivityChange,
}: InputsListingSpecFieldsProps) => {
  const activityCategoryOptions = useMemo(
    () =>
      INPUTS_ACTIVITY_CATEGORIES.map((id) => ({
        id,
        label: INPUTS_ACTIVITY_CATEGORY_LABELS[id],
      })),
    [],
  );

  const specKeys =
    activityCategory && activityCategory in INPUTS_SPEC_KEYS
      ? INPUTS_SPEC_KEYS[activityCategory as keyof typeof INPUTS_SPEC_KEYS]
      : activityCategory
        ? (LEGACY_INPUTS_SPEC_KEYS[activityCategory] ?? [])
        : [];

  return (
    <div className="space-y-4">
      <ChipSearchMultiSelect
        label="دسته نهاده"
        required
        placeholder="انتخاب دسته نهاده"
        options={activityCategoryOptions}
        value={activityCategory ? [activityCategory] : []}
        onChange={(next) =>
          onActivityChange(
            (next[0] ?? "") as CreateSupplierProductFormValues["activityCategory"],
          )
        }
        disabled={disabled}
        maxItems={1}
        resolveLabel={(id) => LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS[id]}
      />

      <FormField
        control={control}
        name="brand"
        render={({ field }) => (
          <FormItem>
            <FormLabel>برند</FormLabel>
            <FormControl>
              <Input
                {...field}
                value={field.value ?? ""}
                disabled={disabled}
                placeholder="مثلاً شرکت سازنده"
                maxLength={120}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-2 gap-2">
        <FormField
          control={control}
          name="originType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>منشأ</FormLabel>
              <FormControl>
                <select
                  {...field}
                  value={field.value ?? ""}
                  disabled={disabled}
                  className={selectClassName}
                >
                  <option value="">انتخاب کنید</option>
                  {INPUTS_ORIGIN_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="packSize"
          render={({ field }) => (
            <FormItem>
              <FormLabel>بسته‌بندی</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  disabled={disabled}
                  placeholder="مثلاً کیسه ۲۵ کیلویی"
                  maxLength={80}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {specKeys.map((key) => {
        const meta = INPUTS_SPEC_FIELD_META[key];
        return (
          <FormField
            key={key}
            control={control}
            name={`specs.${key}`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{meta.label}</FormLabel>
                <FormControl>
                  {meta.textarea ? (
                    <Textarea
                      {...field}
                      value={field.value ?? ""}
                      rows={3}
                      disabled={disabled}
                      placeholder={meta.placeholder}
                      className="resize-none"
                    />
                  ) : (
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      disabled={disabled}
                      placeholder={meta.placeholder}
                    />
                  )}
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      })}
    </div>
  );
};
