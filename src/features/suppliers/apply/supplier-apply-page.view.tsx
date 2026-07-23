"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Loader2,
  MapPin,
  XCircle,
} from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { ProvinceMultiSelect } from "@/components/province-multi-select";
import { TagChipInput } from "@/components/tag-chip-input";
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
import { useCreateSupplierApplication } from "@/features/businesses/api/use-create-supplier-application.api";
import { useMySupplierApplication } from "@/features/businesses/api/use-my-supplier-application.api";
import { useUpdateSupplierApplication } from "@/features/businesses/api/use-update-supplier-application.api";
import type { SupplierApplicationCategory } from "@/features/businesses/types";
import { SUPPLIER_APPLICATION_CATEGORY_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import { useCatalogProducts } from "@/features/catalog/api/use-catalog-products.api";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { profileDisplayName } from "@/features/profile/profile.utils";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import {
  SUPPLIER_APPLY_STEP_FIELDS,
  SUPPLIER_APPLY_STEPS,
  supplierApplySchema,
  type SupplierApplyFormValues,
} from "@/features/suppliers/apply/api/create-supplier-application.schema";
import {
  SUPPLIER_ACTIVITY_SCOPE_LABELS,
  SUPPLIER_ACTIVITY_SCOPES,
  SUPPLIER_CAPACITY_PERIOD_LABELS,
  SUPPLIER_CAPACITY_PERIODS,
  SUPPLIER_CAPACITY_UNIT_LABELS,
  SUPPLIER_CAPACITY_UNITS,
  SUPPLIER_ROLE_LABELS,
  SUPPLIER_ROLES,
} from "@/features/suppliers/apply/supplier-apply.constants";
import { cn } from "@/lib/utils";

const SUPPLY_FALLBACK = ["گندم", "جو", "ذرت", "برنج", "نهاده دامی", "کود شیمیایی", "صیفی‌جات"];

const resolveCategory = (categoryParam: string | null): SupplierApplicationCategory => {
  if (categoryParam === "DRONE" || categoryParam === "COMBINE" || categoryParam === "SUPPLIER") {
    return categoryParam;
  }
  return "SUPPLIER";
};

const toggleInList = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((value) => value !== item) : [...list, item];

export const SupplierApplyPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const applicationCategory = resolveCategory(searchParams.get("category"));
  const applicationIdParam = Number(searchParams.get("applicationId") || 0) || null;

  const { data: profile } = useProfile();
  const { data: existing, isLoading: existingLoading } = useMySupplierApplication(
    true,
    applicationCategory,
  );
  const { mutate: createApplication, isPending: isCreating } = useCreateSupplierApplication();
  const { mutate: updateApplication, isPending: isUpdating } = useUpdateSupplierApplication();
  const isPending = isCreating || isUpdating;

  const [stepIndex, setStepIndex] = useState(0);
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: catalogProducts = [] } = useCatalogProducts();
  const currentStep = SUPPLIER_APPLY_STEPS[stepIndex]!;

  const form = useForm<SupplierApplyFormValues>({
    resolver: zodResolver(supplierApplySchema) as Resolver<SupplierApplyFormValues>,
    defaultValues: {
      displayName: "",
      description: "",
      contactPhone: "",
      websiteUrl: "",
      instagramUrl: "",
      telegramUrl: "",
      whatsappPhone: "",
      provinceId: 0,
      cityId: 0,
      supplierRoles: [],
      activityScopes: [],
      interestTags: [],
      capacityAmount: "",
      capacityUnit: "TON",
      capacityPeriod: "DAY",
      coverageProvinceIds: [],
      coverageNationwide: false,
      coverageExport: false,
      yearsOfExperience: "",
      termsAccepted: false,
    },
    mode: "onChange",
  });

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId || null);

  const supplySuggestions = useMemo(() => {
    const fromCatalog = catalogProducts.map((item) => item.name).filter(Boolean);
    return fromCatalog.length > 0 ? fromCatalog : SUPPLY_FALLBACK;
  }, [catalogProducts]);

  useEffect(() => {
    if (existing || prefilled) return;
    if (!profile?.phone) return;
    form.setValue("contactPhone", profile.phone, { shouldValidate: true });
    const name = profileDisplayName(profile);
    if (name) form.setValue("displayName", name);
  }, [existing, form, prefilled, profile]);

  useEffect(() => {
    if (!existing || prefilled) return;
    if (existing.status !== "REJECTED" && existing.status !== "CHANGES_REQUESTED") return;
    if (applicationIdParam && existing.id !== applicationIdParam) return;
    if (provincesLoading) return;

    form.reset({
      displayName: existing.displayName ?? "",
      description: existing.description ?? "",
      contactPhone: existing.contactPhone,
      websiteUrl: existing.websiteUrl ?? "",
      instagramUrl: existing.instagramUrl ?? "",
      telegramUrl: existing.telegramUrl ?? "",
      whatsappPhone: existing.whatsappPhone ?? "",
      provinceId: existing.provinceId ?? 0,
      cityId: existing.cityId ?? 0,
      supplierRoles: (existing.supplierRoles as SupplierApplyFormValues["supplierRoles"]) ?? [],
      activityScopes: (existing.activityScopes as SupplierApplyFormValues["activityScopes"]) ?? [],
      interestTags: existing.interestTags ?? [],
      capacityAmount: existing.capacityAmount != null ? String(existing.capacityAmount) : "",
      capacityUnit: existing.capacityUnit ?? "TON",
      capacityPeriod: existing.capacityPeriod ?? "DAY",
      coverageProvinceIds: existing.coverageProvinceIds ?? [],
      coverageNationwide: Boolean(existing.coverageNationwide),
      coverageExport: Boolean(existing.coverageExport),
      yearsOfExperience:
        existing.yearsOfExperience != null ? String(existing.yearsOfExperience) : "",
      termsAccepted: false,
    });
    setEditMode(true);
    setPrefilled(true);
  }, [applicationIdParam, existing, form, prefilled, provincesLoading]);

  const provinceLabel = useMemo(
    () => provinces.find((p) => p.id === provinceId)?.name ?? null,
    [provinces, provinceId],
  );
  const cityLabel = useMemo(
    () => cities.find((c) => c.id === cityId)?.name ?? null,
    [cities, cityId],
  );
  const locationLabel =
    provinceLabel && cityLabel ? `${provinceLabel}، ${cityLabel}` : provinceLabel;

  const validateCurrentStep = async () => {
    if (currentStep.id === "review") return true;
    const fields = SUPPLIER_APPLY_STEP_FIELDS[currentStep.id];
    return form.trigger(fields);
  };

  const goNext = async () => {
    const ok = await validateCurrentStep();
    if (!ok) return;
    setStepIndex((index) => Math.min(index + 1, SUPPLIER_APPLY_STEPS.length - 1));
  };

  const goBack = () => setStepIndex((index) => Math.max(index - 1, 0));

  const buildPayload = (values: SupplierApplyFormValues) => ({
    applicationCategory,
    displayName: values.displayName,
    description: values.description || undefined,
    contactPhone: values.contactPhone,
    websiteUrl: values.websiteUrl || undefined,
    instagramUrl: values.instagramUrl || undefined,
    telegramUrl: values.telegramUrl || undefined,
    whatsappPhone: values.whatsappPhone || undefined,
    provinceId: values.provinceId,
    cityId: values.cityId,
    supplierRoles: values.supplierRoles,
    activityScopes: values.activityScopes,
    interestTags: values.interestTags,
    capacityAmount: values.capacityAmount ? Number(values.capacityAmount) : undefined,
    capacityUnit: values.capacityAmount ? values.capacityUnit : undefined,
    capacityPeriod: values.capacityAmount ? values.capacityPeriod : undefined,
    coverageProvinceIds: values.coverageProvinceIds,
    coverageNationwide: values.coverageNationwide,
    coverageExport: values.coverageExport,
    yearsOfExperience: values.yearsOfExperience ? Number(values.yearsOfExperience) : undefined,
    termsAccepted: values.termsAccepted,
    documents: [] as File[],
  });

  const handleSubmit = form.handleSubmit((values) => {
    const payload = buildPayload(values);
    if (editMode && existing) {
      updateApplication(
        { applicationId: existing.id, ...payload, keptDocumentPaths: [] },
        { onSuccess: () => router.push("/profile/business") },
      );
      return;
    }
    createApplication(payload, { onSuccess: () => router.push("/profile/business") });
  });

  if (applicationCategory !== "SUPPLIER") {
    return (
      <StatusScreen
        onBack={() => router.push("/profile/business")}
        title="ثبت درخواست خدمات"
        subtitle={SUPPLIER_APPLICATION_CATEGORY_LABELS[applicationCategory]}
      >
        <div className="space-y-4 px-4 pt-6">
          <p className="text-sm text-muted-foreground">
            برای ثبت خدمات پهپاد و کمباین از مسیر ماشین‌ها استفاده کنید. این فرم مخصوص تأمین‌کننده محصول است.
          </p>
          <Button asChild className="w-full">
            <Link href={applicationCategory === "DRONE" ? "/equipment/new?kind=DRONE" : "/equipment/new?kind=COMBINE"}>
              ادامه ثبت خدمت
            </Link>
          </Button>
        </div>
      </StatusScreen>
    );
  }

  if (existingLoading) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  if (existing?.status === "PENDING") {
    return (
      <StatusScreen onBack={() => router.push("/profile/business")} title="درخواست شما" subtitle="وضعیت بررسی">
        <div className="mx-4 mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
          <Clock3 className="mx-auto size-10 text-amber-600" />
          <h2 className="mt-3 text-base font-bold text-amber-900">در حال بررسی</h2>
          <p className="mt-2 text-sm text-amber-800">
            درخواست «{existing.displayName}» ثبت شد و توسط کارشناسان اول کشاورز بررسی می‌شود.
          </p>
        </div>
      </StatusScreen>
    );
  }

  if (existing?.status === "APPROVED") {
    return (
      <StatusScreen onBack={() => router.push("/profile/business")} title="تأیید شد" subtitle="کسب‌وکار فعال است">
        <div className="mx-4 mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
          <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-emerald-900">درخواست تأیید شد</h2>
          <p className="mt-2 text-sm text-emerald-800">
            اکنون می‌توانید پروفایل تخصصی کسب‌وکار را تکمیل کنید.
          </p>
          <Button asChild className="mt-4 w-full">
            <Link href={existing.businessProfileId ? `/profile/business/${existing.businessProfileId}` : "/profile/business"}>
              مدیریت کسب‌وکار
            </Link>
          </Button>
        </div>
      </StatusScreen>
    );
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => (stepIndex === 0 ? router.push("/profile/business") : goBack())}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-[15px] font-bold">ثبت تأمین‌کننده محصول</h1>
            <p className="text-[11px] text-muted-foreground">
              مرحله {(stepIndex + 1).toLocaleString("fa-IR")} از{" "}
              {SUPPLIER_APPLY_STEPS.length.toLocaleString("fa-IR")} · {currentStep.label}
            </p>
          </div>
        </div>
        <div className="flex gap-1 px-4 pb-3">
          {SUPPLIER_APPLY_STEPS.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                index <= stepIndex ? "bg-emerald-600" : "bg-muted",
              )}
            />
          ))}
        </div>
      </header>

      {(existing?.status === "REJECTED" || existing?.status === "CHANGES_REQUESTED") && editMode ? (
        <div
          className={cn(
            "mx-4 mt-3 rounded-xl border px-3 py-2.5 text-[12px]",
            existing.status === "CHANGES_REQUESTED"
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : "border-red-200 bg-red-50 text-red-800",
          )}
        >
          <div className="flex items-start gap-2">
            <XCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">
                {existing.status === "CHANGES_REQUESTED" ? "نیاز به اصلاح" : "درخواست رد شده"}
              </p>
              {existing.rejectReason ? <p className="mt-1 opacity-90">{existing.rejectReason}</p> : null}
            </div>
          </div>
        </div>
      ) : null}

      <Form {...form}>
        <form onSubmit={handleSubmit} className="px-4 pt-4">
          {currentStep.id === "intro" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 px-3.5 py-3 text-[12px] leading-6 text-emerald-900">
                شما در حال ثبت درخواست فعالیت به‌عنوان تأمین‌کننده محصولات در اول کشاورز هستید. پس از بررسی
                کارشناسان، درخواست تأیید یا رد می‌شود.
              </div>
              <FormField
                control={form.control}
                name="displayName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>نام کسب‌وکار</FormLabel>
                    <FormControl>
                      <Input placeholder="مثلاً بازرگانی جنوب" {...field} />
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
                    <FormLabel>معرفی کوتاه (اختیاری)</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="در یک یا دو جمله کسب‌وکار خود را معرفی کنید"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <MobileSearchPickerRow
                label="محل فعالیت"
                value={locationLabel}
                placeholder="انتخاب استان و شهر"
                icon={<MapPin className="h-5 w-5" />}
                isLoading={provincesLoading}
                onClick={() => setLocationSheetOpen(true)}
              />
              {form.formState.errors.provinceId || form.formState.errors.cityId ? (
                <p className="text-[12px] text-destructive">
                  {form.formState.errors.cityId?.message || form.formState.errors.provinceId?.message}
                </p>
              ) : null}
              <FormField
                control={form.control}
                name="contactPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>شماره تماس متقاضی</FormLabel>
                    <FormControl>
                      <Input dir="ltr" {...field} />
                    </FormControl>
                    <p className="text-[11px] text-muted-foreground">از اطلاعات حساب کاربری قابل ویرایش است</p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          ) : null}

          {currentStep.id === "activity" ? (
            <div className="space-y-5">
              <FormField
                control={form.control}
                name="supplierRoles"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>نوع تأمین‌کننده</FormLabel>
                    <div className="flex flex-wrap gap-1.5">
                      {SUPPLIER_ROLES.map((role) => {
                        const selected = field.value.includes(role);
                        return (
                          <button
                            key={role}
                            type="button"
                            onClick={() => field.onChange(toggleInList(field.value, role))}
                            className={cn(
                              "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                              selected
                                ? "border-emerald-600 bg-emerald-600 text-white"
                                : "border-border bg-background text-foreground",
                            )}
                          >
                            {selected ? <Check className="me-1 inline size-3" /> : null}
                            {SUPPLIER_ROLE_LABELS[role]}
                          </button>
                        );
                      })}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="activityScopes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>حوزه فعالیت</FormLabel>
                    <div className="flex flex-wrap gap-1.5">
                      {SUPPLIER_ACTIVITY_SCOPES.map((scope) => {
                        const selected = field.value.includes(scope);
                        return (
                          <button
                            key={scope}
                            type="button"
                            onClick={() => field.onChange(toggleInList(field.value, scope))}
                            className={cn(
                              "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                              selected
                                ? "border-emerald-600 bg-emerald-600 text-white"
                                : "border-border bg-background text-foreground",
                            )}
                          >
                            {SUPPLIER_ACTIVITY_SCOPE_LABELS[scope]}
                          </button>
                        );
                      })}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="interestTags"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <TagChipInput
                        label="محصولات قابل تأمین"
                        value={field.value}
                        onChange={field.onChange}
                        suggestions={supplySuggestions}
                        placeholder="جستجو یا افزودن محصول"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2 rounded-2xl border border-border p-3">
                <p className="text-sm font-medium">حداکثر ظرفیت تأمین (اختیاری ولی پیشنهادی)</p>
                <div className="grid grid-cols-3 gap-2">
                  <FormField
                    control={form.control}
                    name="capacityAmount"
                    render={({ field }) => (
                      <FormItem className="col-span-1">
                        <FormControl>
                          <Input dir="ltr" inputMode="decimal" placeholder="100" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="capacityUnit"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <select
                            className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm"
                            value={field.value ?? "TON"}
                            onChange={(event) =>
                              field.onChange(event.target.value as (typeof SUPPLIER_CAPACITY_UNITS)[number])
                            }
                          >
                            {SUPPLIER_CAPACITY_UNITS.map((unit) => (
                              <option key={unit} value={unit}>
                                {SUPPLIER_CAPACITY_UNIT_LABELS[unit]}
                              </option>
                            ))}
                          </select>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="capacityPeriod"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <select
                            className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm"
                            value={field.value ?? "DAY"}
                            onChange={(event) =>
                              field.onChange(
                                event.target.value as (typeof SUPPLIER_CAPACITY_PERIODS)[number],
                              )
                            }
                          >
                            {SUPPLIER_CAPACITY_PERIODS.map((period) => (
                              <option key={period} value={period}>
                                در {SUPPLIER_CAPACITY_PERIOD_LABELS[period]}
                              </option>
                            ))}
                          </select>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <FormMessage>{form.formState.errors.capacityUnit?.message}</FormMessage>
              </div>

              <FormField
                control={form.control}
                name="coverageProvinceIds"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <ProvinceMultiSelect
                        provinces={provinces}
                        value={field.value}
                        onChange={field.onChange}
                        loading={provincesLoading}
                        label="مناطق تحت پوشش"
                        hint="استان‌هایی که امکان تأمین و ارسال دارید"
                      />
                    </FormControl>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          form.setValue("coverageNationwide", !form.getValues("coverageNationwide"), {
                            shouldValidate: true,
                          })
                        }
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-[11px] font-semibold",
                          form.watch("coverageNationwide")
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-border bg-background",
                        )}
                      >
                        سراسر ایران
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          form.setValue("coverageExport", !form.getValues("coverageExport"), {
                            shouldValidate: true,
                          })
                        }
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-[11px] font-semibold",
                          form.watch("coverageExport")
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-border bg-background",
                        )}
                      >
                        صادرات
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="yearsOfExperience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>سابقه فعالیت (سال) — اختیاری</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="۵" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          ) : null}

          {currentStep.id === "contacts" ? (
            <div className="space-y-4">
              <p className="text-[12px] text-muted-foreground">همه موارد این مرحله اختیاری هستند.</p>
              <FormField
                control={form.control}
                name="instagramUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>اینستاگرام</FormLabel>
                    <FormControl>
                      <Input dir="ltr" placeholder="@business" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="telegramUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>تلگرام</FormLabel>
                    <FormControl>
                      <Input dir="ltr" placeholder="@business" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="whatsappPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>واتساپ (اگر متفاوت است)</FormLabel>
                    <FormControl>
                      <Input dir="ltr" placeholder="09..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="websiteUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>وب‌سایت</FormLabel>
                    <FormControl>
                      <Input dir="ltr" placeholder="https://" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          ) : null}

          {currentStep.id === "review" ? (
            <div className="space-y-4">
              <div className="text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <CheckCircle2 className="size-6" />
                </span>
                <h2 className="mt-3 text-[15px] font-bold">بازبینی و ارسال درخواست</h2>
                <p className="mt-1 text-[12px] text-muted-foreground">خلاصه اطلاعات را بررسی کنید</p>
              </div>
              <div className="divide-y divide-border/60 rounded-2xl border border-border bg-card px-4 text-sm [&>div]:py-3">
                <ReviewRow label="نام کسب‌وکار" value={form.getValues("displayName")} />
                <ReviewRow label="محل فعالیت" value={locationLabel ?? "—"} />
                <ReviewRow
                  label="نوع تأمین"
                  value={form
                    .getValues("supplierRoles")
                    .map((role) => SUPPLIER_ROLE_LABELS[role])
                    .join("، ") || "—"}
                />
                <ReviewRow
                  label="محصولات"
                  value={form.getValues("interestTags").join("، ") || "—"}
                />
                <ReviewRow
                  label="ظرفیت"
                  value={
                    form.getValues("capacityAmount")
                      ? `${form.getValues("capacityAmount")} ${SUPPLIER_CAPACITY_UNIT_LABELS[form.getValues("capacityUnit") ?? "TON"]} در ${SUPPLIER_CAPACITY_PERIOD_LABELS[form.getValues("capacityPeriod") ?? "DAY"]}`
                      : "—"
                  }
                />
                <ReviewRow
                  label="پوشش"
                  value={[
                    form.getValues("coverageNationwide") ? "سراسر ایران" : null,
                    form.getValues("coverageExport") ? "صادرات" : null,
                    ...form
                      .getValues("coverageProvinceIds")
                      .map((id) => provinces.find((p) => p.id === id)?.name)
                      .filter(Boolean),
                  ]
                    .filter(Boolean)
                    .join("، ") || "—"}
                />
                <ReviewRow
                  label="سابقه"
                  value={
                    form.getValues("yearsOfExperience")
                      ? `${form.getValues("yearsOfExperience")} سال`
                      : "—"
                  }
                />
              </div>
              <FormField
                control={form.control}
                name="termsAccepted"
                render={({ field }) => (
                  <FormItem>
                    <label className="flex items-start gap-2 rounded-xl border border-border bg-muted/30 p-3 text-[12px] leading-6">
                      <input
                        type="checkbox"
                        className="mt-1 size-4 accent-emerald-600"
                        checked={field.value}
                        onChange={(event) => field.onChange(event.target.checked)}
                      />
                      <span>اطلاعات وارد شده صحیح است و قوانین اول کشاورز را می‌پذیرم.</span>
                    </label>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          ) : null}

          <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
            <div className="mx-auto flex max-w-md gap-2">
              {stepIndex < SUPPLIER_APPLY_STEPS.length - 1 ? (
                <Button type="button" className="flex-1" onClick={goNext}>
                  ادامه
                  <ArrowLeft className="size-4" />
                </Button>
              ) : (
                <Button type="submit" className="flex-1" disabled={isPending}>
                  {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                  {editMode ? "ارسال مجدد" : "ارسال درخواست"}
                </Button>
              )}
              {stepIndex > 0 && stepIndex < SUPPLIER_APPLY_STEPS.length - 1 ? (
                <Button type="button" variant="outline" onClick={goBack}>
                  <ArrowRight className="size-4" />
                </Button>
              ) : null}
            </div>
          </footer>
        </form>
      </Form>

      <ProductLocationSheet
        open={locationSheetOpen}
        onOpenChange={setLocationSheetOpen}
        provinces={provinces}
        cities={cities}
        provinceId={provinceId || null}
        cityId={cityId || null}
        provincesLoading={provincesLoading}
        citiesLoading={citiesLoading}
        onProvinceChange={(id) => {
          form.setValue("provinceId", id ?? 0, { shouldValidate: true });
          form.setValue("cityId", 0);
        }}
        onCityChange={(id) => form.setValue("cityId", id ?? 0, { shouldValidate: true })}
      />
    </div>
  );
};

const StatusScreen = ({
  onBack,
  title,
  subtitle,
  children,
}: {
  onBack: () => void;
  title: string;
  subtitle: string;
  children: ReactNode;
}) => (
  <div className="mx-auto min-h-dvh w-full max-w-md bg-background" dir="rtl">
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onBack}
          className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
        >
          <ChevronRight className="size-5" />
        </button>
        <div>
          <h1 className="text-[15px] font-bold">{title}</h1>
          <p className="text-[11px] text-muted-foreground">{subtitle}</p>
        </div>
      </div>
    </header>
    <div className="pb-10">{children}</div>
  </div>
);

const ReviewRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-start justify-between gap-3">
    <span className="text-muted-foreground">{label}</span>
    <span className="max-w-[65%] text-left font-medium">{value}</span>
  </div>
);
