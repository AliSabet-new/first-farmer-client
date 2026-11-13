"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsInteger, useQueryState } from "nuqs";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ChevronRight,
  Handshake,
  Loader2,
  MapPin,
  Tag,
} from "lucide-react";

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
import { Textarea } from "@/components/ui/textarea";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
// import { useMyBusinessById } from "@/features/businesses/api/use-my-business.api";
import {
  CREATE_PRODUCT_STEP_FIELDS,
  CREATE_PRODUCT_STEPS,
  createProductSchema,
  type CreateProductFormValues,
  type CreateProductStepId,
} from "@/features/products/create/api/create-product.schema";
import { useCreateProduct } from "@/features/products/create/api/use-create-product.api";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";
import { useMyProductDetailRaw } from "@/features/profile/listings/api/use-my-product-detail.api";
import { useUpdateProduct } from "@/features/profile/listings/api/use-update-product.api";
import { ProductCategorySheet } from "@/features/products/create/components/product-category-sheet.view";
import { ProductDatePicker } from "@/features/products/create/components/product-date-picker.view";
import { ProductImageUploader } from "@/features/products/create/components/product-image-uploader.view";
import type { ListingImageGalleryItem } from "@/features/products/create/components/listing-image-gallery.types";
import {
  galleryItemsToKeptIds,
  galleryItemsToNewFiles,
} from "@/features/products/create/components/listing-image-gallery.types";
import { mapListingMediaToGalleryItems } from "@/features/products/create/utils/listing-image-gallery.utils";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import { ProductPriceInput } from "@/features/products/create/components/product-price-input.view";
import { ProductDiscountInput } from "@/features/products/create/components/product-discount-input.view";
import {
  ProductWeightInput,
  weightUnitFromApi,
  type WeightUnit,
} from "@/features/products/create/components/product-weight-input.view";
import { resolveOwnerProductAttributePreset } from "@/features/ads/create/utils/category-attribute-presets";
import {
  isHarvestDateOptionalForProcessStatus,
  isHarvestDateRequiredForProcessStatus,
  isMapRequiredForProcessStatus,
  normalizeProcessStatus,
  PROCESS_STATUS_OPTIONS,
  getProcessStatusOptionLabel,
  shouldClearHarvestedAtOnStatusChange,
  shouldShowHarvestDatePicker,
  type OwnerProductProcessStatus,
} from "@/features/products/utils/process-status";
import { HarvestWindowDaysField } from "@/features/products/components/harvest-window-days-field.view";
import {
  PRE_SALE_DAYS_DEFAULT,
  PRE_SALE_DAYS_MAX,
  PRE_SALE_DAYS_MIN,
  READY_TO_SHIP_DISPLAY_DAYS,
  normalizeOptionalHarvestWindowDays,
  usesHarvestWindow,
} from "@/features/products/utils/product-listing-expiry";
import { CategoryAttributeFieldsForm } from "@/features/category/components/category-attribute-fields-form.view";
import {
  findCategoryInTree,
  attributesAreEqual,
  pruneAttributesForFields,
} from "@/features/category/category-attribute-fields.utils";
import { isProductStepReady } from "@/features/listings/create/listing-form-step-ready";
import { useListingFormWizardStep } from "@/features/listings/create/use-listing-form-wizard";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { ListingRejectionNotice } from "@/features/profile/listings/components/listing-rejection-notice.view";
import { cn } from "@/lib/utils";

const ToggleSwitch = ({
  enabled,
  disabled,
  onToggle,
  ariaLabel,
}: {
  enabled: boolean;
  disabled?: boolean;
  onToggle: () => void;
  ariaLabel: string;
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onToggle}
    aria-label={ariaLabel}
    aria-pressed={enabled}
    className={cn(
      "relative h-7 w-12 rounded-full transition-colors disabled:opacity-60",
      enabled ? "bg-primary" : "bg-muted-foreground/30",
    )}
  >
    <span
      className={cn(
        "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform",
        enabled ? "right-0.5" : "right-[22px]",
      )}
    />
  </button>
);

export type ProductCreatePageViewProps = {
  editProductId?: number;
};

