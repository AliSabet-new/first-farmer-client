"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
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
import { useServicePublicAvailability } from "@/features/service-providers/api/use-service-providers.api";
import { ServiceAvailabilityCalendar } from "@/features/service-providers/components/service-availability-calendar.view";
import {
  isoToJalaliYmd,
  jalaliDayEndExclusiveIso,
  jalaliDayStartIso,
  type JalaliYmd,
} from "@/features/service-providers/components/service-calendar.utils";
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
  SERVICE_REQUEST_KIND_LABELS,
  resolveServiceRequestKind,
  type ServiceJobRequest,
  type ServiceRequestKind,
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
};

type ServiceRequestPageViewProps = {
  category: ServiceCategoryPhase0;
};

const parseKindParam = (raw: string | null): ServiceRequestKind | null => {
  if (raw === "OPEN_REQUEST" || raw === "DIRECT_INQUIRY") return raw;
  if (raw === "OPEN") return "OPEN_REQUEST";
  if (raw === "DIRECT") return "DIRECT_INQUIRY";
  return null;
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
  const [rangeFrom, setRangeFrom] = useState<JalaliYmd | null>(null);
  const [rangeTo, setRangeTo] = useState<JalaliYmd | null>(null);
  const [windowError, setWindowError] = useState<string | null>(null);

  const [kindParam] = useQueryState("kind", parseAsString);
  const [visibilityParam] = useQueryState("visibility", parseAsString);
  const [serviceProfileIdParam] = useQueryState(
    "serviceProfileId",
    parseAsInteger,
  );
  const [businessIdParam] = useQueryState("businessId", parseAsInteger);
  const [offeringId] = useQueryState("offeringId", parseAsInteger);
  const [titleParam] = useQueryState("title", parseAsString);
  const [fromParam] = useQueryState("from", parseAsString);
  const [toParam] = useQueryState("to", parseAsString);

  const serviceProfileId =
    (serviceProfileIdParam != null && serviceProfileIdParam > 0
      ? serviceProfileIdParam
      : null) ??
    (businessIdParam != null && businessIdParam > 0 ? businessIdParam : null);

  const kindFromQuery =
    parseKindParam(kindParam) ??
    parseKindParam(visibilityParam) ??
    null;

  const kind: ServiceRequestKind = resolveServiceRequestKind({
    kind: kindFromQuery ?? undefined,
    visibility:
      serviceProfileId != null
        ? "DIRECT"
        : visibilityParam === "DIRECT"
          ? "DIRECT"
          : visibilityParam === "OPEN"
            ? "OPEN"
            : undefined,
  });

  const isDirect = kind === "DIRECT_INQUIRY";
  const mapRequired = config.locationPolicy === "LIVE";
  const defaultTitle =
    titleParam?.trim() ||
    (isDirect
      ? `استعلام خدمت ${config.shortLabelFa}`
      : `درخواست عمومی ${config.shortLabelFa}`);

  const availabilityQuery = useServicePublicAvailability(
    serviceProfileId ?? 0,
    undefined,
    isDirect && (serviceProfileId ?? 0) > 0,
  );
  const calendarSlots = useMemo(
    () => availabilityQuery.data?.data ?? [],
    [availabilityQuery.data?.data],
  );
  const outages = useMemo(() => {
    const list = availabilityQuery.data?.outages;
    if (Array.isArray(list) && list.length > 0) return list;
    const active = availabilityQuery.data?.activeOutage;
    return active ? [active] : [];
  }, [availabilityQuery.data?.outages, availabilityQuery.data?.activeOutage]);

  useEffect(() => {
    if (!fromParam) return;
    const from = isoToJalaliYmd(fromParam);
    if (!from) return;
    setRangeFrom(from);
    const to = toParam ? isoToJalaliYmd(toParam) : from;
    setRangeTo(to);
  }, [fromParam, toParam]);

  const form = useForm<FormValues>({
    defaultValues: {
      title: defaultTitle,
      description: "",
      provinceId: 0,
      cityId: 0,
      jobAddress: "",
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
          kind,
          targetServiceProfileId: serviceProfileId,
          targetOfferingId: offeringId,
          title: titleParam,
          windowFrom: fromParam,
          windowTo: toParam,
        }),
      ),
    );
  }, [
    category,
    fromParam,
    isAuthenticated,
    kind,
    offeringId,
    profileLoading,
    serviceProfileId,
    titleParam,
    toParam,
  ]);

  useEffect(() => {
    form.setValue("title", defaultTitle);
  }, [defaultTitle, form]);

  const provinceLabel = provinces.find((p) => p.id === provinceId)?.name;
  const cityLabel = cities.find((c) => c.id === cityId)?.name;

  const heroHint = useMemo(() => {
    if (isDirect) {
      return serviceProfileId
        ? "این استعلام فقط برای همان خدمات‌دهنده ارسال می‌شود."
        : "استعلام مستقیم — هدف مشخص نیست؛ از صفحه پروفایل دوباره وارد شوید.";
    }
    return "درخواست عمومی برای ارائه‌دهندگان این دسته منتشر می‌شود تا پیشنهاد قیمت بفرستند.";
  }, [isDirect, serviceProfileId]);

  const onSubmit = form.handleSubmit((values) => {
    if (!rangeFrom || !rangeTo) {
      setWindowError("بازه زمانی ترجیحی را از تقویم انتخاب کنید");
      return;
    }
    setWindowError(null);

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
    if (isDirect && !serviceProfileId) {
      form.setError("title", {
        message: "هدف استعلام مشخص نیست — از صفحه خدمات‌دهنده دوباره وارد شوید",
      });
      return;
    }

    createJob.mutate(
      {
        category,
        kind,
        targetServiceProfileId: isDirect
          ? serviceProfileId ?? undefined
          : undefined,
        targetOfferingId: isDirect ? offeringId ?? undefined : undefined,
        title: values.title.trim(),
        description: values.description.trim() || undefined,
        cityId: values.cityId > 0 ? values.cityId : undefined,
        jobLatitude: values.latitude,
        jobLongitude: values.longitude,
        jobAddress: values.jobAddress?.trim() || undefined,
        windowFrom: jalaliDayStartIso(rangeFrom),
        windowTo: jalaliDayEndExclusiveIso(rangeTo),
        areaHectare: values.areaHectare
          ? Number(values.areaHectare)
          : undefined,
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
    const submittedKind = resolveServiceRequestKind(submitted);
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
            {submittedKind === "DIRECT_INQUIRY"
              ? "استعلام ارسال شد"
              : "درخواست خدمت ثبت شد"}
          </h1>
          <p className="mt-2 text-[13px] leading-7 text-muted-foreground">
            {submittedKind === "DIRECT_INQUIRY"
              ? "خدمات‌دهنده به‌زودی پیشنهاد قیمت ارسال می‌کند."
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
                {SERVICE_REQUEST_KIND_LABELS[submittedKind]}
              </span>
            </div>
          </div>

          <div className="mt-8 space-y-2">
            <Button
              className="h-12 w-full rounded-2xl text-[14px] font-bold"
              onClick={() => router.push(serviceJobDetailPath(submitted.id))}
            >
              {submittedKind === "DIRECT_INQUIRY"
                ? "مشاهده استعلام و پیشنهادها"
                : "مشاهده درخواست و پیشنهادها"}
            </Button>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => router.push(serviceJobsPath("mine"))}
            >
              {submittedKind === "DIRECT_INQUIRY"
                ? "همه استعلام‌ها و درخواست‌های من"
                : "همه درخواست‌های من"}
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
        title={
          isDirect
            ? `استعلام ${config.shortLabelFa}`
            : `درخواست عمومی ${config.shortLabelFa}`
        }
        subtitle={
          isDirect ? "ارسال مستقیم به خدمات‌دهنده" : "انتشار برای همه ارائه‌دهندگان"
        }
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
                  {SERVICE_REQUEST_KIND_LABELS[kind]}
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
            <section className="space-y-3 rounded-2xl border border-emerald-200/80 bg-card p-4 shadow-sm ring-1 ring-emerald-950/5">
              <h2 className="text-[13px] font-bold">بازه زمانی ترجیحی</h2>
              <p className="text-[11px] leading-5 text-muted-foreground">
                بازه دلخواه را انتخاب کنید — حتی اگر آن روز برای خدمات‌دهنده مشغول
                باشد.
              </p>
              {availabilityQuery.isLoading && isDirect ? (
                <div className="flex h-48 items-center justify-center rounded-3xl border border-border/60 bg-muted/30">
                  <Loader2 className="size-5 animate-spin text-primary" />
                </div>
              ) : (
                <ServiceAvailabilityCalendar
                  mode="range-pick"
                  slots={isDirect ? calendarSlots : []}
                  outages={isDirect ? outages : []}
                  selectedFrom={rangeFrom}
                  selectedTo={rangeTo}
                  onRangeChange={(from, to) => {
                    setRangeFrom(from);
                    setRangeTo(to);
                    setWindowError(null);
                  }}
                />
              )}
              {windowError ? (
                <p className="text-[12px] text-destructive">{windowError}</p>
              ) : null}
            </section>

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
              <FormField
                control={form.control}
                name="areaHectare"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>مساحت (هکتار) — اختیاری</FormLabel>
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
            </section>

            <section className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
              <h2 className="flex items-center gap-1.5 text-[13px] font-bold">
                <MapPin className="size-4 text-primary" />
                محل انجام کار
              </h2>
              <MobileSearchPickerRow
                label="استان و شهر (اختیاری)"
                value={
                  provinceLabel && cityLabel
                    ? `${provinceLabel}، ${cityLabel}`
                    : provinceLabel || ""
                }
                placeholder="انتخاب موقعیت"
                onClick={() => setLocationOpen(true)}
              />

              {mapRequired ? (
                <>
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
                    required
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
                  <p className="text-[11px] leading-5 text-muted-foreground">
                    موقعیت مزرعه الزامی است؛ پس از پذیرش و شروع کار، ارائه‌دهنده روی
                    همین نقطه به‌عنوان مشغول نمایش داده می‌شود.
                  </p>
                </>
              ) : (
                <p className="text-[11px] leading-5 text-muted-foreground">
                  برای این دسته پین نقشه لازم نیست؛ شهر اختیاری است.
                </p>
              )}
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
            ) : isDirect ? (
              "ارسال استعلام"
            ) : (
              "ثبت درخواست عمومی"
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
        }}
      />
    </div>
  );
};
