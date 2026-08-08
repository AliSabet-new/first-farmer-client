"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsInteger, useQueryState } from "nuqs";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ChevronRight, Loader2, Tag } from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { RequiredMark } from "@/components/required-mark";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useMyBusinessById } from "@/features/businesses/api/use-my-business.api";
import { findCategoryInTree } from "@/features/category/category-attribute-fields.utils";
import { useListingFormWizardStep } from "@/features/listings/create/use-listing-form-wizard";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";
import { ProductCategorySheet } from "@/features/products/create/components/product-category-sheet.view";
import { ProductImageUploader } from "@/features/products/create/components/product-image-uploader.view";
import { ProductPriceInput } from "@/features/products/create/components/product-price-input.view";
import type { ListingImageGalleryItem } from "@/features/products/create/components/listing-image-gallery.types";
import {
  galleryItemsToKeptIds,
  galleryItemsToNewFiles,
} from "@/features/products/create/components/listing-image-gallery.types";
import { mapListingMediaToGalleryItems } from "@/features/products/create/utils/listing-image-gallery.utils";
import { useMySupplierProduct } from "@/features/supplier-products/api/use-my-supplier-product.api";
import {
  CREATE_SUPPLIER_PRODUCT_STEP_FIELDS,
  CREATE_SUPPLIER_PRODUCT_STEPS,
  createSupplierProductSchema,
  isSupplierProductStepReady,
  SUPPLIER_PRODUCT_PERIOD_OPTIONS,
  SUPPLIER_PRODUCT_UNIT_OPTIONS,
  type CreateSupplierProductFormValues,
  type CreateSupplierProductStepId,
} from "@/features/supplier-products/create/api/create-supplier-product.schema";
import { useCreateSupplierProduct } from "@/features/supplier-products/create/api/use-create-supplier-product.api";
import { useUpdateSupplierProduct } from "@/features/supplier-products/create/api/use-update-supplier-product.api";
import { cn } from "@/lib/utils";

export type SupplierProductCreatePageViewProps = {
  editProductId?: number;
  businessId?: number;
};