export const ProductCreatePageView = ({
  editProductId,
}: ProductCreatePageViewProps = {}) => {
  const router = useRouter();
  const [businessIdParam] = useQueryState("businessId", parseAsInteger);
  const businessId =
    businessIdParam && businessIdParam > 0 ? businessIdParam : undefined;
  const isEditMode = Boolean(editProductId);
  const { data: profile } = useProfile();
  // Hidden until business APIs are ready
  // const { data: linkedBusiness } = useMyBusinessById(
  //   businessId ?? 0,
  //   Boolean(businessId),
  // );
  const { data: categories = [], isLoading: categoriesLoading } =
    useProductCategories("OWNER_PRODUCT");
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: editData, isLoading: editLoading } = useMyProductDetailRaw(
    editProductId ?? 0,
  );
  const { mutate: createProduct, isPending: isCreating } = useCreateProduct();
  const { mutate: updateProduct, isPending: isUpdating } = useUpdateProduct(
    editProductId ?? 0,
  );
  const isPending = isCreating || isUpdating;

  const {
    stepIndex,
    setStepIndex,
    goToPreviousStep,
    goToNextStep,
    stepAdvanceLockRef,
    currentStep,
  } = useListingFormWizardStep(CREATE_PRODUCT_STEPS);

  const [galleryItems, setGalleryItems] = useState<ListingImageGalleryItem[]>(
    [],
  );
  const [videoPublicId, setVideoPublicId] = useState<string | null>(null);
  const initialVideoPublicIdRef = useRef<string | null>(null);
  const [videoUploadBusy, setVideoUploadBusy] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [categoryLabel, setCategoryLabel] = useState<string | null>(null);
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const manageHref = editProductId
    ? `/profile/products/${editProductId}`
    : "/profile";
  // Hidden until business APIs are ready
  // const manageHref = editProductId
  //   ? `/profile/products/${editProductId}`
  //   : businessId
  //     ? `/profile/business/${businessId}`
  //     : "/profile";

  const form = useForm<CreateProductFormValues>({
    resolver: zodResolver(
      createProductSchema,
    ) as Resolver<CreateProductFormValues>,
    defaultValues: {
      title: "",
      description: "",
      phone: "",
      categoryId: 0,
      provinceId: 0,
      cityId: 0,
      price: 0,
      weight: undefined,
      weightUnit: "kg",
      isFixedPrice: false,
      isNegotiable: false,
      isExchangeable: false,
      discount: undefined,
      latitude: undefined,
      longitude: undefined,
      address: "",
      district: "",
      plantedAt: "",
      harvestedAt: "",
      processStatus: "",
      preSaleDays: PRE_SALE_DAYS_DEFAULT,
      harvestWindowDays: null,
      attributes: {},
    },
    mode: "onChange",
  });

  const watchedValues = form.watch();
  const canProceed =
    isProductStepReady(currentStep.id, watchedValues, galleryItems.length) &&
    !videoUploadBusy;

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const selectedCategoryId = form.watch("categoryId");
  const { data: cities = [], isLoading: citiesLoading } = useCities(
    provinceId > 0 ? provinceId : null,
  );
  const selectedCategory = useMemo(
    () =>
      selectedCategoryId > 0
        ? findCategoryInTree(categories, selectedCategoryId)
        : null,
    [categories, selectedCategoryId],
  );
  const attributePreset = useMemo(
    () => resolveOwnerProductAttributePreset(selectedCategory, categories),
    [selectedCategory, categories],
  );

  useEffect(() => {
    const fields = attributePreset?.fields ?? [];
    const current = (form.getValues("attributes") ?? {}) as Record<
      string,
      unknown
    >;
    const next =
      fields.length === 0 ? {} : pruneAttributesForFields(current, fields);
    if (attributesAreEqual(current, next)) return;
    form.setValue("attributes", next, { shouldValidate: true });
  }, [selectedCategoryId, attributePreset, form]);

  useEffect(() => {
    if (profile?.phone && !form.getValues("phone")) {
      form.setValue("phone", profile.phone, { shouldValidate: true });
    }
  }, [profile?.phone, form]);

  useEffect(() => {
    if (!isEditMode || !editData || prefilled) return;
    if (editData.categoryId && categories.length === 0) return;

    const nextProvinceId =
      editData.provinceId ??
      (editData.provinceName
        ? provinces.find((item) => item.name === editData.provinceName)?.id
        : undefined) ??
      0;

    form.reset({
      title: editData.title ?? "",
      description: editData.description ?? "",
      phone: editData.phone ?? profile?.phone ?? "",
      categoryId: editData.categoryId ?? 0,
      provinceId: nextProvinceId,
      cityId: editData.cityId ?? 0,
      price: Number(editData.price) || 0,
      weight: editData.weight ? Number(editData.weight) : undefined,
      weightUnit: weightUnitFromApi(
        (editData as { weightUnit?: string | null }).weightUnit,
      ),
      isFixedPrice: editData.isFixedPrice,
      isNegotiable: Boolean(editData.isNegotiable),
      isExchangeable: editData.isExchangeable,
      discount: editData.discount ? Number(editData.discount) : undefined,
      latitude: editData.latitude ? Number(editData.latitude) : undefined,
      longitude: editData.longitude ? Number(editData.longitude) : undefined,
      address: editData.address ?? "",
      district: editData.district ?? "",
      plantedAt: editData.plantedAt ? editData.plantedAt.slice(0, 10) : "",
      harvestedAt: editData.harvestedAt
        ? editData.harvestedAt.slice(0, 10)
        : "",
      processStatus: normalizeProcessStatus(editData.processStatus) ?? "",
      preSaleDays:
        (editData as { preSaleDays?: number | null }).preSaleDays ?? PRE_SALE_DAYS_DEFAULT,
      harvestWindowDays: normalizeOptionalHarvestWindowDays(
        (editData as { harvestWindowDays?: number | null }).harvestWindowDays,
      ),
      attributes:
        editData.attributes && typeof editData.attributes === "object"
          ? (editData.attributes as Record<string, unknown>)
          : {},
    });

    const category = findCategoryInTree(categories, editData.categoryId ?? 0);
    if (category) setCategoryLabel(category.name);

    setGalleryItems(mapListingMediaToGalleryItems(editData.media));
    const existingVideoPublicId = editData.video?.publicId ?? null;
    initialVideoPublicIdRef.current = existingVideoPublicId;
    setVideoPublicId(existingVideoPublicId);
    setPrefilled(true);
  }, [
    isEditMode,
    editData,
    prefilled,
    provinces,
    categories,
    form,
    profile?.phone,
  ]);

  useEffect(() => {
    if (!isEditMode || !editData?.categoryId || categories.length === 0) return;
    const category = findCategoryInTree(categories, editData.categoryId);
    if (category) setCategoryLabel(category.name);
  }, [isEditMode, editData?.categoryId, categories]);

  const provinceLabel = useMemo(
    () =>
      (provinceId > 0
        ? provinces.find((province) => province.id === provinceId)?.name
        : null) ?? null,
    [provinces, provinceId],
  );

  const cityLabel = useMemo(
    () =>
      (cityId > 0 ? cities.find((city) => city.id === cityId)?.name : null) ??
      null,
    [cities, cityId],
  );

  const locationLabel =
    provinceLabel && cityLabel
      ? `${provinceLabel}، ${cityLabel}`
      : provinceLabel;

  const validateCurrentStep = async () => {
    if (currentStep.id === "media") {
      if (galleryItems.length < 1) {
        setMediaError("حداقل یک تصویر برای محصول الزامی است.");
        return false;
      }
      setMediaError(null);
      return true;
    }

    const fields = CREATE_PRODUCT_STEP_FIELDS[currentStep.id];
    const valid = await form.trigger(fields);
    if (!valid) return false;

    if (currentStep.id === "details") {
      const status = form.getValues("processStatus");
      if (!status) {
        form.setError("processStatus", {
          message: "وضعیت محصول را انتخاب کنید",
        });
        return false;
      }
    }

    // Aval: قبل از برداشت → map required (location step or final check)
    if (currentStep.id === "location") {
      const status = form.getValues("processStatus");
      const lat = form.getValues("latitude");
      const lng = form.getValues("longitude");
      if (
        isMapRequiredForProcessStatus(status) &&
        (lat == null || lng == null)
      ) {
        form.setError("latitude", {
          message: "موقعیت روی نقشه را انتخاب کنید",
        });
        return false;
      }
    }

    return true;
  };

  const goNext = async () => {
    await goToNextStep(validateCurrentStep);
  };

  const goBack = () => {
    goToPreviousStep();
  };

  const submitValues = (values: CreateProductFormValues) => {
    if (videoUploadBusy) {
      setMediaError("لطفاً تا پایان آپلود ویدیو صبر کنید.");
      setStepIndex(0, "replace");
      return;
    }

    if (galleryItems.length < 1) {
      setMediaError("حداقل یک تصویر برای محصول الزامی است.");
      setStepIndex(0, "replace");
      return;
    }

    // Aval Landnew: قبل از برداشت requires map pin
    if (
      isMapRequiredForProcessStatus(values.processStatus) &&
      (values.latitude == null || values.longitude == null)
    ) {
      form.setError("latitude", { message: "موقعیت روی نقشه را انتخاب کنید" });
      setStepIndex(
        CREATE_PRODUCT_STEPS.findIndex((step) => step.id === "location"),
        "replace",
      );
      return;
    }

    const phone = values.phone || profile?.phone || "";
    if (!phone) {
      form.setError("phone", { message: "شماره تماس پروفایل یافت نشد" });
      return;
    }

    const media = galleryItemsToNewFiles(galleryItems);
    const keptMediaIds = isEditMode
      ? galleryItemsToKeptIds(galleryItems)
      : undefined;
    const resolvedVideoPublicId =
      isEditMode && videoPublicId === initialVideoPublicIdRef.current
        ? undefined
        : videoPublicId;

    const harvestedAt =
      values.processStatus === "READY_TO_HARVEST" || values.processStatus === "HARVESTED"
        ? ""
        : values.harvestedAt;

    const payload = {
      ...values,
      phone,
      address: "",
      plantedAt: "",
      harvestedAt,
    };

    if (isEditMode && editProductId) {
      updateProduct(
        {
          ...payload,
          media: media.length > 0 ? media : undefined,
          keptMediaIds,
          videoPublicId: resolvedVideoPublicId,
        },
        {
          onSuccess: () => {
            router.push(`/profile/products/${editProductId}`);
          },
        },
      );
      return;
    }

    createProduct(
      { ...payload, media, videoPublicId, businessId },
      {
        onSuccess: (data) => {
          if (data.status === "success") {
            // Hidden until business APIs are ready
            // if (businessId) {
            //   router.push(`/profile/business/${businessId}`);
            //   return;
            // }
            router.push("/products");
          }
        },
      },
    );
  };

  /** Enter advances steps; submit only on the last (location) step — never skip location. */
  const onFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canProceed) return;
    if (stepIndex < CREATE_PRODUCT_STEPS.length - 1) {
      void goNext();
      return;
    }
    if (stepAdvanceLockRef.current) return;
    void form.handleSubmit(submitValues)(event);
  };

  const renderStepContent = (stepId: CreateProductStepId) => {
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
              />
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <ListingVideoUploader
                channel="products"
                disabled={isPending}
                initialVideo={isEditMode ? (editData?.video ?? null) : null}
                onPublicIdChange={setVideoPublicId}
                onBusyChange={setVideoUploadBusy}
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
                      placeholder="مثلاً: گوجه فرنگی درجه یک"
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
                  <FormLabel>
                    توضیحات
                    <RequiredMark />
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={5}
                      disabled={isPending}
                      placeholder="کیفیت، مقدار قابل عرضه، زمان برداشت، شرایط فروش و..."
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {attributePreset ? (
              <CategoryAttributeFieldsForm
                title={attributePreset.title}
                fields={attributePreset.fields}
                values={
                  (form.watch("attributes") ?? {}) as Record<string, unknown>
                }
                disabled={isPending}
                onChange={(next) =>
                  form.setValue("attributes", next, { shouldValidate: true })
                }
              />
            ) : null}

            <FormField
              control={form.control}
              name="processStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    وضعیت محصول
                    <RequiredMark />
                  </FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      value={field.value || ""}
                      disabled={isPending}
                      className="flex h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onChange={(event) => {
                        const next = event.target.value as
                          | OwnerProductProcessStatus
                          | "";
                        field.onChange(next);
                        if (shouldClearHarvestedAtOnStatusChange(next)) {
                          form.setValue("harvestedAt", "", {
                            shouldValidate: true,
                          });
                        }
                        if (!usesHarvestWindow(next)) {
                          form.setValue("harvestWindowDays", null, {
                            shouldValidate: true,
                          });
                        }
                        // Aval: map required only for قبل از برداشت
                        if (!isMapRequiredForProcessStatus(next)) {
                          form.clearErrors("latitude");
                        }
                      }}
                    >
                      <option value="">وضعیت را انتخاب کنید</option>
                      {PROCESS_STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {getProcessStatusOptionLabel(option.value)}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                  {form.watch("processStatus") === "HARVESTED" ? (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      محصول به مدت {READY_TO_SHIP_DISPLAY_DAYS.toLocaleString("fa-IR")} روز با
                      وضعیت آماده ارسال نمایش داده می‌شود؛ پس از آن، موجودی و قیمت محصول
                      استعلام می‌شود.
                    </p>
                  ) : null}
                  {["BEFORE_HARVEST", "PRE_SALE", "HARVESTING", "READY_TO_HARVEST"].includes(
                    form.watch("processStatus"),
                  ) ? (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      پس از پایان بازه زمانی، وضعیت محصول به‌صورت خودکار تغییر می‌کند.
                    </p>
                  ) : null}
                </FormItem>
              )}
            />

            {form.watch("processStatus") === "BEFORE_HARVEST" ? (
              <div className="space-y-2">
                <ProductDatePicker
                  label="زمان تقریبی تا شروع برداشت"
                  required
                  value={form.watch("harvestedAt")}
                  disabled={isPending}
                  minYearOffset={-2}
                  maxYearOffset={3}
                  onChange={(iso) =>
                    form.setValue("harvestedAt", iso, { shouldValidate: true })
                  }
                  onClear={() =>
                    form.setValue("harvestedAt", "", { shouldValidate: true })
                  }
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  زمان تقریبی باقی‌مانده تا شروع برداشت محصول را وارد کنید. با رسیدن این
                  تاریخ، وضعیت به آماده برداشت تغییر می‌کند.
                </p>
                {form.formState.errors.harvestedAt ? (
                  <p className="text-sm font-medium text-destructive">
                    {form.formState.errors.harvestedAt.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            <FormField
              control={form.control}
              name="harvestWindowDays"
              render={({ field }) => (
                <HarvestWindowDaysField
                  status={form.watch("processStatus")}
                  value={field.value}
                  disabled={isPending}
                  error={form.formState.errors.harvestWindowDays?.message}
                  onChange={(next) => field.onChange(next)}
                />
              )}
            />

            {form.watch("processStatus") === "PRE_SALE" ? (
              <FormField
                control={form.control}
                name="preSaleDays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>مدت زمان پیش‌فروش (روز)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={PRE_SALE_DAYS_MIN}
                        max={PRE_SALE_DAYS_MAX}
                        step={1}
                        disabled={isPending}
                        value={field.value ?? PRE_SALE_DAYS_DEFAULT}
                        onChange={(event) => {
                          const next = Number(event.target.value);
                          field.onChange(Number.isFinite(next) ? next : PRE_SALE_DAYS_DEFAULT);
                        }}
                      />
                    </FormControl>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      مدت زمانی را مشخص کنید که محصول با وضعیت پیش‌فروش نمایش داده شود.
                      حداکثر {PRE_SALE_DAYS_MAX.toLocaleString("fa-IR")} روز. پس از پایان،
                      موجودی و قیمت استعلام می‌شود.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}

            {shouldShowHarvestDatePicker(form.watch("processStatus")) &&
            form.watch("processStatus") !== "BEFORE_HARVEST" ? (
              <div className="space-y-2">
                <ProductDatePicker
                  label={
                    isHarvestDateRequiredForProcessStatus(form.watch("processStatus"))
                      ? "زمان تقریبی تا شروع برداشت"
                      : "زمان برداشت محصول"
                  }
                  required={isHarvestDateRequiredForProcessStatus(
                    form.watch("processStatus"),
                  )}
                  value={form.watch("harvestedAt")}
                  disabled={isPending}
                  minYearOffset={-2}
                  maxYearOffset={3}
                  onChange={(iso) =>
                    form.setValue("harvestedAt", iso, { shouldValidate: true })
                  }
                  onClear={() =>
                    form.setValue("harvestedAt", "", { shouldValidate: true })
                  }
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {isHarvestDateOptionalForProcessStatus(
                    form.watch("processStatus"),
                  )
                    ? "برای پیش‌فروش، ثبت تاریخ برداشت اختیاری است."
                    : "زمان تقریبی باقی‌مانده تا شروع برداشت محصول را وارد کنید. با رسیدن این تاریخ، وضعیت به آماده برداشت تغییر می‌کند."}
                </p>
                {form.formState.errors.harvestedAt ? (
                  <p className="text-sm font-medium text-destructive">
                    {form.formState.errors.harvestedAt.message}
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>
        );

      case "pricing":
        return (
          <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 p-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">قیمت توافقی</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {form.watch("isNegotiable")
                    ? "فعال = بدون مبلغ، در همه جا «توافقی» نمایش داده می‌شود"
                    : "درصورت غیر فعال بودن این گزینه، وارد کردن قیمت الزامی است"}
                </p>
              </div>
              <FormField
                control={form.control}
                name="isNegotiable"
                render={({ field }) => (
                  <ToggleSwitch
                    enabled={field.value}
                    disabled={isPending}
                    onToggle={() => {
                      const next = !field.value;
                      field.onChange(next);
                      if (next) {
                        form.setValue("price", 0);
                        form.setValue("discount", undefined);
                        form.clearErrors("price");
                      }
                    }}
                    ariaLabel="قیمت توافقی"
                  />
                )}
              />
            </div>

            {!form.watch("isNegotiable") ? (
              <>
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        قیمت
                        <RequiredMark />
                      </FormLabel>
                      <FormControl>
                        <ProductPriceInput
                          value={field.value}
                          disabled={isPending}
                          negotiable={false}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        مقدار / وزن
                        <RequiredMark />
                      </FormLabel>
                      <FormControl>
                        <ProductWeightInput
                          value={field.value}
                          unit={form.watch("weightUnit")}
                          disabled={isPending}
                          onUnitChange={(nextUnit) =>
                            form.setValue("weightUnit", nextUnit as WeightUnit, {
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
                  name="discount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        تخفیف (درصد){" "}
                        <span className="font-normal text-muted-foreground">
                          — اختیاری
                        </span>
                      </FormLabel>
                      <FormControl>
                        <ProductDiscountInput
                          value={field.value}
                          price={form.watch("price")}
                          disabled={isPending}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : (
              <FormField
                control={form.control}
                name="weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      مقدار / وزن
                      <RequiredMark />
                    </FormLabel>
                    <FormControl>
                      <ProductWeightInput
                        value={field.value}
                        unit={form.watch("weightUnit")}
                        disabled={isPending}
                        onUnitChange={(nextUnit) =>
                          form.setValue("weightUnit", nextUnit as WeightUnit, {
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
            )}

            <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
              {!form.watch("isNegotiable") ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">قیمت مقطوع</p>
                    <p className="text-xs text-muted-foreground">
                      قیمت اعلام‌شده قطعی است
                    </p>
                  </div>
                  <FormField
                    control={form.control}
                    name="isFixedPrice"
                    render={({ field }) => (
                      <ToggleSwitch
                        enabled={field.value}
                        disabled={isPending}
                        onToggle={() => field.onChange(!field.value)}
                        ariaLabel="قیمت مقطوع"
                      />
                    )}
                  />
                </div>
              ) : null}

              <div
                className={cn(
                  "flex items-center justify-between gap-3",
                  !form.watch("isNegotiable") && "border-t border-border pt-3",
                )}
              >
                <div className="flex items-center gap-2">
                  <Handshake className="size-4 text-primary" />
                  <div>
                    <p className="text-sm font-semibold">قابل معاوضه</p>
                    <p className="text-xs text-muted-foreground">
                      امکان تهاتر با محصول دیگر
                    </p>
                  </div>
                </div>
                <FormField
                  control={form.control}
                  name="isExchangeable"
                  render={({ field }) => (
                    <ToggleSwitch
                      enabled={field.value}
                      disabled={isPending}
                      onToggle={() => field.onChange(!field.value)}
                      ariaLabel="قابل معاوضه"
                    />
                  )}
                />
              </div>
            </div>
          </section>
        );

      case "location":
        return (
          <section className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4">
              <FormItem>
                <FormLabel>
                  استان و شهر
                  <RequiredMark />
                </FormLabel>
                <MobileSearchPickerRow
                  label="موقعیت"
                  value={locationLabel}
                  placeholder="انتخاب استان و شهر"
                  icon={<MapPin className="h-5 w-5" />}
                  isLoading={provincesLoading}
                  onClick={() => setLocationSheetOpen(true)}
                />
                {form.formState.errors.provinceId ? (
                  <p className="text-sm font-medium text-destructive">
                    {form.formState.errors.provinceId.message}
                  </p>
                ) : null}
                {form.formState.errors.cityId ? (
                  <p className="text-sm font-medium text-destructive">
                    {form.formState.errors.cityId.message}
                  </p>
                ) : null}
              </FormItem>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4">
              {isMapRequiredForProcessStatus(form.watch("processStatus")) ? (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  موقعیت زمین یا باغ محل تولید محصول را روی نقشه مشخص کنید.
                </p>
              ) : null}
              <ProductMapPicker
                markerLabel="محصول"
                required={isMapRequiredForProcessStatus(
                  form.watch("processStatus"),
                )}
                latitude={form.watch("latitude")}
                longitude={form.watch("longitude")}
                disabled={isPending}
                error={form.formState.errors.latitude?.message}
                onChange={(coords) => {
                  if (!coords) {
                    form.setValue("latitude", undefined, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    form.setValue("longitude", undefined, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    return;
                  }
                  form.setValue("latitude", coords.latitude, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                  form.setValue("longitude", coords.longitude, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                  form.clearErrors("latitude");
                }}
              />
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-card p-4">
              <FormField
                control={form.control}
                name="district"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>منطقه / محله</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={isPending}
                        placeholder="اختیاری"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
              پس از ثبت، محصول شما برای بررسی ارسال می‌شود و پس از تایید در
              فهرست محصولات نمایش داده خواهد شد.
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
              {isEditMode ? "ویرایش محصول" : "ثبت محصول جدید"}
            </h1>
            <p className="text-xs text-muted-foreground">
              مرحله {stepIndex + 1} از {CREATE_PRODUCT_STEPS.length} —{" "}
              {currentStep.label}
            </p>
          </div>
          <Button type="button" variant="ghost" size="sm" asChild>
            <Link href={manageHref}>انصراف</Link>
          </Button>
        </div>

        <div className="flex gap-1.5 px-4 pb-3">
          {CREATE_PRODUCT_STEPS.map((step, index) => (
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
          {/* Hidden until business APIs are ready
          {businessId && !isEditMode ? (
            <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
              <p className="text-xs text-muted-foreground">اتصال به کسب‌وکار</p>
              <p className="mt-0.5 font-semibold">
                {linkedBusiness?.name ?? `کسب‌وکار #${businessId}`}
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                این محصول پس از ثبت در صفحه کسب‌وکار شما نمایش داده می‌شود
              </p>
            </div>
          ) : null}
          */}
          {isEditMode ? (
            <ListingRejectionNotice
              approvalStatus={editData?.approvalStatus}
              reason={editData?.approvalRejectReason}
              entityLabel="محصول"
            />
          ) : null}
          {renderStepContent(currentStep.id)}

          <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
            {stepIndex < CREATE_PRODUCT_STEPS.length - 1 ? (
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
                    {isEditMode ? "ذخیره تغییرات" : "ثبت محصول"}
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

      <ProductLocationSheet
        open={locationSheetOpen}
        onOpenChange={setLocationSheetOpen}
        provinces={provinces}
        cities={cities}
        provinceId={provinceId > 0 ? provinceId : null}
        cityId={cityId > 0 ? cityId : null}
        provincesLoading={provincesLoading}
        citiesLoading={citiesLoading}
        onProvinceChange={(nextProvinceId) => {
          form.setValue("provinceId", nextProvinceId ?? 0, {
            shouldValidate: true,
          });
          form.setValue("cityId", 0, { shouldValidate: true });
        }}
        onCityChange={(nextCityId) => {
          form.setValue("cityId", nextCityId ?? 0, { shouldValidate: true });
        }}
      />
    </div>
  );
};
