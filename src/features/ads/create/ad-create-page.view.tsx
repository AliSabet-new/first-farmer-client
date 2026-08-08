"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import {
  CREATE_AD_STEP_FIELDS,
  CREATE_AD_STEPS,
  createAdSchema,
  type CreateAdFormValues,
  type CreateAdStepId,
} from "@/features/ads/create/api/create-ad.schema";
import { useCreateAd } from "@/features/ads/create/api/use-create-ad.api";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { useMyAdDetailRaw } from "@/features/profile/listings/api/use-my-ad-detail.api";
import { useUpdateAd } from "@/features/profile/listings/api/use-update-ad.api";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";
import { resolveCategoryAttributePreset } from "@/features/ads/create/utils/category-attribute-presets";
import { normalizeListingTypeForDisplay } from "@/features/ads/listing-type.constants";
import { CategoryAttributeFieldsForm } from "@/features/category/components/category-attribute-fields-form.view";
import {
  findCategoryInTree,
  attributesAreEqual,
  pruneAttributesForFields,
} from "@/features/category/category-attribute-fields.utils";
import { isAdStepReady } from "@/features/listings/create/listing-form-step-ready";
import { useListingFormWizardStep } from "@/features/listings/create/use-listing-form-wizard";
import { ProductCategorySheet } from "@/features/products/create/components/product-category-sheet.view";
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
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { ListingRejectionNotice } from "@/features/profile/listings/components/listing-rejection-notice.view";
import { cn } from "@/lib/utils";

import {
  LISTING_TYPE_FORM_OPTIONS,
} from "@/features/ads/listing-type.constants";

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

export type AdCreatePageViewProps = {
  editAdId?: number;
};