const selectClassName =
  "flex h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const SupplierProductCreatePageView = ({
  editProductId,
  businessId: businessIdProp,
}: SupplierProductCreatePageViewProps = {}) => {
  const router = useRouter();
  const [businessIdParam] = useQueryState("businessId", parseAsInteger);
  const businessId =
    businessIdProp && businessIdProp > 0
      ? businessIdProp
      : businessIdParam && businessIdParam > 0
        ? businessIdParam
        : undefined;
  const isEditMode = Boolean(editProductId);

  const { data: linkedBusiness } = useMyBusinessById(
    businessId ?? 0,
    Boolean(businessId),
  );
  const { data: categories = [], isLoading: categoriesLoading } =
    useProductCategories("OWNER_PRODUCT");
  const { data: editData, isLoading: editLoading } = useMySupplierProduct(
    editProductId ?? 0,
    { businessId, enabled: isEditMode },
  );
  const { mutate: createProduct, isPending: isCreating } =
    useCreateSupplierProduct();
  const { mutate: updateProduct, isPending: isUpdating } =
    useUpdateSupplierProduct(editProductId ?? 0);
  const isPending = isCreating || isUpdating;

  const {
    stepIndex,
    setStepIndex,
    goToPreviousStep,
    goToNextStep,
    stepAdvanceLockRef,
    currentStep,
  } = useListingFormWizardStep(CREATE_SUPPLIER_PRODUCT_STEPS, {
    onExit: () => {
      const target =
        businessId ?? editData?.businessId;
      router.push(
        target ? `/profile/business/${target}` : "/profile/business",
      );
    },
  });

  const [galleryItems, setGalleryItems] = useState<ListingImageGalleryItem[]>(
    [],
  );
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [categoryLabel, setCategoryLabel] = useState<string | null>(null);
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const manageHref = businessId
    ? `/profile/business/${businessId}`
    : editData?.businessId
      ? `/profile/business/${editData.businessId}`
      : "/profile/business";

  const form = useForm<CreateSupplierProductFormValues>({
    resolver: zodResolver(
      createSupplierProductSchema,
    ) as Resolver<CreateSupplierProductFormValues>,
    defaultValues: {
      title: "",
      description: "",
      categoryId: 0,
      catalogProductId: undefined,
      unit: "TON",
      basePrice: undefined,
      minOrderQty: undefined,
      capacityAmount: undefined,
      capacityUnit: "TON",
      capacityPeriod: "MONTH",
      capacityNotes: "",
      seasonalityNotes: "",
      packagingNotes: "",
      status: "ACTIVE",
    },
    mode: "onChange",
  });

  const watchedValues = form.watch();
  const canProceed = isSupplierProductStepReady(
    currentStep.id,
    watchedValues,
    galleryItems.length,
  );

  useEffect(() => {
    if (!isEditMode || !editData || prefilled) return;
    if (editData.categoryId && categories.length === 0) return;

    const capacityAmount = editData.capacityAmount
      ? Number(editData.capacityAmount)
      : undefined;
    const minOrderQty = editData.minOrderQty
      ? Number(editData.minOrderQty)
      : undefined;
    const basePrice = editData.basePrice ? Number(editData.basePrice) : undefined;

    form.reset({
      title: editData.title ?? "",
      description: editData.description ?? "",
      categoryId: editData.categoryId ?? 0,
      catalogProductId: undefined,
      unit: (editData.unit as CreateSupplierProductFormValues["unit"]) || "TON",
      basePrice: Number.isFinite(basePrice) ? basePrice : undefined,
      minOrderQty: Number.isFinite(minOrderQty) ? minOrderQty : undefined,
      capacityAmount: Number.isFinite(capacityAmount)
        ? capacityAmount
        : undefined,
      capacityUnit:
        (editData.capacityUnit as CreateSupplierProductFormValues["capacityUnit"]) ||
        "TON",
      capacityPeriod:
        (editData.capacityPeriod as CreateSupplierProductFormValues["capacityPeriod"]) ||
        "MONTH",
      capacityNotes: editData.capacityNotes ?? "",
      seasonalityNotes: editData.seasonalityNotes ?? "",
      packagingNotes: editData.packagingNotes ?? "",
      status:
        editData.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
    });

    const category = findCategoryInTree(categories, editData.categoryId ?? 0);
    if (category) setCategoryLabel(category.name);

    setGalleryItems(
      mapListingMediaToGalleryItems(
        (editData.media ?? []).map((item) => ({
          id: item.id,
          filePath: item.filePath,
          mediaKind: item.mediaKind === "VIDEO" ? "VIDEO" : "IMAGE",
          sortOrder: item.sortOrder,
        })),
      ),
    );
    setPrefilled(true);
  }, [isEditMode, editData, prefilled, categories, form]);

  useEffect(() => {
    if (!isEditMode || !editData?.categoryId || categories.length === 0) return;
    const category = findCategoryInTree(categories, editData.categoryId);
    if (category) setCategoryLabel(category.name);
  }, [isEditMode, editData?.categoryId, categories]);

  const validateCurrentStep = async () => {
    if (currentStep.id === "media") {
      if (galleryItems.length < 1) {
        setMediaError("حداقل یک تصویر برای محصول الزامی است.");
        return false;
      }
      setMediaError(null);
      return true;
    }

    const fields = CREATE_SUPPLIER_PRODUCT_STEP_FIELDS[currentStep.id];
    return form.trigger(fields);
  };

  const goNext = async () => {
    await goToNextStep(validateCurrentStep);
  };

  const goBack = () => {
    goToPreviousStep();
  };

  const submitValues = (values: CreateSupplierProductFormValues) => {
    if (galleryItems.length < 1) {
      setMediaError("حداقل یک تصویر برای محصول الزامی است.");
      setStepIndex(0, "replace");
      return;
    }

    const media = galleryItemsToNewFiles(galleryItems);
    const keptMediaIds = isEditMode
      ? galleryItemsToKeptIds(galleryItems)
      : undefined;
    const resolvedBusinessId = businessId ?? editData?.businessId;
    const hasCapacity = values.capacityAmount != null;
    const hasBasePrice = values.basePrice != null && values.basePrice > 0;

    if (isEditMode && editProductId) {
      updateProduct(
        {
          ...values,
          capacityUnit: hasCapacity ? values.capacityUnit : undefined,
          capacityPeriod: hasCapacity ? values.capacityPeriod : undefined,
          media: media.length > 0 ? media : undefined,
          keptMediaIds,
          businessId: resolvedBusinessId,
          clearCapacity: !hasCapacity,
          clearBasePrice: !hasBasePrice,
        },
        {
          onSuccess: () => {
            router.push(manageHref);
          },
        },
      );
      return;
    }

    createProduct(
      {
        ...values,
        catalogProductId: undefined,
        capacityUnit: hasCapacity ? values.capacityUnit : undefined,
        capacityPeriod: hasCapacity ? values.capacityPeriod : undefined,
        basePrice: hasBasePrice ? values.basePrice : undefined,
        media,
        businessId: resolvedBusinessId,
      },
      {
        onSuccess: (data) => {
          if (data.status !== "success") return;
          const targetBusinessId =
            resolvedBusinessId ?? data.data?.businessId;
          router.push(
            targetBusinessId
              ? `/profile/business/${targetBusinessId}`
              : "/profile/business",
          );
        },
      },
    );
  };

  const onFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canProceed) return;
    if (stepIndex < CREATE_SUPPLIER_PRODUCT_STEPS.length - 1) {
      void goNext();
      return;
    }
    if (stepAdvanceLockRef.current) return;
    void form.handleSubmit(submitValues)(event);
  };

  const renderStepContent = (stepId: CreateSupplierProductStepId) => {
    switch (stepId) {
      case "media":
        return (
          <section className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4">
              <ProductImageUploader
                items={galleryItems}
                onChange={setGalleryItems}
                disabled={isPending}
                error={mediaError}
                required
                title="تصاویر محصول"
                description="حداقل ۱ تصویر — تصویر اول کاور است"
                tip=""
              />
            </div>
          </section>
        );

      case "details":
        return (
          <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    عنوان محصول
                    <RequiredMark />
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="مثلاً: گندم نانوایی درجه یک"
                      disabled={isPending}
                      maxLength={255}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel>
                دسته‌بندی
                <RequiredMark />
              </FormLabel>
              <MobileSearchPickerRow
                label="دسته‌بندی"
                value={categoryLabel}
                placeholder="انتخاب دسته‌بندی"
                icon={<Tag className="h-5 w-5" />}
                isLoading={categoriesLoading}
                onClick={() => setCategorySheetOpen(true)}
              />
              {form.formState.errors.categoryId ? (
                <p className="text-sm font-medium text-destructive">
                  {form.formState.errors.categoryId.message}
                </p>
              ) : null}
            </FormItem>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>توضیحات</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      value={field.value ?? ""}
                      rows={5}
                      disabled={isPending}
                      placeholder="کیفیت، شرایط تامین، بسته‌بندی..."
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </section>
        );

      case "capacity":
        return (
          <section className="space-y-4">
            <div className="space-y-4 rounded-2xl border border-border bg-card p-4">
              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      واحد معامله
                      <RequiredMark />
                    </FormLabel>
                    <FormControl>
                      <select
                        {...field}
                        disabled={isPending}
                        className={selectClassName}
                      >
                        {SUPPLIER_PRODUCT_UNIT_OPTIONS.map((option) => (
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
                control={form.control}
                name="basePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>قیمت پایه</FormLabel>
                    <FormControl>
                      <ProductPriceInput
                        value={field.value}
                        disabled={isPending}
                        onChange={(value) =>
                          field.onChange(value > 0 ? value : undefined)
                        }
                      />
                    </FormControl>
                    <p className="text-xs text-muted-foreground">
                      اختیاری — در ویترین به‌صورت «قیمت از» نمایش داده می‌شود
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="minOrderQty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>حداقل سفارش</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        disabled={isPending}
                        placeholder="اختیاری"
                        value={field.value ?? ""}
                        onChange={(event) => {
                          const next = event.target.value;
                          field.onChange(next === "" ? undefined : Number(next));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-3 gap-2">
                <FormField
                  control={form.control}
                  name="capacityAmount"
                  render={({ field }) => (
                    <FormItem className="col-span-1">
                      <FormLabel>ظرفیت</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="any"
                          disabled={isPending}
                          placeholder="مثلاً ۱۲"
                          value={field.value ?? ""}
                          onChange={(event) => {
                            const next = event.target.value;
                            field.onChange(
                              next === "" ? undefined : Number(next),
                            );
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="capacityUnit"
                  render={({ field }) => (
                    <FormItem className="col-span-1">
                      <FormLabel>واحد</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          value={field.value ?? "TON"}
                          disabled={isPending}
                          className={selectClassName}
                        >
                          {SUPPLIER_PRODUCT_UNIT_OPTIONS.map((option) => (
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
                  control={form.control}
                  name="capacityPeriod"
                  render={({ field }) => (
                    <FormItem className="col-span-1">
                      <FormLabel>دوره</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          value={field.value ?? "MONTH"}
                          disabled={isPending}
                          className={selectClassName}
                        >
                          {SUPPLIER_PRODUCT_PERIOD_OPTIONS.map((option) => (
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
              </div>
              {form.formState.errors.capacityUnit ? (
                <p className="text-sm font-medium text-destructive">
                  {form.formState.errors.capacityUnit.message}
                </p>
              ) : null}

              <FormField
                control={form.control}
                name="capacityNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>توضیح ظرفیت</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        value={field.value ?? ""}
                        rows={3}
                        disabled={isPending}
                        placeholder="اختیاری"
                        className="resize-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-card p-4">
              <FormField
                control={form.control}
                name="seasonalityNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>فصل عرضه</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        value={field.value ?? ""}
                        rows={3}
                        disabled={isPending}
                        placeholder="مثلاً از مهر تا اسفند"
                        className="resize-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="packagingNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>بسته‌بندی</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        value={field.value ?? ""}
                        rows={3}
                        disabled={isPending}
                        placeholder="مثلاً کیسه ۵۰ کیلویی"
                        className="resize-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
                      <p className="text-sm font-medium">نمایش در ویترین</p>
                      <FormControl>
                        <Switch
                          checked={field.value === "ACTIVE"}
                          disabled={isPending}
                          onCheckedChange={(checked) =>
                            field.onChange(checked ? "ACTIVE" : "INACTIVE")
                          }
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  if (isEditMode && editLoading && !editData) {
    return (
      <div
        className="mx-auto flex min-h-dvh w-full max-w-md items-center justify-center bg-muted/30"
        dir="rtl"
      >
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto min-h-dvh w-full max-w-md bg-muted/30 pb-28"
      dir="rtl"
    >
      <header className="fixed inset-x-0 top-0 z-30 mx-auto w-full max-w-md border-b border-border bg-background/95 backdrop-blur">
        <div className="flex items-center gap-2 px-4 py-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={goBack}
          >
            <ChevronRight className="size-5" />
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-bold">
              {isEditMode ? "ویرایش محصول ویترین" : "افزودن محصول به ویترین"}
            </h1>
            <p className="text-xs text-muted-foreground">
              مرحله {stepIndex + 1} از {CREATE_SUPPLIER_PRODUCT_STEPS.length} —{" "}
              {currentStep.label}
            </p>
          </div>
          <Button type="button" variant="ghost" size="sm" asChild>
            <Link href={manageHref}>انصراف</Link>
          </Button>
        </div>

        <div className="flex gap-1.5 px-4 pb-3">
          {CREATE_SUPPLIER_PRODUCT_STEPS.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                index <= stepIndex ? "bg-primary" : "bg-muted",
              )}
            />
          ))}
        </div>
      </header>

      <Form {...form}>
        <form
          onSubmit={onFormSubmit}
          className="space-y-4 px-4 pb-5 pt-[5.75rem]"
        >
          {businessId || linkedBusiness ? (
            <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
              <p className="text-xs text-muted-foreground">ویترین کسب‌وکار</p>
              <p className="mt-0.5 font-semibold">
                {linkedBusiness?.name ??
                  `کسب‌وکار #${businessId ?? editData?.businessId}`}
              </p>
            </div>
          ) : null}

          {renderStepContent(currentStep.id)}

          <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
            {stepIndex < CREATE_SUPPLIER_PRODUCT_STEPS.length - 1 ? (
              <Button
                type="button"
                className={cn(
                  "w-full rounded-xl py-5",
                  !canProceed &&
                    "bg-muted text-muted-foreground hover:bg-muted hover:text-muted-foreground disabled:opacity-100",
                )}
                disabled={!canProceed}
                onClick={() => void goNext()}
              >
                مرحله بعد
                <ArrowLeft className="size-4" />
              </Button>
            ) : (
              <Button
                type="button"
                className={cn(
                  "w-full rounded-xl py-5",
                  !canProceed &&
                    "bg-muted text-muted-foreground hover:bg-muted hover:text-muted-foreground disabled:opacity-100",
                )}
                disabled={!canProceed || isPending}
                onClick={() => void form.handleSubmit(submitValues)()}
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    در حال ثبت...
                  </>
                ) : (
                  <>
                    {isEditMode ? "ذخیره تغییرات" : "ثبت در ویترین"}
                    <ArrowLeft className="size-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </Form>

      <ProductCategorySheet
        open={categorySheetOpen}
        onOpenChange={setCategorySheetOpen}
        categories={categories}
        value={form.watch("categoryId") > 0 ? form.watch("categoryId") : null}
        loading={categoriesLoading}
        openToBrowse
        onChange={(categoryId, label) => {
          form.setValue("categoryId", categoryId, { shouldValidate: true });
          setCategoryLabel(label);
        }}
      />
    </div>
  );
};
