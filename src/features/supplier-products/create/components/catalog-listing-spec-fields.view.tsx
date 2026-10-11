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
import type { BusinessKind } from "@/features/businesses/business-kind";
import {
  EQUIPMENT_ACTIVITY_CATEGORIES,
  EQUIPMENT_ACTIVITY_CATEGORY_GROUPS,
  EQUIPMENT_ACTIVITY_CATEGORY_LABELS,
  INPUTS_ACTIVITY_CATEGORIES,
  INPUTS_ACTIVITY_CATEGORY_LABELS,
  LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS,
} from "@/features/suppliers/apply/supplier-apply.constants";
import {
  EQUIPMENT_SPEC_FIELD_META,
  EQUIPMENT_SPEC_KEYS,
  INPUTS_ORIGIN_TYPE_OPTIONS,
  INPUTS_SPEC_FIELD_META,
  INPUTS_SPEC_KEYS,
  LEGACY_INPUTS_SPEC_KEYS,
  type CreateSupplierProductFormValues,
} from "@/features/supplier-products/create/api/create-supplier-product.schema";

const selectClassName =
  "flex h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

type CatalogListingSpecFieldsProps = {
  control: Control<CreateSupplierProductFormValues>;
  kind: BusinessKind;
  activityCategory?: CreateSupplierProductFormValues["activityCategory"];
  disabled?: boolean;
  onActivityChange: (value: CreateSupplierProductFormValues["activityCategory"]) => void;
};

export const CatalogListingSpecFields = ({
  control,
  kind,
  activityCategory,
  disabled,
  onActivityChange,
}: CatalogListingSpecFieldsProps) => {
  const isEquipment = kind === "EQUIPMENT";

  const activityCategoryGroups = useMemo(() => {
    if (isEquipment) {
      return EQUIPMENT_ACTIVITY_CATEGORY_GROUPS.map((group) => ({
        title: group.title,
        options: group.categories.map((id) => ({
          id,
          label: EQUIPMENT_ACTIVITY_CATEGORY_LABELS[id],
        })),
      }));
    }
    return undefined;
  }, [isEquipment]);

  const activityCategoryOptions = useMemo(
    () =>
      (isEquipment ? EQUIPMENT_ACTIVITY_CATEGORIES : INPUTS_ACTIVITY_CATEGORIES).map(
        (id) => ({
          id,
          label: isEquipment
            ? EQUIPMENT_ACTIVITY_CATEGORY_LABELS[
                id as (typeof EQUIPMENT_ACTIVITY_CATEGORIES)[number]
              ]
            : INPUTS_ACTIVITY_CATEGORY_LABELS[
                id as (typeof INPUTS_ACTIVITY_CATEGORIES)[number]
              ],
        }),
      ),
    [isEquipment],
  );

  const specKeys =
    isEquipment && activityCategory && activityCategory in EQUIPMENT_SPEC_KEYS
      ? EQUIPMENT_SPEC_KEYS[
          activityCategory as keyof typeof EQUIPMENT_SPEC_KEYS
        ]
      : !isEquipment && activityCategory && activityCategory in INPUTS_SPEC_KEYS
        ? INPUTS_SPEC_KEYS[activityCategory as keyof typeof INPUTS_SPEC_KEYS]
        : !isEquipment && activityCategory
          ? (LEGACY_INPUTS_SPEC_KEYS[activityCategory] ?? [])
          : [];
  const specFieldMeta = isEquipment ? EQUIPMENT_SPEC_FIELD_META : INPUTS_SPEC_FIELD_META;

  return (
    <div className="space-y-4">
      <ChipSearchMultiSelect
        label={isEquipment ? "دسته تجهیزات" : "دسته نهاده"}
        required
        placeholder={isEquipment ? "انتخاب دسته تجهیزات" : "انتخاب دسته نهاده"}
        options={activityCategoryGroups ? undefined : activityCategoryOptions}
        groups={activityCategoryGroups}
        value={activityCategory ? [activityCategory] : []}
        onChange={(next) =>
          onActivityChange(
            (next[0] ?? "") as CreateSupplierProductFormValues["activityCategory"],
          )
        }
        disabled={disabled}
        maxItems={1}
        resolveLabel={(id) =>
          isEquipment
            ? EQUIPMENT_ACTIVITY_CATEGORY_LABELS[
                id as (typeof EQUIPMENT_ACTIVITY_CATEGORIES)[number]
              ] ?? id
            : LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS[id] ??
              INPUTS_ACTIVITY_CATEGORY_LABELS[
                id as (typeof INPUTS_ACTIVITY_CATEGORIES)[number]
              ] ??
              id
        }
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
                placeholder={
                  isEquipment
                    ? "مثلاً جان دیر، کوبوتا"
                    : "مثلاً پتروشیمی شیراز"
                }
                maxLength={120}
              />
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
            <FormLabel>
              بسته‌بندی{" "}
              <span className="font-normal text-muted-foreground">— اختیاری</span>
            </FormLabel>
            <FormControl>
              <Input
                {...field}
                value={field.value ?? ""}
                disabled={disabled}
                placeholder={
                  isEquipment ? "مثلاً جعبه، پالت" : "مثلاً کیسه، پودری، مایع"
                }
                maxLength={80}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {!isEquipment ? (
        <FormField
          control={control}
          name="originType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>منشأ</FormLabel>
              <FormControl>
                <select
                  className={selectClassName}
                  value={field.value ?? ""}
                  onChange={(event) =>
                    field.onChange(event.target.value || undefined)
                  }
                  disabled={disabled}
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
      ) : null}

      <FormField
        control={control}
        name="originCountry"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              کشور سازنده{" "}
              <span className="font-normal text-muted-foreground">— اختیاری</span>
            </FormLabel>
            <FormControl>
              <Input
                {...field}
                value={field.value ?? ""}
                disabled={disabled}
                placeholder="مثلاً ایران، چین، آلمان"
                maxLength={120}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {!isEquipment ? (
        <FormField
          control={control}
          name="itemCondition"
          render={({ field }) => (
            <FormItem>
              <FormLabel>وضعیت</FormLabel>
              <FormControl>
                <select
                  className={selectClassName}
                  value={field.value ?? ""}
                  onChange={(event) =>
                    field.onChange(event.target.value || undefined)
                  }
                  disabled={disabled}
                >
                  <option value="">انتخاب کنید</option>
                  <option value="NEW">نو</option>
                  <option value="USED">کارکرده</option>
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ) : (
        <FormField
          control={control}
          name="itemCondition"
          render={({ field }) => (
            <FormItem>
              <FormLabel>وضعیت</FormLabel>
              <FormControl>
                <select
                  className={selectClassName}
                  value={field.value ?? "NEW"}
                  onChange={(event) =>
                    field.onChange(event.target.value || "NEW")
                  }
                  disabled={disabled}
                >
                  <option value="NEW">نو</option>
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {specKeys.map((key) => {
        const meta = specFieldMeta[key as keyof typeof specFieldMeta];
        if (!meta) return null;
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
                      rows={3}
                      placeholder={meta.placeholder}
                      disabled={disabled}
                      {...field}
                      value={typeof field.value === "string" ? field.value : ""}
                    />
                  ) : (
                    <Input
                      placeholder={meta.placeholder}
                      disabled={disabled}
                      {...field}
                      value={typeof field.value === "string" ? field.value : ""}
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

/** @deprecated Use CatalogListingSpecFields */
export const InputsListingSpecFields = CatalogListingSpecFields;