export const AdCreatePageView = ({ editAdId }: AdCreatePageViewProps = {}) => {
  const router = useRouter();
  const isEditMode = Boolean(editAdId);
  const { data: profile } = useProfile();
  const { data: categories = [], isLoading: categoriesLoading } = useProductCategories("CLASSIFIED");
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: editData, isLoading: editLoading } = useMyAdDetailRaw(editAdId ?? 0);
  const { mutate: createAd, isPending: isCreating } = useCreateAd();
  const { mutate: updateAd, isPending: isUpdating } = useUpdateAd(editAdId ?? 0);
  const isPending = isCreating || isUpdating;

  const {
    stepIndex,
    setStepIndex,
    goToPreviousStep,
    goToNextStep,
    stepAdvanceLockRef,
    currentStep,
  } = useListingFormWizardStep(CREATE_AD_STEPS);

  const [galleryItems, setGalleryItems] = useState<ListingImageGalleryItem[]>([]);
  const [videoPublicId, setVideoPublicId] = useState<string | null>(null);
  const initialVideoPublicIdRef = useRef<string | null>(null);
  const [videoUploadBusy, setVideoUploadBusy] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [categoryLabel, setCategoryLabel] = useState<string | null>(null);
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const manageHref = editAdId ? `/profile/ads/${editAdId}` : "/profile";

  const form = useForm<CreateAdFormValues>({
    resolver: zodResolver(createAdSchema) as Resolver<CreateAdFormValues>,
    defaultValues: {
      title: "",
      description: "",
      contactPhone: "",
      categoryId: 0,
      provinceId: 0,
      cityId: 0,
      listingType: "SELL",
      price: undefined,
      isFixedPrice: false,
      isNegotiable: false,
      isExchangeable: false,
      discount: undefined,
      latitude: undefined,
      longitude: undefined,
      address: "",
      district: "",
      attributes: {},
    },
    mode: "onChange",
  });

  const watchedValues = form.watch();
  const canProceed =
    isAdStepReady(currentStep.id, watchedValues, galleryItems.length) && !videoUploadBusy;

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const selectedCategoryId = form.watch("categoryId");
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId > 0 ? provinceId : null);
  const selectedCategory = useMemo(
    () => (selectedCategoryId > 0 ? findCategoryInTree(categories, selectedCategoryId) : null),
    [categories, selectedCategoryId],
  );
  const attributePreset = useMemo(
    () => resolveCategoryAttributePreset(selectedCategory, categories),
    [selectedCategory, categories],
  );

  useEffect(() => {
    const fields = attributePreset?.fields ?? [];
    const current = (form.getValues("attributes") ?? {}) as Record<string, unknown>;
    const next = fields.length === 0 ? {} : pruneAttributesForFields(current, fields);
    if (attributesAreEqual(current, next)) return;
    form.setValue("attributes", next, { shouldValidate: true });
  }, [selectedCategoryId, attributePreset, form]);

  useEffect(() => {
    if (profile?.phone && !form.getValues("contactPhone")) {
      form.setValue("contactPhone", profile.phone, { shouldValidate: true });
    }
  }, [profile?.phone, form]);

  useEffect(() => {
    if (!isEditMode || !editData || prefilled) return;
    if (editData.categoryId && categories.length === 0) return;

    form.reset({
      title: editData.title ?? "",
      description: editData.description ?? "",
      contactPhone: editData.contactPhone ?? profile?.phone ?? "",
      categoryId: editData.categoryId ?? 0,
      provinceId: editData.provinceId ?? 0,
      cityId: editData.cityId ?? 0,
      listingType: normalizeListingTypeForDisplay(editData.listingType),
      price: editData.price ? Number(editData.price) : undefined,
      isFixedPrice: editData.isFixedPrice,
      isNegotiable: Boolean(editData.isNegotiable),
      isExchangeable: editData.isExchangeable,
      discount: editData.discount ? Number(editData.discount) : undefined,
      latitude: editData.latitude ? Number(editData.latitude) : undefined,
      longitude: editData.longitude ? Number(editData.longitude) : undefined,
      address: editData.address ?? "",
      district: editData.district ?? "",
      attributes:
        editData.attributes && typeof editData.attributes === "object"
          ? (editData.attributes as Record<string, unknown>)
          : {},
    });

    const category = categories.find((item) => item.id === editData.categoryId);
    if (category) setCategoryLabel(category.name);

    setGalleryItems(mapListingMediaToGalleryItems(editData.media));
    const existingVideoPublicId = editData.video?.publicId ?? null;
    initialVideoPublicIdRef.current = existingVideoPublicId;
    setVideoPublicId(existingVideoPublicId);
    setPrefilled(true);
  }, [isEditMode, editData, prefilled, categories, form, profile?.phone]);

  useEffect(() => {
    if (!isEditMode || !editData?.categoryId || categories.length === 0) return;
    const category = categories.find((item) => item.id === editData.categoryId);
    if (category) setCategoryLabel(category.name);
  }, [isEditMode, editData?.categoryId, categories]);

  const provinceLabel = useMemo(
    () => (provinceId > 0 ? provinces.find((province) => province.id === provinceId)?.name : null) ?? null,
    [provinces, provinceId],
  );

  const cityLabel = useMemo(
    () => (cityId > 0 ? cities.find((city) => city.id === cityId)?.name : null) ?? null,
    [cities, cityId],
  );

  const locationLabel =
    provinceLabel && cityLabel ? `${provinceLabel}، ${cityLabel}` : provinceLabel;

  const validateCurrentStep = async () => {
    if (currentStep.id === "media") {
      if (galleryItems.length < 1) {
        setMediaError("حداقل یک تصویر برای آگهی الزامی است.");
        return false;
      }
      setMediaError(null);
      return true;
    }

    const fields = CREATE_AD_STEP_FIELDS[currentStep.id];
    return form.trigger(fields);
  };

  const goNext = async () => {
    await goToNextStep(validateCurrentStep);
  };

  const goBack = () => {
    goToPreviousStep();
  };

  const submitValues = (values: CreateAdFormValues) => {
    if (videoUploadBusy) {
      setMediaError("لطفاً تا پایان آپلود ویدیو صبر کنید.");
      setStepIndex(0, "replace");
      return;
    }

    if (galleryItems.length < 1) {
      setMediaError("حداقل یک تصویر برای آگهی الزامی است.");
      setStepIndex(0, "replace");
      return;
    }

    const contactPhone = values.contactPhone || profile?.phone || "";
    if (!contactPhone) {
      form.setError("contactPhone", { message: "شماره تماس پروفایل یافت نشد" });
      return;
    }

    const media = galleryItemsToNewFiles(galleryItems);
    const keptMediaIds = isEditMode ? galleryItemsToKeptIds(galleryItems) : undefined;
    const resolvedVideoPublicId =
      isEditMode && videoPublicId === initialVideoPublicIdRef.current ? undefined : videoPublicId;

    const payload = {
      ...values,
      contactPhone,
      address: "",
    };

    if (isEditMode && editAdId) {
      updateAd(
        {
          ...payload,
          media: media.length > 0 ? media : undefined,
          keptMediaIds,
          videoPublicId: resolvedVideoPublicId,
        },
        {
          onSuccess: () => {
            router.push(`/profile/ads/${editAdId}`);
          },
        },
      );
      return;
    }

    createAd(
      { ...payload, media, videoPublicId },
      {
        onSuccess: (data) => {
          if (data.status === "success") {
            router.push("/ads");
          }
        },
      },
    );
  };

  /** Enter advances steps; submit only on the last (location) step — never skip location. */
  const onFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canProceed) return;
    if (stepIndex < CREATE_AD_STEPS.length - 1) {
      void goNext();
      return;
    }
    if (stepAdvanceLockRef.current) return;
    void form.handleSubmit(submitValues)(event);
  };

  const renderStepContent = (stepId: CreateAdStepId) => {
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
                title="تصاویر آگهی"
                description="حداقل ۱ و حداکثر ۱۰ تصویر — اولین تصویر به‌عنوان کاور نمایش داده می‌شود"
                tip="تصاویر باکیفیت از کالا، برند یا وضعیت فیزیکی آگهی اعتماد خریدار را بیشتر می‌کند."
              />
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <ListingVideoUploader
                channel="advertisement"
                disabled={isPending}
                initialVideo={isEditMode ? editData?.video ?? null : null}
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
                    عنوان آگهی
                    <RequiredMark />
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="مثلاً: تراکتور JD مدل ۲۰۲۰"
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
              name="listingType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نوع آگهی</FormLabel>
                  <FormControl>
                    <div className="grid grid-cols-2 gap-2">
                      {LISTING_TYPE_FORM_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          disabled={isPending}
                          onClick={() => field.onChange(option.value)}
                          className={cn(
                            "rounded-xl border px-3 py-2.5 text-sm font-medium transition",
                            field.value === option.value
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-background text-foreground hover:bg-muted/40",
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                      placeholder="مدل، سال ساخت، وضعیت، گارانتی، شرایط فروش و..."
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
                values={(form.watch("attributes") ?? {}) as Record<string, unknown>}
                disabled={isPending}
                onChange={(next) => form.setValue("attributes", next, { shouldValidate: true })}
              />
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
                        form.setValue("price", undefined);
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
                          value={field.value ?? 0}
                          disabled={isPending}
                          negotiable={false}
                          onChange={(next) => field.onChange(next > 0 ? next : null)}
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
                        <span className="font-normal text-muted-foreground">— اختیاری</span>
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
            ) : null}

            <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
              {!form.watch("isNegotiable") ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">قیمت مقطوع</p>
                    <p className="text-xs text-muted-foreground">قیمت اعلام‌شده قطعی است</p>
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
                    <p className="text-xs text-muted-foreground">امکان تهاتر با کالای دیگر</p>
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
              <div className="mb-3">
                <p className="text-sm font-semibold">موقعیت روی نقشه</p>
                <p className="text-xs text-muted-foreground">
                  نقشه را جابه‌جا کنید و موقعیت را تایید کنید (اختیاری)
                </p>
              </div>
              <ProductMapPicker
                markerLabel="آگهی"
                latitude={form.watch("latitude")}
                longitude={form.watch("longitude")}
                disabled={isPending}
                onChange={(coords) => {
                  if (!coords) {
                    form.setValue("latitude", undefined, { shouldValidate: true, shouldDirty: true });
                    form.setValue("longitude", undefined, { shouldValidate: true, shouldDirty: true });
                    return;
                  }
                  form.setValue("latitude", coords.latitude, { shouldValidate: true, shouldDirty: true });
                  form.setValue("longitude", coords.longitude, { shouldValidate: true, shouldDirty: true });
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
                      <Input {...field} disabled={isPending} placeholder="اختیاری" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
              پس از ثبت، آگهی شما برای بررسی ارسال می‌شود و پس از تایید در فهرست آگهی‌ها نمایش
              داده خواهد شد.
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  if (isEditMode && editLoading && !editData) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md items-center justify-center bg-muted/30" dir="rtl">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-md bg-muted/30 pb-28" dir="rtl">
      <header className="fixed inset-x-0 top-0 z-30 mx-auto w-full max-w-md border-b border-border bg-background/95 backdrop-blur">
        <div className="flex items-center gap-2 px-4 py-3">
          <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={goBack}>
            <ChevronRight className="size-5" />
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-bold">
              {isEditMode ? "ویرایش آگهی" : "ثبت آگهی جدید"}
            </h1>
            <p className="text-xs text-muted-foreground">
              مرحله {stepIndex + 1} از {CREATE_AD_STEPS.length} — {currentStep.label}
            </p>
          </div>
          <Button type="button" variant="ghost" size="sm" asChild>
            <Link href={manageHref}>انصراف</Link>
          </Button>
        </div>

        <div className="flex gap-1.5 px-4 pb-3">
          {CREATE_AD_STEPS.map((step, index) => (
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
        <form onSubmit={onFormSubmit} className="space-y-4 px-4 pb-5 pt-[5.75rem]">
          {isEditMode ? (
            <ListingRejectionNotice
              approvalStatus={editData?.approvalStatus}
              reason={editData?.approvalRejectReason}
              entityLabel="آگهی"
            />
          ) : null}
          {renderStepContent(currentStep.id)}

          <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
            {stepIndex < CREATE_AD_STEPS.length - 1 ? (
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
                    {isEditMode ? "در حال ذخیره..." : "در حال ثبت..."}
                  </>
                ) : (
                  <>
                    {isEditMode ? "ذخیره تغییرات" : "ثبت آگهی"}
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
        entityLabel="آگهی"
        provinces={provinces}
        cities={cities}
        provinceId={provinceId > 0 ? provinceId : null}
        cityId={cityId > 0 ? cityId : null}
        provincesLoading={provincesLoading}
        citiesLoading={citiesLoading}
        onProvinceChange={(nextProvinceId) => {
          form.setValue("provinceId", nextProvinceId ?? 0, { shouldValidate: true });
          form.setValue("cityId", 0, { shouldValidate: true });
        }}
        onCityChange={(nextCityId) => {
          form.setValue("cityId", nextCityId ?? 0, { shouldValidate: true });
        }}
      />
    </div>
  );
};
