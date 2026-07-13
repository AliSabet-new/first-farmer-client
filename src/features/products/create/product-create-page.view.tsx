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
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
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
import { ProductWeightInput,
  type WeightUnit,
} from "@/features/products/create/components/product-weight-input.view";
import { shouldShowAgricultureTimingFields } from "@/features/ads/create/utils/category-attribute-presets";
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

export const ProductCreatePageView = ({ editProductId }: ProductCreatePageViewProps = {}) => {
  const router = useRouter();
  const isEditMode = Boolean(editProductId);
  const { data: profile } = useProfile();
  const { data: categories = [], isLoading: categoriesLoading } = useProductCategories("OWNER_PRODUCT");
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: editData, isLoading: editLoading } = useMyProductDetailRaw(editProductId ?? 0);
  const { mutate: createProduct, isPending: isCreating } = useCreateProduct();
  const { mutate: updateProduct, isPending: isUpdating } = useUpdateProduct(editProductId ?? 0);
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
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("kg");
  const [prefilled, setPrefilled] = useState(false);

  const currentStep = CREATE_PRODUCT_STEPS[stepIndex];
  const manageHref = editProductId ? `/profile/products/${editProductId}` : "/profile";

  const form = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductSchema) as Resolver<CreateProductFormValues>,
    defaultValues: {
      title: "",
      description: "",
      phone: "",
      categoryId: 0,
      provinceId: 0,
      cityId: 0,
      price: 0,
      weight: undefined,
      isFixedPrice: true,
      isExchangeable: false,
      discount: undefined,
      latitude: undefined,
      longitude: undefined,
      address: "",
      district: "",
      plantedAt: "",
      harvestedAt: "",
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
  const showAgricultureDates = useMemo(
    () => shouldShowAgricultureTimingFields(selectedCategory),
    [selectedCategory],
  );

  useEffect(() => {
    if (profile?.phone && !form.getValues("phone")) {
      form.setValue("phone", profile.phone, { shouldValidate: true });
    }
  }, [profile?.phone, form]);

  useEffect(() => {
    if (!isEditMode || !editData || prefilled) return;
    if (editData.categoryId && categories.length === 0) return;

    const provinceId =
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
      provinceId,
      cityId: editData.cityId ?? 0,
      price: Number(editData.price) || 0,
      weight: editData.weight ? Number(editData.weight) : undefined,
      isFixedPrice: editData.isFixedPrice,
      isExchangeable: editData.isExchangeable,
      discount: editData.discount ? Number(editData.discount) : undefined,
      latitude: editData.latitude ? Number(editData.latitude) : undefined,
      longitude: editData.longitude ? Number(editData.longitude) : undefined,
      address: editData.address ?? "",
      district: editData.district ?? "",
      plantedAt: editData.plantedAt ? editData.plantedAt.slice(0, 10) : "",
      harvestedAt: editData.harvestedAt ? editData.harvestedAt.slice(0, 10) : "",
    });

    const category = categories.find((item) => item.id === editData.categoryId);
    if (category) setCategoryLabel(category.name);

    setGalleryItems(mapListingMediaToGalleryItems(editData.media));
    const existingVideoPublicId = editData.video?.publicId ?? null;
    initialVideoPublicIdRef.current = existingVideoPublicId;
    setVideoPublicId(existingVideoPublicId);
    setPrefilled(true);
  }, [isEditMode, editData, prefilled, provinces, categories, form, profile?.phone]);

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
        setMediaError("حداقل یک تصویر برای محصول الزامی است.");
        return false;
      }
      setMediaError(null);
      return true;
    }

    const fields = CREATE_PRODUCT_STEP_FIELDS[currentStep.id];
    return form.trigger(fields);
  };

  const goNext = async () => {
    const valid = await validateCurrentStep();
    if (!valid) return;
    setStepIndex((current) => Math.min(current + 1, CREATE_PRODUCT_STEPS.length - 1));
  };

  const goBack = () => {
    if (stepIndex === 0) {
      router.back();
      return;
    }
    setStepIndex((current) => Math.max(current - 1, 0));
  };

  const submitValues = (values: CreateProductFormValues) => {
    if (videoUploadBusy) {
      setMediaError("لطفاً تا پایان آپلود ویدیو صبر کنید.");
      setStepIndex(0);
      return;
    }

    if (galleryItems.length < 1) {
      setMediaError("حداقل یک تصویر برای محصول الزامی است.");
      setStepIndex(0);
      return;
    }

    const media = galleryItemsToNewFiles(galleryItems);
    const keptMediaIds = isEditMode ? galleryItemsToKeptIds(galleryItems) : undefined;
    const resolvedVideoPublicId =
      isEditMode && videoPublicId === initialVideoPublicIdRef.current ? undefined : videoPublicId;

    if (isEditMode && editProductId) {
      updateProduct(
        {
          ...values,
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
      { ...values, media, videoPublicId },
      {
        onSuccess: (data) => {
          if (data.status === "success" && data.data?.id) {
            router.push(`/products/${data.data.id}`);
          }
        },
      },
    );
  };

  /** Enter on early steps must advance (not submit) — edit mode is fully prefilled. */
  const onFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (stepIndex < CREATE_PRODUCT_STEPS.length - 1) {
      void goNext();
      return;
    }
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
              />
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <ListingVideoUploader
                channel="products"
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
                  <FormLabel>عنوان محصول</FormLabel>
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>توضیحات</FormLabel>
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
          </section>
        );

      case "pricing":
        return (
          <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>قیمت</FormLabel>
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

            <FormField
              control={form.control}
              name="weight"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>مقدار / وزن</FormLabel>
                  <FormControl>
                    <ProductWeightInput
                      value={field.value}
                      unit={weightUnit}
                      disabled={isPending}
                      onUnitChange={setWeightUnit}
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
                    <span className="font-normal text-muted-foreground">— اختیاری</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      disabled={isPending}
                      placeholder="مثلاً ۱۰"
                      value={field.value ?? ""}
                      onChange={(event) => {
                        const raw = event.target.value.replace(/[^\d]/g, "");
                        field.onChange(raw === "" ? undefined : Number(raw));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">قیمت مقطوع</p>
                  <p className="text-xs text-muted-foreground">غیرفعال = قابل مذاکره</p>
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

              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <div className="flex items-center gap-2">
                  <Handshake className="size-4 text-primary" />
                  <div>
                    <p className="text-sm font-semibold">قابل معاوضه</p>
                    <p className="text-xs text-muted-foreground">امکان تهاتر با محصول دیگر</p>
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
                      <Input {...field} disabled={isPending} placeholder="روستا، جاده، نشانی دقیق..." />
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
                name="phone"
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

            {showAgricultureDates ? (
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2">
                <ProductDatePicker
                  label="تاریخ کاشت"
                  value={form.watch("plantedAt")}
                  disabled={isPending}
                  minYearOffset={-5}
                  maxYearOffset={1}
                  onChange={(iso) => form.setValue("plantedAt", iso, { shouldValidate: true })}
                  onClear={() => form.setValue("plantedAt", "", { shouldValidate: true })}
                />
                <ProductDatePicker
                  label="تاریخ برداشت"
                  value={form.watch("harvestedAt")}
                  disabled={isPending}
                  minYearOffset={-2}
                  maxYearOffset={3}
                  onChange={(iso) => form.setValue("harvestedAt", iso, { shouldValidate: true })}
                  onClear={() => form.setValue("harvestedAt", "", { shouldValidate: true })}
                />
              </div>
            ) : null}

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
              پس از ثبت، محصول شما برای بررسی ارسال می‌شود و پس از تایید در فهرست محصولات نمایش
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
        <Loader2 className="size-6 animate-spin text-primary" />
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
              {isEditMode ? "ویرایش محصول" : "ثبت محصول جدید"}
            </h1>
            <p className="text-xs text-muted-foreground">
              مرحله {stepIndex + 1} از {CREATE_PRODUCT_STEPS.length} — {currentStep.label}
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
        <form onSubmit={onFormSubmit} className="space-y-4 px-4 py-5">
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
              <Button type="button" className="w-full rounded-xl py-5" onClick={() => void goNext()}>
                مرحله بعد
                <ArrowLeft className="size-4" />
              </Button>
            ) : (
              <Button type="submit" className="w-full rounded-xl py-5" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    در حال ثبت...
                  </>
                ) : (
                  <>
                    {isEditMode ? "ذخیره تغییرات" : "ثبت محصول"}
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
