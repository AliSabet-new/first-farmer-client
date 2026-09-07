"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { parseAsInteger, parseAsString, parseAsStringEnum, useQueryState } from "nuqs";
import { Check, Loader2, MapPin, Megaphone, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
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
import { useCreateServiceJob } from "@/features/service-providers/api/use-service-jobs.api";
import {
  SERVICE_CATEGORY_CONFIG,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  serviceJobDetailPath,
  serviceJobsPath,
  serviceListPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_PRICING_BASIS_LABELS,
  type ServiceJobRequest,
  type ServicePricingBasis,
  type ServiceRequestVisibility,
} from "@/features/service-providers/types";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

type FormValues = {
  title: string;
  description: string;
  provinceId: number;
  cityId: number;
  latitude?: number;
  longitude?: number;
  jobAddress?: string;
  areaHectare?: string;
  budgetAmount?: string;
  preferredPricingBasis?: ServicePricingBasis | "";
};

const PRICING_OPTIONS = Object.keys(
  SERVICE_PRICING_BASIS_LABELS,
) as ServicePricingBasis[];

type ServiceRequestPageViewProps = {
  category: ServiceCategoryPhase0;
};

export const ServiceRequestPageView = ({
  category,
}: ServiceRequestPageViewProps) => {
  const router = useRouter();
  const config = SERVICE_CATEGORY_CONFIG[category];
  const goBack = useNavigateBack(serviceListPath(category));
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const redirectedRef = useRef(false);
  const createJob = useCreateServiceJob();
  const { data: provinces = [] } = useProvinces();
  const [locationOpen, setLocationOpen] = useState(false);
  const [submitted, setSubmitted] = useState<ServiceJobRequest | null>(null);

  const [visibility] = useQueryState(
    "visibility",
    parseAsStringEnum<ServiceRequestVisibility>(["OPEN", "DIRECT"]).withDefault(
      "OPEN",
    ),
  );
  const [businessId] = useQueryState("businessId", parseAsInteger);
  const [offeringId] = useQueryState("offeringId", parseAsInteger);
  const [titleParam] = useQueryState("title", parseAsString);

  const hasTarget =
    (businessId != null && businessId > 0) ||
    (offeringId != null && offeringId > 0);
  const isDirect = visibility === "DIRECT" || hasTarget;
  const effectiveVisibility: ServiceRequestVisibility = isDirect
    ? "DIRECT"
    : "OPEN";
  const mapRequired = config.locationPolicy === "LIVE";
  const defaultTitle =
    titleParam?.trim() ||
    (isDirect
      ? `درخواست خدمت ${config.shortLabelFa}`
      : `درخواست عمومی ${config.shortLabelFa}`);

  const form = useForm<FormValues>({
    defaultValues: {
      title: defaultTitle,
      description: "",
      provinceId: 0,
      cityId: 0,
      jobAddress: "",
      preferredPricingBasis: "",
    },
    mode: "onChange",
  });

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const { data: cities = [] } = useCities(provinceId || null);

  useEffect(() => {
    if (profileLoading) return;
    if (isAuthenticated) return;
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    window.location.replace(
      withReturnQuery(
        "/auth/signin",
        serviceRequestPath(category, {
          visibility: effectiveVisibility,
          targetBusinessId: businessId,
          targetOfferingId: offeringId,
          title: titleParam,
        }),
      ),
    );
  }, [
    businessId,
    category,
    effectiveVisibility,
    isAuthenticated,
    offeringId,
    profileLoading,
    titleParam,
  ]);

  useEffect(() => {
    form.setValue("title", defaultTitle);
  }, [defaultTitle, form]);

  const provinceLabel = provinces.find((p) => p.id === provinceId)?.name;
  const cityLabel = cities.find((c) => c.id === cityId)?.name;

  const heroHint = useMemo(() => {
    if (isDirect) {
      return offeringId
        ? "این درخواست فقط برای همان خدمت ارسال می‌شود و ارائه‌دهنده پیشنهاد قیمت می‌دهد."
        : "این درخواست مستقیم به ارائه‌دهنده ارسال می‌شود.";
    }
    return "درخواست عمومی برای ارائه‌دهندگان این دسته منتشر می‌شود تا پیشنهاد قیمت بفرستند.";
  }, [isDirect, offeringId]);

  const onSubmit = form.handleSubmit((values) => {
    if (!values.cityId) {
      form.setError("cityId", { message: "انتخاب شهر الزامی است" });
      return;
    }
    if (mapRequired && (values.latitude == null || values.longitude == null)) {
      form.setError("latitude", {
        message: "موقعیت محل کار روی نقشه الزامی است",
      });
      return;
    }
    if ((values.latitude == null) !== (values.longitude == null)) {
      form.setError("latitude", {
        message: "عرض و طول جغرافیایی باید با هم انتخاب شوند",
      });
      return;
    }
    if (isDirect && !businessId && !offeringId) {
      form.setError("title", {
        message: "هدف درخواست مستقیم مشخص نیست — از صفحه خدمت دوباره وارد شوید",
      });
      return;
    }

    createJob.mutate(
      {
        category,
        visibility: effectiveVisibility,
        targetBusinessId: isDirect ? businessId ?? undefined : undefined,
        targetOfferingId: isDirect ? offeringId ?? undefined : undefined,
        title: values.title.trim(),
        description: values.description.trim() || undefined,
        cityId: values.cityId,
        jobLatitude: values.latitude,
        jobLongitude: values.longitude,
        jobAddress: values.jobAddress?.trim() || undefined,
        areaHectare: values.areaHectare
          ? Number(values.areaHectare)
          : undefined,
        budgetAmount: values.budgetAmount
          ? Number(values.budgetAmount)
          : undefined,
        preferredPricingBasis: values.preferredPricingBasis || undefined,
      },
      {
        onSuccess: (data) => {
          if (!data) return;
          setSubmitted(data);
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
    );
  });

  if (profileLoading || !isAuthenticated) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  if (submitted) {
    return (
      <div
        className="mx-auto min-h-dvh w-full max-w-md bg-background px-4 pb-10 pt-4"
        dir="rtl"
      >
        <div className="pt-10 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-[0_12px_30px_-10px_rgba(5,150,105,0.7)]">
            <Check className="size-8" strokeWidth={2.5} />
          </div>
          <h1 className="mt-5 text-[20px] font-bold tracking-tight">
            درخواست خدمت ثبت شد
          </h1>
          <p className="mt-2 text-[13px] leading-7 text-muted-foreground">
            {isDirect
              ? "ارائه‌دهنده به‌زودی پیشنهاد قیمت ارسال می‌کند."
              : "ارائه‌دهندگان این دسته درخواست شما را می‌بینند و پیشنهاد می‌فرستند."}
          </p>

          <div className="mt-8 rounded-2xl border border-border/70 bg-card p-4 text-right text-[13px] shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">عنوان</span>
              <span className="font-semibold">{submitted.title}</span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-muted-foreground">دسته</span>
              <span className="font-semibold">{config.shortLabelFa}</span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-muted-foreground">نوع</span>
              <span className="font-semibold">
                {isDirect ? "مستقیم" : "عمومی"}
              </span>
            </div>
          </div>

          <div className="mt-8 space-y-2">
            <Button
              className="h-12 w-full rounded-2xl text-[14px] font-bold"
              onClick={() => router.push(serviceJobDetailPath(submitted.id))}
            >
              مشاهده درخواست و پیشنهادها
            </Button>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => router.push(serviceJobsPath("mine"))}
            >
              همه درخواست‌های من
            </Button>
            <Button
              variant="outline"
              className="w-full rounded-xl"
              onClick={() => router.push(serviceListPath(category))}
            >
              بازگشت به فهرست {config.shortLabelFa}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-muted/20 pb-28"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={`درخواست خدمت ${config.shortLabelFa}`}
        subtitle={isDirect ? "ارسال مستقیم به ارائه‌دهنده" : "انتشار عمومی برای پیشنهاد"}
        onBack={goBack}
      />

      <div className={cn(MOBILE_FIXED_HEADER_PT, "space-y-4 px-4 pb-4")}>
        <section className="overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-sm">
          <div className="flex items-start gap-3 border-b border-border/60 px-4 py-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {isDirect ? (
                <Sparkles className="size-5" />
              ) : (
                <Megaphone className="size-5" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  {config.shortLabelFa}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-bold",
                    isDirect
                      ? "bg-sky-50 text-sky-800"
                      : "bg-amber-50 text-amber-900",
                  )}
                >
                  {isDirect ? "مستقیم" : "عمومی"}
                </span>
              </div>
              <p className="mt-1.5 text-[12px] leading-6 text-muted-foreground">
                {heroHint}
              </p>
            </div>
          </div>
        </section>

        <Form {...form}>
          <form id="service-request-form" onSubmit={onSubmit} className="space-y-4">
            <section className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
              <h2 className="text-[13px] font-bold">جزئیات کار</h2>
              <FormField
                control={form.control}
                name="title"
                rules={{
                  required: "عنوان الزامی است",
                  minLength: { value: 3, message: "حداقل ۳ کاراکتر" },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>عنوان درخواست</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={
                          category === "LAB"
                            ? "مثلاً آزمایش خاک مزرعه"
                            : "مثلاً سم‌پاشی گندم ۲۰ هکتار"
                        }
                        className="h-11 rounded-xl"
                      />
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
                    <FormLabel>شرح کار</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={4}
                        placeholder="زمان، محصول، شرایط زمین، تجهیزات مورد نیاز..."
                        className="rounded-xl"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            <section className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
              <h2 className="flex items-center gap-1.5 text-[13px] font-bold">
                <MapPin className="size-4 text-primary" />
                محل انجام کار
              </h2>
              <MobileSearchPickerRow
                label="استان و شهر"
                value={
                  provinceLabel && cityLabel
                    ? `${provinceLabel}، ${cityLabel}`
                    : provinceLabel || ""
                }
                placeholder="انتخاب موقعیت"
                onClick={() => setLocationOpen(true)}
              />
              {form.formState.errors.cityId?.message ? (
                <p className="text-[12px] text-destructive">
                  {form.formState.errors.cityId.message}
                </p>
              ) : null}

              <ProductMapPicker
                latitude={form.watch("latitude")}
                longitude={form.watch("longitude")}
                onChange={(coords) => {
                  form.setValue("latitude", coords?.latitude, {
                    shouldValidate: true,
                  });
                  form.setValue("longitude", coords?.longitude, {
                    shouldValidate: true,
                  });
                  form.clearErrors("latitude");
                }}
                markerLabel="محل کار"
                required={mapRequired}
                error={form.formState.errors.latitude?.message}
              />
              <FormField
                control={form.control}
                name="jobAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>آدرس دقیق (اختیاری)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="روستا، پلاک، راهنمای دسترسی..."
                        className="h-11 rounded-xl"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              {!mapRequired ? (
                <p className="text-[11px] leading-5 text-muted-foreground">
                  پین نقشه برای این دسته اختیاری است ولی به پیشنهاد دقیق‌تر کمک می‌کند.
                </p>
              ) : (
                <p className="text-[11px] leading-5 text-muted-foreground">
                  موقعیت مزرعه الزامی است؛ پس از پذیرش و شروع کار، ارائه‌دهنده روی همین نقطه
                  به‌عنوان مشغول نمایش داده می‌شود.
                </p>
              )}
            </section>

            <section className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
              <h2 className="text-[13px] font-bold">جزئیات اختیاری</h2>
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="areaHectare"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>مساحت (هکتار)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          inputMode="decimal"
                          className="h-11 rounded-xl"
                          placeholder="۰"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="budgetAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>بودجه (تومان)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          inputMode="numeric"
                          className="h-11 rounded-xl"
                          placeholder="اختیاری"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="preferredPricingBasis"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ترجیح واحد قیمت</FormLabel>
                    <div className="flex flex-wrap gap-2">
                      {PRICING_OPTIONS.map((basis) => {
                        const active = field.value === basis;
                        return (
                          <button
                            key={basis}
                            type="button"
                            onClick={() =>
                              field.onChange(active ? "" : basis)
                            }
                            className={cn(
                              "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                              active
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border text-muted-foreground hover:bg-muted/60",
                            )}
                          >
                            {SERVICE_PRICING_BASIS_LABELS[basis]}
                          </button>
                        );
                      })}
                    </div>
                  </FormItem>
                )}
              />
            </section>
          </form>
        </Form>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border/70 bg-background/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto max-w-md">
          <Button
            type="submit"
            form="service-request-form"
            className="h-12 w-full rounded-2xl text-[14px] font-bold shadow-lg shadow-primary/20"
            disabled={createJob.isPending}
          >
            {createJob.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              "ثبت درخواست خدمت"
            )}
          </Button>
        </div>
      </div>

      <ProductLocationSheet
        open={locationOpen}
        onOpenChange={setLocationOpen}
        provinces={provinces}
        cities={cities}
        provinceId={provinceId || null}
        cityId={cityId || null}
        entityLabel="محل کار"
        onProvinceChange={(id) => {
          form.setValue("provinceId", id ?? 0);
          form.setValue("cityId", 0);
        }}
        onCityChange={(id) => {
          form.setValue("cityId", id ?? 0, { shouldValidate: true });
          form.clearErrors("cityId");
        }}
      />
    </div>
  );
};
