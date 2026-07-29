"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Image } from "@/components/app-image";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import { ChipSearchMultiSelect } from "@/components/chip-search-multi-select";
import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { SearchMultiSelect } from "@/components/search-multi-select";
import { SearchSelect } from "@/components/search-select";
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
import type {
  MarketplaceRequest,
  MarketplaceRequestDeliveryMode,
  MarketplaceRequestPricePreference,
  PriceUnit,
  SupplierRole,
} from "@/features/businesses/types";
import {
  MARKETPLACE_DELIVERY_MODE_LABELS,
  MARKETPLACE_PRICE_PREFERENCE_LABELS,
  PRICE_UNIT_LABELS,
  SUPPLIER_ROLE_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { useCatalogProducts } from "@/features/catalog/api/use-catalog-products.api";
import { useCreateMarketplaceRequest } from "@/features/marketplace/api/use-marketplace.api";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { ProductDatePicker } from "@/features/products/create/components/product-date-picker.view";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { ProductPriceInput } from "@/features/products/create/components/product-price-input.view";
import { ProductWeightInput } from "@/features/products/create/components/product-weight-input.view";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { cn } from "@/lib/utils";

const PRODUCT_SUGGESTIONS = ["گوجه", "پیاز", "هندوانه", "سیب زمینی", "خیار", "سیب"] as const;
const PRODUCT_TYPE_OPTIONS = ["صادراتی", "درجه یک", "درجه دو", "گلخانه‌ای", "ارگانیک"] as const;

const QUANTITY_UNITS: Array<{ id: PriceUnit; label: string }> = [
  { id: "KG", label: PRICE_UNIT_LABELS.KG },
  { id: "TON", label: PRICE_UNIT_LABELS.TON },
  { id: "BOX", label: PRICE_UNIT_LABELS.BOX },
  { id: "BASKET", label: PRICE_UNIT_LABELS.BASKET },
  { id: "CARTON", label: PRICE_UNIT_LABELS.CARTON },
];

const DELIVERY_OPTIONS: MarketplaceRequestDeliveryMode[] = [
  "URGENT",
  "WITHIN_WEEK",
  "WITHIN_MONTH",
  "EXACT_DATE",
];

const PRICE_OPTIONS: MarketplaceRequestPricePreference[] = [
  "HAS_PRICE",
  "NEGOTIABLE",
  "AWAITING_SUPPLIER",
];

const TARGET_ROLE_OPTIONS: SupplierRole[] = [
  "FARMER",
  "COLD_STORAGE",
  "MARKET_STALL",
  "WHOLESALE",
  "EXPORTER",
  "SORTING",
];

const ACTIVE_DAY_PRESETS = [3, 7, 15, 30] as const;
const CUSTOM_ACTIVE_DAYS_ID = "custom";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const SIGNIN_BACKLINK = "/suppliers/request";

type SelectOption = { id: string; label: string };

type SupplyRequestFormValues = {
  title: string;
  productType: string;
  quantity?: number;
  unit: PriceUnit;
  provinceId: number;
  cityId: number;
  deliveryMode: MarketplaceRequestDeliveryMode;
  deadlineAt: string;
  description: string;
  pricePreference: MarketplaceRequestPricePreference;
  budgetPrice?: number;
  targetSupplierRoles: SupplierRole[];
  activeDays?: number;
};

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

const toUniqueOptions = (names: string[]) =>
  Array.from(new Set(names.map((name) => name.trim()).filter(Boolean))).map((name) => ({
    id: name,
    label: name,
  }));

export const SupplyRequestPageView = () => {
  const router = useRouter();
  const isAuthenticated = useIsAuthenticated();
  const { isLoading: profileLoading } = useProfile();
  const createRequest = useCreateMarketplaceRequest();
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: catalogProducts = [] } = useCatalogProducts();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [locationOpen, setLocationOpen] = useState(false);
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [draggingImage, setDraggingImage] = useState(false);
  const [customActiveDays, setCustomActiveDays] = useState(false);
  const [customActiveDaysInput, setCustomActiveDaysInput] = useState("");
  const [submittedRequest, setSubmittedRequest] = useState<MarketplaceRequest | null>(null);

  const form = useForm<SupplyRequestFormValues>({
    defaultValues: {
      title: "",
      productType: "",
      quantity: undefined,
      unit: "TON",
      provinceId: 0,
      cityId: 0,
      deliveryMode: "WITHIN_WEEK",
      deadlineAt: "",
      description: "",
      pricePreference: "AWAITING_SUPPLIER",
      budgetPrice: undefined,
      targetSupplierRoles: [],
      activeDays: undefined,
    },
    mode: "onChange",
  });

  const provinceId = useWatch({ control: form.control, name: "provinceId" });
  const cityId = useWatch({ control: form.control, name: "cityId" });
  const unit = useWatch({ control: form.control, name: "unit" });
  const title = useWatch({ control: form.control, name: "title" }) ?? "";
  const quantity = useWatch({ control: form.control, name: "quantity" });
  const description = useWatch({ control: form.control, name: "description" }) ?? "";
  const deliveryMode = useWatch({ control: form.control, name: "deliveryMode" });
  const deadlineAt = useWatch({ control: form.control, name: "deadlineAt" }) ?? "";
  const pricePreference = useWatch({ control: form.control, name: "pricePreference" });
  const budgetPrice = useWatch({ control: form.control, name: "budgetPrice" });
  const activeDays = useWatch({ control: form.control, name: "activeDays" });
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId || null);

  const provinceLabel = provinces.find((p) => p.id === provinceId)?.name;
  const cityLabel = cities.find((c) => c.id === cityId)?.name;
  const locationLabel = provinceLabel && cityLabel ? `${provinceLabel}، ${cityLabel}` : provinceLabel;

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

  const canSubmit =
    title.trim().length >= 3 &&
    Number(quantity) > 0 &&
    Boolean(provinceId && cityId) &&
    description.trim().length >= 10 &&
    (deliveryMode !== "EXACT_DATE" || Boolean(deadlineAt)) &&
    (pricePreference !== "HAS_PRICE" || Number(budgetPrice) > 0) &&
    (customActiveDays
      ? Number.isInteger(Number(customActiveDaysInput)) &&
        Number(customActiveDaysInput) >= 1 &&
        Number(customActiveDaysInput) <= 90
      : activeDays != null && activeDays >= 1) &&
    !createRequest.isPending;

  useEffect(() => {
    if (profileLoading) return;
    if (!isAuthenticated) {
      window.location.href = `/auth/signin?backlink=${encodeURIComponent(SIGNIN_BACKLINK)}`;
    }
  }, [isAuthenticated, profileLoading]);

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

    setReferenceImage(file);
  };

  const onSubmit = form.handleSubmit((values) => {
    if (!isAuthenticated) {
      window.location.href = `/auth/signin?backlink=${encodeURIComponent(SIGNIN_BACKLINK)}`;
      return;
    }

    if (!values.provinceId || !values.cityId) {
      form.setError("cityId", { message: "انتخاب شهر تحویل الزامی است" });
      return;
    }

    const nextQuantity = Number(values.quantity);
    if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
      form.setError("quantity", { message: "مقدار باید بیشتر از صفر باشد" });
      return;
    }

    const nextBudget =
      values.pricePreference === "HAS_PRICE" ? Number(values.budgetPrice) : undefined;
    if (
      values.pricePreference === "HAS_PRICE" &&
      (!Number.isFinite(nextBudget) || (nextBudget ?? 0) <= 0)
    ) {
      form.setError("budgetPrice", { message: "ثبت قیمت پیشنهادی الزامی است" });
      return;
    }

    if (customActiveDays) {
      const days = Number(customActiveDaysInput);
      if (!Number.isInteger(days) || days < 1 || days > 90) {
        form.setError("activeDays", { message: "مدت فعال بودن باید بین ۱ تا ۹۰ روز باشد" });
        return;
      }
      values.activeDays = days;
    } else if (values.activeDays == null || values.activeDays < 1 || values.activeDays > 90) {
      form.setError("activeDays", { message: "انتخاب مدت فعال بودن درخواست الزامی است" });
      return;
    }

    createRequest.mutate(
      {
        title: values.title.trim(),
        productType: values.productType.trim() || undefined,
        description: values.description.trim(),
        quantity: nextQuantity,
        unit: values.unit,
        provinceId: values.provinceId,
        cityId: values.cityId,
        visibility: "OPEN_BID",
        deliveryMode: values.deliveryMode,
        deadlineAt:
          values.deliveryMode === "EXACT_DATE" && values.deadlineAt
            ? new Date(values.deadlineAt).toISOString()
            : undefined,
        pricePreference: values.pricePreference,
        budgetPrice: nextBudget,
        targetSupplierRoles: values.targetSupplierRoles,
        activeDays: values.activeDays,
        referenceImage,
      },
      {
        onSuccess: (data) => {
          if (!data) return;
          setSubmittedRequest(data);
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
    );
  });

  if (profileLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-background">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (submittedRequest) {
    const proposalsCount = submittedRequest.proposalsCount ?? 0;

    return (
      <div className="mx-auto min-h-dvh w-full max-w-md bg-background px-4 py-6" dir="rtl">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="mb-8"
          onClick={() => router.push("/suppliers")}
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </Button>

        <div className="pt-2 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Check className="size-7" strokeWidth={2.5} />
          </div>
          <h1 className="mt-5 text-xl font-bold tracking-tight">درخواست شما ثبت شد</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            درخواست برای تأمین‌کنندگان مناسب ارسال می‌شود.
          </p>

          <div className="mt-10">
            <p className="text-5xl font-bold tabular-nums tracking-tight">
              {proposalsCount.toLocaleString("fa-IR")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">پیشنهاد دریافت شده</p>
            <p className="mt-4 text-xs text-muted-foreground/80">
              {proposalsCount > 0 ? "پیشنهادها را بررسی کنید" : "در انتظار اولین پیشنهاد..."}
            </p>
          </div>

          <div className="mt-10 space-y-3 border-t border-border pt-6 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">محصول</span>
              <span className="font-medium">{submittedRequest.title}</span>
            </div>
            {submittedRequest.quantity ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">مقدار</span>
                <span className="font-medium">
                  {Number(submittedRequest.quantity).toLocaleString("fa-IR")}{" "}
                  {submittedRequest.unit ? PRICE_UNIT_LABELS[submittedRequest.unit] : ""}
                </span>
              </div>
            ) : null}
            {submittedRequest.cityName || submittedRequest.provinceName ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">محل تحویل</span>
                <span className="font-medium">
                  {[submittedRequest.provinceName, submittedRequest.cityName]
                    .filter(Boolean)
                    .join("، ")}
                </span>
              </div>
            ) : null}
            {submittedRequest.deliveryMode ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">زمان تحویل</span>
                <span className="font-medium">
                  {MARKETPLACE_DELIVERY_MODE_LABELS[submittedRequest.deliveryMode]}
                </span>
              </div>
            ) : null}
            {submittedRequest.expiresAt ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">فعال تا</span>
                <span className="font-medium">
                  {new Date(submittedRequest.expiresAt).toLocaleDateString("fa-IR", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            ) : null}
          </div>

          <div className="mt-8 space-y-2">
            <Button
              className="w-full rounded-xl py-5"
              onClick={() => router.push(`/profile/requests/${submittedRequest.id}`)}
            >
              مشاهده درخواست
            </Button>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => router.push("/profile/requests")}
            >
              پیگیری پیشنهادها
            </Button>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => {
                setSubmittedRequest(null);
                setReferenceImage(null);
                setCustomActiveDays(false);
                setCustomActiveDaysInput("");
                form.reset({
                  title: "",
                  productType: "",
                  quantity: undefined,
                  unit: "TON",
                  provinceId: 0,
                  cityId: 0,
                  deliveryMode: "WITHIN_WEEK",
                  deadlineAt: "",
                  description: "",
                  pricePreference: "AWAITING_SUPPLIER",
                  budgetPrice: undefined,
                  targetSupplierRoles: [],
                  activeDays: undefined,
                });
              }}
            >
              ثبت درخواست جدید
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto min-h-dvh w-full max-w-md bg-background" dir="rtl">
        <header className="fixed inset-x-0 top-0 z-30 mx-auto w-full max-w-md border-b border-border bg-background/95 backdrop-blur">
          <div className="flex items-center gap-2 px-4 py-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => router.back()}
              aria-label="بازگشت"
            >
              <ChevronRight className="size-5" />
            </Button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-bold">درخواست تأمین</h1>
              <p className="text-xs text-muted-foreground">
                درخواست خود را ثبت کنید تا تأمین‌کنندگان مناسب پیشنهاد ارسال کنند.
              </p>
            </div>
          </div>
        </header>

        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-5 px-4 pb-28 pt-[4.75rem]">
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
                      disabled={createRequest.isPending}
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
                      disabled={createRequest.isPending}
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
                  <FormLabel>
                    <RequiredFieldLabel>مقدار / وزن</RequiredFieldLabel>
                  </FormLabel>
                  <FormControl>
                    <ProductWeightInput
                      value={field.value}
                      unit={unit}
                      units={QUANTITY_UNITS}
                      disabled={createRequest.isPending}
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
                onClick={() => setLocationOpen(true)}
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
                disabled={createRequest.isPending}
                config={searchSelectConfig}
                onChange={(value) => {
                  if (!value) return;
                  const next = value as MarketplaceRequestDeliveryMode;
                  form.setValue("deliveryMode", next, { shouldValidate: true });
                  if (next !== "EXACT_DATE") {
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
                        <FormLabel>
                          <RequiredFieldLabel>تاریخ تحویل</RequiredFieldLabel>
                        </FormLabel>
                        <ProductDatePicker
                          value={field.value || undefined}
                          disabled={createRequest.isPending}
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
                  <FormLabel>
                    <RequiredFieldLabel>توضیحات</RequiredFieldLabel>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={5}
                      disabled={createRequest.isPending}
                      placeholder="نوع بسته‌بندی، کیفیت، اندازه، شرایط بارگیری، شرایط پرداخت و هر توضیح دیگری..."
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <FormLabel>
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
                      setReferenceImage(null);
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
                  disabled={createRequest.isPending}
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
                    "flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-primary transition hover:border-primary/50 hover:bg-primary/10 disabled:opacity-60",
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
                disabled={createRequest.isPending}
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
                disabled={createRequest.isPending}
                config={searchSelectConfig}
                onChange={(value) => {
                  if (!value) return;
                  form.setValue("pricePreference", value as MarketplaceRequestPricePreference, {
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
                      <FormLabel>
                        <RequiredFieldLabel>قیمت پیشنهادی</RequiredFieldLabel>
                      </FormLabel>
                      <FormControl>
                        <ProductPriceInput
                          value={field.value}
                          disabled={createRequest.isPending}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : null}
            </div>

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
                      onChange={(next) => field.onChange(next as SupplierRole[])}
                      disabled={createRequest.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <SearchSelect
                label="مدت فعال بودن درخواست"
                placeholder="انتخاب مدت فعال بودن"
                searchPlaceholder="جستجوی مدت..."
                data={activeDayOptions}
                value={activeDaySelectValue}
                disabled={createRequest.isPending}
                config={searchSelectConfig}
                onChange={(value) => {
                  if (!value) return;
                  if (value === CUSTOM_ACTIVE_DAYS_ID) {
                    setCustomActiveDays(true);
                    setCustomActiveDaysInput(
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

                  setCustomActiveDays(false);
                  setCustomActiveDaysInput("");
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
                  <FormLabel>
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
                      disabled={createRequest.isPending}
                      onChange={(event) => {
                        const next = event.target.value;
                        setCustomActiveDaysInput(next);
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

            <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
              <Button
                type="submit"
                disabled={!canSubmit}
                className={cn(
                  "w-full rounded-xl py-5",
                  !canSubmit &&
                    "bg-muted text-muted-foreground hover:bg-muted hover:text-muted-foreground disabled:opacity-100",
                )}
              >
                {createRequest.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    در حال ثبت...
                  </>
                ) : (
                  "ثبت درخواست تأمین"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>

      <ProductLocationSheet
        open={locationOpen}
        onOpenChange={setLocationOpen}
        provinces={provinces}
        cities={cities}
        provinceId={provinceId || null}
        cityId={cityId || null}
        provincesLoading={provincesLoading}
        citiesLoading={citiesLoading}
        onProvinceChange={(id) => {
          form.setValue("provinceId", id ?? 0);
          form.setValue("cityId", 0);
          form.clearErrors("cityId");
        }}
        onCityChange={(id) => {
          form.setValue("cityId", id ?? 0);
          if (id) form.clearErrors("cityId");
        }}
      />
    </>
  );
};
