"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsInteger, parseAsStringLiteral, useQueryState } from "nuqs";
import { useQuery } from "@tanstack/react-query";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ChevronRight, Loader2, Tag, Trash2 } from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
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
import { adminApi } from "@/features/admin/api/admin.api";
import {
  buildBusinessManageHref,
  businessKindCatalogSingularLabel,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import { useMyBusiness, useMyBusinessById } from "@/features/businesses/api/use-my-business.api";
import { findCategoryInTree } from "@/features/category/category-attribute-fields.utils";
import { useListingFormWizardStep } from "@/features/listings/create/use-listing-form-wizard";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";
import { ProductCategorySheet } from "@/features/products/create/components/product-category-sheet.view";
import { ProductImageUploader } from "@/features/products/create/components/product-image-uploader.view";
import { ProductDiscountInput } from "@/features/products/create/components/product-discount-input.view";
import { ProductPriceUnitInput } from "@/features/products/create/components/product-price-unit-input.view";
import { ProductWeightInput } from "@/features/products/create/components/product-weight-input.view";
import type { PriceUnit } from "@/features/businesses/types";
import {
  SUPPLIER_LISTING_AVAILABILITY_OPTIONS,
  type SupplierListingAvailabilityStatus,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { cn } from "@/lib/utils";
import type { ListingImageGalleryItem } from "@/features/products/create/components/listing-image-gallery.types";
import {
  galleryItemsToKeptIds,
  galleryItemsToNewFiles,
} from "@/features/products/create/components/listing-image-gallery.types";
import { mapListingMediaToGalleryItems } from "@/features/products/create/utils/listing-image-gallery.utils";
import {
  useMySupplierProduct,
  type MySupplierProductDetail,
} from "@/features/supplier-products/api/use-my-supplier-product.api";
import { adminSupplierListingCreatePath } from "@/features/businesses/api/listing-owner-path";
import {
  CREATE_SUPPLIER_PRODUCT_STEP_FIELDS,
  CREATE_SUPPLIER_PRODUCT_STEPS,
  EMPTY_EQUIPMENT_SPECS,
  EMPTY_INPUTS_SPECS,
  SUPPLIER_LISTING_COPY,
  createSupplierProductSchema,
  isSupplierProductStepReady,
  SUPPLIER_PRODUCT_PERIOD_OPTIONS,
  SUPPLIER_PRODUCT_UNIT_OPTIONS,
  INPUTS_SUPPLIER_UNIT_OPTIONS,
  EQUIPMENT_SUPPLIER_UNIT_OPTIONS,
  type CreateSupplierProductFormValues,
  type CreateSupplierProductStepId,
  defaultEquipmentUnitForCategory,
} from "@/features/supplier-products/create/api/create-supplier-product.schema";
import { CatalogListingSpecFields } from "@/features/supplier-products/create/components/catalog-listing-spec-fields.view";
import { useCreateSupplierProduct } from "@/features/supplier-products/create/api/use-create-supplier-product.api";
import { useUpdateSupplierProduct } from "@/features/supplier-products/create/api/use-update-supplier-product.api";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import { SupplierListingDeleteDialog } from "@/features/supplier-products/components/supplier-listing-delete-dialog.view";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { navigateReplaceTo } from "@/lib/navigation-history";

export type SupplierProductCreatePageViewProps = {
  editProductId?: number;
  businessId?: number;
  kind?: BusinessKind;
  /** Admin creates a listing on behalf of the supplier, same fields as the manager form. */
  asAdmin?: boolean;
};

const selectClassName =
  "flex h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const SUPPLIER_UNIT_SELECT_OPTIONS = SUPPLIER_PRODUCT_UNIT_OPTIONS.map(
  (option) => ({
    id: option.value,
    label: option.label,
  }),
);

const INPUTS_UNIT_SELECT_OPTIONS = INPUTS_SUPPLIER_UNIT_OPTIONS.map(
  (option) => ({
    id: option.value,
    label: option.label,
  }),
);

const EQUIPMENT_UNIT_SELECT_OPTIONS = EQUIPMENT_SUPPLIER_UNIT_OPTIONS.map(
  (option) => ({
    id: option.value,
    label: option.label,
  }),
);

export const SupplierProductCreatePageView = ({
  editProductId,
  businessId: businessIdProp,
  kind: kindProp,
  asAdmin = false,
}: SupplierProductCreatePageViewProps = {}) => {
  const router = useRouter();
  const [businessIdParam] = useQueryState("businessId", parseAsInteger);
  const [kindParam] = useQueryState(
    "kind",
    parseAsStringLiteral(["PRODUCT", "INPUTS", "EQUIPMENT"]).withDefault("PRODUCT"),
  );
  const kind: BusinessKind = kindProp ?? kindParam;
  const copy = SUPPLIER_LISTING_COPY[kind];
  const unitSelectOptions =
    kind === "INPUTS"
      ? INPUTS_UNIT_SELECT_OPTIONS
      : kind === "EQUIPMENT"
        ? EQUIPMENT_UNIT_SELECT_OPTIONS
        : SUPPLIER_UNIT_SELECT_OPTIONS;
  const unitPickerOptions =
    kind === "INPUTS"
      ? INPUTS_SUPPLIER_UNIT_OPTIONS
      : kind === "EQUIPMENT"
        ? EQUIPMENT_SUPPLIER_UNIT_OPTIONS
        : SUPPLIER_PRODUCT_UNIT_OPTIONS;
  const emptySpecs =
    kind === "EQUIPMENT" ? EMPTY_EQUIPMENT_SPECS : EMPTY_INPUTS_SPECS;
  const businessId =
    businessIdProp && businessIdProp > 0
      ? businessIdProp
      : businessIdParam && businessIdParam > 0
        ? businessIdParam
        : undefined;
  const isEditMode = Boolean(editProductId);

  const { data: linkedBusiness } = useMyBusinessById(
    businessId ?? 0,
    Boolean(businessId) && !asAdmin,
  );
  const { data: ownBusiness } = useMyBusiness(!asAdmin && !businessId);
  const { data: categories = [], isLoading: categoriesLoading } =
    useProductCategories(copy.categoryDomain, { enabled: kind === "PRODUCT" });
  const ownerEdit = useMySupplierProduct(editProductId ?? 0, {
    businessId,
    kind,
    enabled: isEditMode && !asAdmin,
  });
  const adminListingResource = adminSupplierListingCreatePath(kind).replace(
    /^\/admin\//,
    "",
  );
  const adminEdit = useQuery({
    queryKey: ["admin", "supplier-listings", kind, editProductId ?? 0],
    enabled: isEditMode && asAdmin && (editProductId ?? 0) > 0,
    queryFn: async () => {
      const response = await adminApi.one<MySupplierProductDetail>(
        adminListingResource,
        editProductId!,
      );
      return response.data;
    },
  });
  const editData = asAdmin ? adminEdit.data : ownerEdit.data;
  const editLoading = asAdmin ? adminEdit.isLoading : ownerEdit.isLoading;
  const editLoadError = asAdmin ? adminEdit.isError : ownerEdit.isError;
  const linkedBusinessId = businessId ?? editData?.businessId;
  const { data: adminBusiness } = useQuery({
    queryKey: ["admin", "businesses", "detail", linkedBusinessId],
    enabled: asAdmin && Boolean(linkedBusinessId),
    queryFn: async () => {
      const response = await adminApi.one<{
        name?: string | null;
        ownerPhone?: string | null;
        listingMode?: "INQUIRY" | "BUY_LINK" | null;
      }>("businesses", linkedBusinessId!);
      return response.data;
    },
  });
  const { mutate: createProduct, isPending: isCreating } =
    useCreateSupplierProduct();
  const { mutate: updateProduct, isPending: isUpdating } =
    useUpdateSupplierProduct(editProductId ?? 0);
  const isPending = isCreating || isUpdating;
  const isBuyLink =
    (asAdmin
      ? adminBusiness?.listingMode
      : linkedBusiness?.listingMode ?? ownBusiness?.listingMode) ===
      "BUY_LINK" || editData?.listingMode === "BUY_LINK";

  const manageHref = useMemo(() => {
    const target = businessId ?? editData?.businessId;
    if (asAdmin && editProductId) {
      return `/admin/supplier-listings/${kind}/${editProductId}`;
    }
    if (asAdmin) {
      return target ? `/admin/businesses?detail=${target}` : "/admin/businesses";
    }
    return target
      ? buildBusinessManageHref(target, kind, "catalog")
      : "/profile/business";
  }, [asAdmin, businessId, editData?.businessId, editProductId, kind]);

  const resolvedBusinessId = businessId ?? editData?.businessId ?? 0;

  const exitToManage = useNavigateBack(manageHref);

  const {
    stepIndex,
    setStepIndex,
    goToPreviousStep,
    goToNextStep,
    stepAdvanceLockRef,
    currentStep,
  } = useListingFormWizardStep(CREATE_SUPPLIER_PRODUCT_STEPS, {
    onExit: exitToManage,
  });

  const [galleryItems, setGalleryItems] = useState<ListingImageGalleryItem[]>(
    [],
  );
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [videoPublicId, setVideoPublicId] = useState<string | null>(null);
  const [videoUploadBusy, setVideoUploadBusy] = useState(false);
  const initialVideoPublicIdRef = useRef<string | null>(null);
  const [categoryLabel, setCategoryLabel] = useState<string | null>(null);
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  const [prefilled, setPrefilled] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const form = useForm<CreateSupplierProductFormValues>({
    resolver: zodResolver(
      createSupplierProductSchema(kind),
    ) as Resolver<CreateSupplierProductFormValues>,
    defaultValues: {
      title: "",
      description: "",
      categoryId: 0,
      catalogProductId: undefined,
      priceUnit: copy.defaultUnit,
      basePrice: undefined,
      discount: undefined,
      minOrderQty: undefined,
      minOrderUnit: copy.defaultUnit,
      capacityAmount: undefined,
      capacityUnit: copy.defaultUnit,
      capacityPeriod: "MONTH",
      capacityNotes: "",
      seasonalityNotes: "",
      packagingNotes: "",
      variety: "",
      grade: "",
      originRegion: "",
      moistureNotes: "",
      activityCategory: "",
      brand: "",
      originType: "",
      originCountry: "",
      itemCondition: "",
      packSize: "",
      specs: { ...emptySpecs },
      availabilityStatus: "READY",
      status: "ACTIVE",
      buyUrl: "",
    },
    mode: "onChange",
  });

  const watchedValues = form.watch();
  const priceUnit = useWatch({ control: form.control, name: "priceUnit" });
  const minOrderUnit = useWatch({
    control: form.control,
    name: "minOrderUnit",
  });
  const [priceOnRequest, setPriceOnRequest] = useState(false);
  const canProceed =
    !videoUploadBusy &&
    isSupplierProductStepReady(
      currentStep.id,
      watchedValues,
      galleryItems.length,
      kind,
      isBuyLink,
      priceOnRequest,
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
    const basePrice = editData.basePrice
      ? Number(editData.basePrice)
      : undefined;

    form.reset({
      title: editData.title ?? "",
      description: editData.description ?? "",
      categoryId: editData.categoryId ?? 0,
      catalogProductId: undefined,
      priceUnit:
        (editData.priceUnit as CreateSupplierProductFormValues["priceUnit"]) ||
        (editData.unit as CreateSupplierProductFormValues["priceUnit"]) ||
        copy.defaultUnit,
      basePrice: Number.isFinite(basePrice) ? basePrice : undefined,
      discount:
        editData.discount != null && Number(editData.discount) > 0
          ? Number(editData.discount)
          : undefined,
      minOrderQty: Number.isFinite(minOrderQty) ? minOrderQty : undefined,
      minOrderUnit:
        (editData.minOrderUnit as CreateSupplierProductFormValues["minOrderUnit"]) ||
        (editData.unit as CreateSupplierProductFormValues["minOrderUnit"]) ||
        copy.defaultUnit,
      capacityAmount: Number.isFinite(capacityAmount)
        ? capacityAmount
        : undefined,
      capacityUnit:
        (editData.capacityUnit as CreateSupplierProductFormValues["capacityUnit"]) ||
        copy.defaultUnit,
      capacityPeriod:
        (editData.capacityPeriod as CreateSupplierProductFormValues["capacityPeriod"]) ||
        "MONTH",
      capacityNotes: editData.capacityNotes ?? "",
      seasonalityNotes: editData.seasonalityNotes ?? "",
      packagingNotes: editData.packagingNotes ?? "",
      variety: editData.variety ?? "",
      grade: editData.grade ?? "",
      originRegion: editData.originRegion ?? "",
      moistureNotes: editData.moistureNotes ?? "",
      activityCategory:
        (editData.activityCategory as CreateSupplierProductFormValues["activityCategory"]) ??
        "",
      brand: editData.brand ?? "",
      originType:
        (editData.originType as CreateSupplierProductFormValues["originType"]) ??
        "",
      originCountry: editData.originCountry ?? "",
      itemCondition:
        (editData.itemCondition as CreateSupplierProductFormValues["itemCondition"]) ??
        "",
      packSize: editData.packSize ?? "",
      specs: { ...emptySpecs, ...(editData.specs ?? {}) },
      availabilityStatus:
        editData.availabilityStatus === "INQUIRY" ||
        editData.availabilityStatus === "LIMITED" ||
        editData.availabilityStatus === "READY"
          ? editData.availabilityStatus
          : Number.isFinite(basePrice) && (basePrice as number) > 0
            ? "READY"
            : "INQUIRY",
      status: editData.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
      buyUrl: editData.buyUrl ?? "",
    });
    setPriceOnRequest(!(Number.isFinite(basePrice) && (basePrice as number) > 0));

    const category = findCategoryInTree(categories, editData.categoryId ?? 0);
    if (category) setCategoryLabel(category.name);

    setGalleryItems(
      mapListingMediaToGalleryItems(
        (editData.media ?? [])
          .filter((item) => item.mediaKind !== "VIDEO")
          .map((item) => ({
            id: item.id,
            filePath: item.filePath,
            mediaKind: "IMAGE" as const,
            sortOrder: item.sortOrder,
          })),
      ),
    );
    initialVideoPublicIdRef.current = editData.video?.publicId ?? null;
    setVideoPublicId(editData.video?.publicId ?? null);
    setPrefilled(true);
  }, [isEditMode, editData, prefilled, categories, form, emptySpecs, copy.defaultUnit]);

  useEffect(() => {
    if (!isEditMode || !editData?.categoryId || categories.length === 0) return;
    const category = findCategoryInTree(categories, editData.categoryId);
    if (category) setCategoryLabel(category.name);
  }, [isEditMode, editData?.categoryId, categories]);

  const validateCurrentStep = async () => {
    if (currentStep.id === "media") {
      if (galleryItems.length < 1) {
        setMediaError(copy.mediaError);
        return false;
      }
      setMediaError(null);
      return true;
    }

    if (currentStep.id === "capacity" && isBuyLink) {
      const url = form.getValues("buyUrl")?.trim() ?? "";
      if (!url.startsWith("https://")) {
        form.setError("buyUrl", {
          message: "لینک خرید باید با https شروع شود.",
        });
        return false;
      }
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
    if (videoUploadBusy) return;

    if (galleryItems.length < 1) {
      setMediaError(copy.mediaError);
      setStepIndex(0, "replace");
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
    const clearVideo =
      isEditMode && Boolean(initialVideoPublicIdRef.current) && !videoPublicId;
    const resolvedBusinessId = businessId ?? editData?.businessId;
    const hasCapacity = values.capacityAmount != null;
    const hasBasePrice =
      !priceOnRequest && values.basePrice != null && values.basePrice > 0;
    const hasDiscount =
      hasBasePrice && values.discount != null && values.discount > 0;

    if (isEditMode && editProductId) {
      updateProduct(
        {
          ...values,
          discount: hasDiscount ? values.discount : undefined,
          capacityUnit: hasCapacity ? values.capacityUnit : undefined,
          capacityPeriod: hasCapacity ? values.capacityPeriod : undefined,
          media: media.length > 0 ? media : undefined,
          keptMediaIds,
          videoPublicId: resolvedVideoPublicId,
          clearVideo,
          kind,
          businessId: resolvedBusinessId,
          clearCapacity: !hasCapacity,
          clearBasePrice: !hasBasePrice,
          clearDiscount: !hasDiscount,
          asAdmin,
        },
        {
          onSuccess: () => {
            exitToManage();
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
        discount: hasDiscount ? values.discount : undefined,
        media,
        videoPublicId,
        kind,
        businessId: resolvedBusinessId,
        asAdmin,
      },
      {
        onSuccess: (data) => {
          if (data.status !== "success") return;
          exitToManage();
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
                disabled={isPending || videoUploadBusy}
                error={mediaError}
                required
                title={copy.imagesTitle}
                description={copy.imagesHint}
                tip=""
              />
            </div>

            <div className="rounded-2xl border border-border bg-card p-4">
              <ListingVideoUploader
                channel="products"
                disabled={isPending}
                initialVideo={isEditMode ? (editData?.video ?? null) : null}
                onPublicIdChange={setVideoPublicId}
                onBusyChange={setVideoUploadBusy}
                title={copy.videoTitle}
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
                    {copy.titleLabel}
                    <RequiredMark />
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder={copy.titlePlaceholder}
                      disabled={isPending}
                      maxLength={255}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              {kind === "PRODUCT" ? (
                <>
                  <FormLabel>
                    دسته‌بندی محصول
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
                </>
              ) : (
                <>
                  <CatalogListingSpecFields
                    control={form.control}
                    kind={kind}
                    activityCategory={form.watch("activityCategory")}
                    disabled={isPending}
                    onActivityChange={(value) => {
                      form.setValue("activityCategory", value, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                      if (kind === "EQUIPMENT") {
                        const nextUnit = defaultEquipmentUnitForCategory(value);
                        const currentUnit = form.getValues("priceUnit");
                        // Only auto-switch when still on the opposite default (UNIT ↔ METER).
                        if (
                          currentUnit === "UNIT" ||
                          currentUnit === "METER" ||
                          !currentUnit
                        ) {
                          form.setValue("priceUnit", nextUnit, {
                            shouldDirty: true,
                          });
                          form.setValue("minOrderUnit", nextUnit, {
                            shouldDirty: true,
                          });
                          form.setValue("capacityUnit", nextUnit, {
                            shouldDirty: true,
                          });
                        }
                      }
                    }}
                  />
                  {form.formState.errors.activityCategory ? (
                    <p className="text-sm font-medium text-destructive">
                      {form.formState.errors.activityCategory.message}
                    </p>
                  ) : null}
                </>
              )}
            </FormItem>

            {kind === "PRODUCT" ? (
              <>
                <FormField
                  control={form.control}
                  name="variety"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم / واریته</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ""}
                          disabled={isPending}
                          placeholder="مثلاً رقم سیروان"
                          maxLength={120}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-2">
                  <FormField
                    control={form.control}
                    name="grade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>درجه کیفی</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value ?? ""}
                            disabled={isPending}
                            placeholder="مثلاً درجه یک"
                            maxLength={80}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="originRegion"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>منطقه برداشت</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value ?? ""}
                            disabled={isPending}
                            placeholder="مثلاً دشت مغان"
                            maxLength={160}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            ) : null}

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
                      placeholder={copy.descriptionPlaceholder}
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
              {isBuyLink ? (
                <FormField
                  control={form.control}
                  name="buyUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        لینک خرید
                        <RequiredMark />
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ""}
                          dir="ltr"
                          disabled={isPending}
                          placeholder="https://"
                        />
                      </FormControl>
                      <p className="text-[11px] leading-5 text-muted-foreground">
                        خریدار با این لینک به فروشگاه می‌رود. استعلام برای این
                        کسب‌وکار بسته است.
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : null}
              {!priceOnRequest ? (
                <>
                  <FormField
                    control={form.control}
                    name="basePrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          قیمت پایه
                          <RequiredMark />
                        </FormLabel>
                        <FormControl>
                          <ProductPriceUnitInput
                            value={field.value}
                            unit={priceUnit}
                            units={unitSelectOptions}
                            disabled={isPending}
                            hint="در ویترین به‌صورت «قیمت از» نمایش داده می‌شود"
                            onValueChange={(value) => field.onChange(value)}
                            onUnitChange={(nextUnit) =>
                              form.setValue("priceUnit", nextUnit as PriceUnit, {
                                shouldValidate: true,
                                shouldDirty: true,
                              })
                            }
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
                            price={form.watch("basePrice")}
                            disabled={isPending}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              ) : null}

              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">
                    قیمت توافقی
                  </p>
                  <p className="text-[11px] leading-5 text-slate-500">
                    {priceOnRequest
                      ? "فعال = بدون مبلغ، در همه جا «توافقی / استعلام» نمایش داده می‌شود"
                      : "اگر قیمت ثابت ندارید، این گزینه را روشن کنید"}
                  </p>
                </div>
                <Switch
                  checked={priceOnRequest}
                  disabled={isPending}
                  onCheckedChange={(checked) => {
                    setPriceOnRequest(checked);
                    if (checked) {
                      form.setValue("basePrice", undefined, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      form.setValue("discount", undefined, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      form.setValue("availabilityStatus", "INQUIRY", {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    } else if (form.getValues("availabilityStatus") === "INQUIRY") {
                      form.setValue("availabilityStatus", "READY", {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }
                  }}
                  aria-label="قیمت توافقی"
                />
              </div>

              <FormField
                control={form.control}
                name="availabilityStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      وضعیت موجودی
                      <RequiredMark />
                    </FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {SUPPLIER_LISTING_AVAILABILITY_OPTIONS.map((option) => {
                          const selected = field.value === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              disabled={isPending}
                              onClick={() =>
                                field.onChange(
                                  option.value as SupplierListingAvailabilityStatus,
                                )
                              }
                              className={cn(
                                "rounded-xl border px-3 py-2.5 text-center text-sm font-semibold transition-colors",
                                selected
                                  ? option.value === "INQUIRY"
                                    ? "border-amber-300 bg-amber-50 text-amber-800"
                                    : option.value === "LIMITED"
                                      ? "border-orange-300 bg-orange-50 text-orange-800"
                                      : "border-emerald-300 bg-emerald-50 text-emerald-800"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                              )}
                            >
                              {option.label}
                            </button>
                          );
                        })}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {!isBuyLink ? (
              <>
              <FormField
                control={form.control}
                name="minOrderQty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      حداقل سفارش
                      {kind === "PRODUCT" || kind === "INPUTS" ? (
                        <span className="text-destructive"> *</span>
                      ) : null}
                    </FormLabel>
                    <FormControl>
                      <ProductWeightInput
                        value={field.value}
                        unit={minOrderUnit}
                        units={unitSelectOptions}
                        disabled={isPending}
                        hint={
                          kind === "PRODUCT" || kind === "INPUTS"
                            ? "حداقل مقدار قابل سفارش"
                            : "اختیاری — حداقل مقدار قابل سفارش"
                        }
                        onValueChange={field.onChange}
                        onUnitChange={(nextUnit) =>
                          form.setValue("minOrderUnit", nextUnit as PriceUnit, {
                            shouldValidate: true,
                            shouldDirty: true,
                          })
                        }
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
                      <FormLabel>ظرفیت تامین (اختیاری)</FormLabel>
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
                          value={field.value ?? copy.defaultUnit}
                          disabled={isPending}
                          className={selectClassName}
                        >
                          {unitPickerOptions.map((option) => (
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
              </>
              ) : null}
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-card p-4">
              {kind === "PRODUCT" ? (
                <>
                  <FormField
                    control={form.control}
                    name="seasonalityNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{copy.seasonalityLabel}</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            value={field.value ?? ""}
                            rows={3}
                            disabled={isPending}
                            placeholder={copy.seasonalityPlaceholder}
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
                        <FormLabel>بسته‌بندی قابل تحویل</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            value={field.value ?? ""}
                            rows={3}
                            disabled={isPending}
                            placeholder={copy.packagingPlaceholder}
                            className="resize-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="moistureNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{copy.moistureLabel}</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            value={field.value ?? ""}
                            rows={3}
                            disabled={isPending}
                            placeholder={copy.moisturePlaceholder}
                            className="resize-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              ) : null}

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
                      <p className="text-sm font-medium">
                        {copy.showcaseLabel}
                      </p>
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

  if (isEditMode && editLoadError && !editData) {
    return (
      <div
        className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-4 bg-muted/30 px-6 text-center"
        dir="rtl"
      >
        <p className="text-base font-bold text-foreground">آیتم یافت نشد</p>
        <p className="text-sm text-muted-foreground">
          ممکن است حذف شده یا دیگر در دسترس نباشد.
        </p>
        <Button asChild variant="outline" className="rounded-xl">
          <Link href={manageHref}>بازگشت به مدیریت کسب‌وکار</Link>
        </Button>
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto min-h-dvh w-full max-w-md bg-muted/30 pb-28"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={isEditMode ? copy.editTitle : copy.pageTitle}
        onBack={goBack}
        right={
          <Button type="button" variant="ghost" size="sm" asChild>
            <Link href={manageHref}>انصراف</Link>
          </Button>
        }
      />

      <div className={MOBILE_FIXED_HEADER_PT}>
        <p className="px-4 text-xs text-muted-foreground">
          مرحله {stepIndex + 1} از {CREATE_SUPPLIER_PRODUCT_STEPS.length} —{" "}
          {currentStep.label}
        </p>
        {asAdmin ? (
          <p className="px-4 pb-1 text-[11px] text-muted-foreground">
            {isEditMode ? "ویرایش" : "ثبت"}{" "}
            {businessKindCatalogSingularLabel(kind)} برای تأمین‌کننده{" "}
            <span className="font-semibold text-foreground">
              {adminBusiness?.name ?? (businessId ? `#${businessId}` : "")}
            </span>
            {adminBusiness?.ownerPhone ? (
              <>
                {" "}
                · <span dir="ltr">{adminBusiness.ownerPhone}</span>
              </>
            ) : null}
          </p>
        ) : null}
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

        <Form {...form}>
          <form onSubmit={onFormSubmit} className="space-y-4 px-4 pb-5">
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
                      {isEditMode ? "ذخیره تغییرات" : copy.submit}
                      <ArrowLeft className="size-4" />
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </Form>

        {isEditMode && !asAdmin && editProductId && resolvedBusinessId > 0 ? (
          <section className="px-4 pb-6">
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              disabled={isPending}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3.5 text-sm font-medium text-destructive transition hover:border-destructive/35 hover:bg-destructive/10 active:scale-[0.99] disabled:opacity-60"
            >
              <Trash2 className="size-4" strokeWidth={1.75} />
              {kind === "INPUTS"
                ? "حذف نهاده"
                : kind === "EQUIPMENT"
                  ? "حذف تجهیزات"
                  : "حذف محصول"}
            </button>
            <p className="mt-2 text-center text-[11px] leading-5 text-muted-foreground">
              این عمل دائمی است و قابل بازگشت نیست.
            </p>
          </section>
        ) : null}

        {isEditMode && !asAdmin && editProductId && resolvedBusinessId > 0 ? (
          <SupplierListingDeleteDialog
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            listingId={editProductId}
            listingTitle={editData?.title ?? form.watch("title")}
            businessId={resolvedBusinessId}
            kind={kind}
            redirectOnSuccess
          />
        ) : null}

        {kind === "PRODUCT" ? (
          <ProductCategorySheet
            open={categorySheetOpen}
            onOpenChange={setCategorySheetOpen}
            categories={categories}
            value={
              form.watch("categoryId") && form.watch("categoryId")! > 0
                ? form.watch("categoryId")!
                : null
            }
            loading={categoriesLoading}
            openToBrowse
            onChange={(categoryId, label) => {
              form.setValue("categoryId", categoryId, { shouldValidate: true });
              setCategoryLabel(label);
            }}
          />
        ) : null}
      </div>
    </div>
  );
};
