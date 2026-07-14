"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Handshake,
  Loader2,
  MapPin,
  Smartphone,
  Tag,
} from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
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

const LISTING_TYPE_OPTIONS = [
  { value: "SALE", label: "فروش" },
  { value: "RENTAL", label: "اجاره" },
  { value: "WANTED", label: "نیازمندی" },
  { value: "SERVICE", label: "خدمات" },
] as const;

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

  const [stepIndex, setStepIndex] = useState(0);
  const [galleryItems, setGalleryItems] = useState<ListingImageGalleryItem[]>([]);
  const [videoPublicId, setVideoPublicId] = useState<string | null>(null);
  const initialVideoPublicIdRef = useRef<string | null>(null);
  const [videoUploadBusy, setVideoUploadBusy] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [categoryLabel, setCategoryLabel] = useState<string | null>(null);
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const currentStep = CREATE_AD_STEPS[stepIndex];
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
      listingType: "SALE",
      price: undefined,
      isFixedPrice: true,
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

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const selectedCategoryId = form.watch("categoryId");
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId > 0 ? provinceId : null);
  const selectedCategory = useMemo(
    () => categories.find((item) => item.id === selectedCategoryId),
    [categories, selectedCategoryId],
  );
  const attributePreset = useMemo(() => resolveCategoryAttributePreset(selectedCategory), [selectedCategory]);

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
      listingType: editData.listingType,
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
    const valid = await validateCurrentStep();
    if (!valid) return;
    setStepIndex((current) => Math.min(current + 1, CREATE_AD_STEPS.length - 1));
  };

  const goBack = () => {
    if (stepIndex === 0) {
      router.back();
      return;
    }
    setStepIndex((current) => Math.max(current - 1, 0));
  };

  const submitValues = (values: CreateAdFormValues) => {
    if (videoUploadBusy) {
      setMediaError("لطفاً تا پایان آپلود ویدیو صبر کنید.");
      setStepIndex(0);
      return;
    }

    if (galleryItems.length < 1) {
      setMediaError("حداقل یک تصویر برای آگهی الزامی است.");
      setStepIndex(0);
      return;
    }

    const media = galleryItemsToNewFiles(galleryItems);
    const keptMediaIds = isEditMode ? galleryItemsToKeptIds(galleryItems) : undefined;
    const resolvedVideoPublicId =
      isEditMode && videoPublicId === initialVideoPublicIdRef.current ? undefined : videoPublicId;

    if (isEditMode && editAdId) {
      updateAd(
        {
          ...values,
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
      { ...values, media, videoPublicId },
      {
        onSuccess: (data) => {
          if (data.status === "success" && data.data?.id) {
            router.push(`/ads/${data.data.id}`);
          }
        },
      },
    );
  };

  /** Enter on early steps must advance (not submit) — edit mode is fully prefilled. */
  const onFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (stepIndex < CREATE_AD_STEPS.length - 1) {
      void goNext();
      return;
    }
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
                  <FormLabel>عنوان آگهی</FormLabel>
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
              <FormLabel>دسته‌بندی</FormLabel>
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
                      {LISTING_TYPE_OPTIONS.map((option) => (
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
                  <FormLabel>توضیحات</FormLabel>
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
              <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
                <p className="text-sm font-semibold">{attributePreset.title}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {attributePreset.fields.map((fieldConfig) => {
                    const attributes = (form.watch("attributes") ?? {}) as Record<string, unknown>;
                    const value = attributes[fieldConfig.key];
                    return (
                      <div key={fieldConfig.key} className="space-y-2">
                        <FormLabel>{fieldConfig.label}</FormLabel>
                        <Input
                          type="text"
                          inputMode={fieldConfig.type === "number" ? "decimal" : undefined}
                          dir={fieldConfig.type === "number" ? "ltr" : "rtl"}
                          value={value == null ? "" : String(value)}
                          placeholder={fieldConfig.placeholder}
                          onChange={(event) => {
                            const nextRaw = event.target.value;
                            const next = { ...attributes };
                            if (!nextRaw.trim()) {
                              delete next[fieldConfig.key];
                            } else {
                              next[fieldConfig.key] =
                                fieldConfig.type === "number" ? Number(nextRaw) || nextRaw : nextRaw;
                            }
                            form.setValue("attributes", next, { shouldValidate: true });
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>
        );

      case "pricing":
        return (
          <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 p-3">
              <div>
                <p className="text-sm font-semibold">قیمت توافقی</p>
                <p className="text-xs text-muted-foreground">
                  {form.watch("isNegotiable")
                    ? "فعال = بدون مبلغ، در همه جا «توافقی» نمایش داده می‌شود"
                    : "غیرفعال = وارد کردن قیمت الزامی است"}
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
                      <FormLabel>قیمت</FormLabel>
                      <FormControl>
                        <ProductPriceInput
                          value={field.value ?? 0}
                          disabled={isPending}
                          negotiable={false}
                          onChange={(next) => field.onChange(next > 0 ? next : undefined)}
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
                <FormLabel>استان و شهر</FormLabel>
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
              <ProductMapPicker
                markerLabel="آگهی"
                latitude={form.watch("latitude")}
                longitude={form.watch("longitude")}
                disabled={isPending}
                onChange={(coords) => {
                  if (!coords) {
                    form.setValue("latitude", undefined);
                    form.setValue("longitude", undefined);
                    return;
                  }
                  form.setValue("latitude", coords.latitude);
                  form.setValue("longitude", coords.longitude);
                }}
              />
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-card p-4">
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>آدرس</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={isPending} placeholder="نشانی دقیق یا معیار تحویل..." />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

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

              <FormField
                control={form.control}
                name="contactPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>شماره تماس</FormLabel>
                    <FormControl>
                      <div className="relative" dir="ltr">
                        <Smartphone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          {...field}
                          type="tel"
                          inputMode="numeric"
                          className="pl-10 text-center font-mono tracking-wide"
                          disabled={isPending}
                          placeholder="09123456789"
                        />
                      </div>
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
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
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
        <form onSubmit={onFormSubmit} className="space-y-4 px-4 py-5">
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
              <Button type="button" className="w-full rounded-xl py-5" onClick={() => void goNext()}>
                مرحله بعد
                <ArrowLeft className="size-4" />
              </Button>
            ) : (
              <Button type="submit" className="w-full rounded-xl py-5" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {isEditMode ? "در حال ذخیره..." : "در حال ثبت..."}
                  </>
                ) : (
                  <>
                    {isEditMode ? "ذخیره تغییرات" : "ثبت آگهی"}
                    <ArrowRight className="size-4" />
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
