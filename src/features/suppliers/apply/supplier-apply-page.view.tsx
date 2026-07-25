"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsInteger, parseAsStringEnum, useQueryState } from "nuqs";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Loader2,
  MapPin,
  XCircle,
} from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { ChipSearchMultiSelect } from "@/components/chip-search-multi-select";
import { SearchMultiSelect } from "@/components/search-multi-select";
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
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { useListingFormWizardStep } from "@/features/listings/create/use-listing-form-wizard";
import {
  SUPPLIER_APPLY_STEP_FIELDS,
  SUPPLIER_APPLY_STEPS,
  isSupplierApplyStepReady,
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

const CATEGORY_VALUES = ["SUPPLIER", "DRONE", "COMBINE"] as const;

const COVERAGE_NATIONWIDE = "__nationwide__";
const COVERAGE_EXPORT = "__export__";

const RequiredMark = () => (
  <span className="text-destructive" aria-hidden>
    *
  </span>
);

const RequiredFieldLabel = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center gap-1">
    <RequiredMark />
    <span>{children}</span>
  </span>
);

export const SupplierApplyPageView = () => {
  const router = useRouter();
  const [categoryParam] = useQueryState(
    "category",
    parseAsStringEnum([...CATEGORY_VALUES]).withDefault("SUPPLIER"),
  );
  const [applicationIdParam] = useQueryState("applicationId", parseAsInteger);
  const applicationCategory = categoryParam;
  const applicationId = applicationIdParam && applicationIdParam > 0 ? applicationIdParam : null;

  const { data: profile } = useProfile();
  const { data: existing, isLoading: existingLoading } = useMySupplierApplication(
    true,
    applicationCategory,
  );
  const { mutate: createApplication, isPending: isCreating } = useCreateSupplierApplication();
  const { mutate: updateApplication, isPending: isUpdating } = useUpdateSupplierApplication();
  const isPending = isCreating || isUpdating;

  const exitApply = useCallback(() => {
    router.push("/profile/business");
  }, [router]);

  const {
    stepIndex,
    currentStep,
    goToPreviousStep,
    goToNextStep,
  } = useListingFormWizardStep(SUPPLIER_APPLY_STEPS, {
    onExit: exitApply,
  });

  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: catalogProducts = [] } = useCatalogProducts();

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
      termsAccepted: true,
    },
    mode: "onChange",
  });

  const watchedValues = form.watch();
  const canProceed = isSupplierApplyStepReady(currentStep.id, watchedValues);

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId || null);

  const supplySuggestions = useMemo(() => {
    const fromCatalog = catalogProducts.map((item) => item.name).filter(Boolean);
    return fromCatalog.length > 0 ? fromCatalog : SUPPLY_FALLBACK;
  }, [catalogProducts]);

  const productOptions = useMemo(
    () => supplySuggestions.map((name) => ({ id: name, label: name })),
    [supplySuggestions],
  );

  const roleOptions = useMemo(
    () => SUPPLIER_ROLES.map((role) => ({ id: role, label: SUPPLIER_ROLE_LABELS[role] })),
    [],
  );

  const scopeOptions = useMemo(
    () =>
      SUPPLIER_ACTIVITY_SCOPES.map((scope) => ({
        id: scope,
        label: SUPPLIER_ACTIVITY_SCOPE_LABELS[scope],
      })),
    [],
  );

  const coverageOptions = useMemo(
    () => [
      { id: COVERAGE_NATIONWIDE, label: "سراسر ایران" },
      { id: COVERAGE_EXPORT, label: "صادرات" },
      ...provinces.map((province) => ({
        id: String(province.id),
        label: province.name,
      })),
    ],
    [provinces],
  );

  const coverageNationwide = form.watch("coverageNationwide");
  const coverageExport = form.watch("coverageExport");
  const coverageProvinceIds = form.watch("coverageProvinceIds");

  const coverageValue = useMemo(() => {
    const selected: string[] = [];
    if (coverageNationwide) selected.push(COVERAGE_NATIONWIDE);
    if (coverageExport) selected.push(COVERAGE_EXPORT);
    for (const id of coverageProvinceIds) {
      selected.push(String(id));
    }
    return selected;
  }, [coverageNationwide, coverageExport, coverageProvinceIds]);

  const setCoverageValue = (selected: string[]) => {
    form.setValue("coverageNationwide", selected.includes(COVERAGE_NATIONWIDE), {
      shouldValidate: true,
    });
    form.setValue("coverageExport", selected.includes(COVERAGE_EXPORT), {
      shouldValidate: true,
    });
    form.setValue(
      "coverageProvinceIds",
      selected
        .filter((id) => id !== COVERAGE_NATIONWIDE && id !== COVERAGE_EXPORT)
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id) && id > 0),
      { shouldValidate: true },
    );
  };

  useEffect(() => {
    if (existing || prefilled) return;
    if (!profile?.phone) return;
    form.setValue("contactPhone", profile.phone, { shouldValidate: true });
  }, [existing, form, prefilled, profile]);

  useEffect(() => {
    if (!existing || prefilled) return;
    if (existing.status !== "REJECTED" && existing.status !== "CHANGES_REQUESTED") return;
    if (applicationId && existing.id !== applicationId) return;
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
      termsAccepted: true,
    });
    setEditMode(true);
    setPrefilled(true);
  }, [applicationId, existing, form, prefilled, provincesLoading]);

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
    if (!canProceed) return;
    await goToNextStep(validateCurrentStep);
  };

  const goBack = () => {
    goToPreviousStep();
  };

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

  const submitValues = (values: SupplierApplyFormValues) => {
    const payload = buildPayload(values);
    if (editMode && existing) {
      updateApplication(
        { applicationId: existing.id, ...payload, keptDocumentPaths: [] },
        { onSuccess: () => exitApply() },
      );
      return;
    }
    createApplication(payload, { onSuccess: () => exitApply() });
  };

  /** Enter advances steps; submit only on the last (review) step — never skip review. */
  const onFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canProceed) return;
    if (stepIndex < SUPPLIER_APPLY_STEPS.length - 1) {
      void goNext();
      return;
    }
    void form.handleSubmit(submitValues)(event);
  };

  if (applicationCategory !== "SUPPLIER") {
    return (
      <StatusScreen
        onBack={exitApply}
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
      <StatusScreen onBack={exitApply} title="درخواست شما" subtitle="وضعیت بررسی">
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
      <StatusScreen onBack={exitApply} title="تأیید شد" subtitle="کسب‌وکار فعال است">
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
            onClick={goBack}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            aria-label="بازگشت"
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
        <form onSubmit={onFormSubmit} className="px-4 pt-4">
          {currentStep.id === "intro" ? (
            <div className="space-y-4">
              <p className="text-[12px] leading-6 text-muted-foreground">
                شما در حال ثبت درخواست فعالیت به‌عنوان تأمین‌کننده محصولات در اول کشاورز هستید. پس از بررسی
                کارشناسان، درخواست تأیید یا رد می‌شود.
              </p>
              <FormField
                control={form.control}
                name="displayName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <RequiredFieldLabel>نام کسب‌وکار</RequiredFieldLabel>
                    </FormLabel>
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
                required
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
                    <FormLabel>
                      <RequiredFieldLabel>شماره تماس متقاضی</RequiredFieldLabel>
                    </FormLabel>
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
                    <FormControl>
                      <ChipSearchMultiSelect
                        label="نوع تأمین‌کننده"
                        required
                        hint="می‌توانید چند مورد را انتخاب کنید"
                        placeholder="انتخاب نوع تأمین‌کننده"
                        options={roleOptions}
                        value={field.value}
                        onChange={field.onChange}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="activityScopes"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <ChipSearchMultiSelect
                        label="حوزه فعالیت"
                        required
                        placeholder="خرید، فروش، صادرات..."
                        options={scopeOptions}
                        value={field.value}
                        onChange={field.onChange}
                        disabled={isPending}
                      />
                    </FormControl>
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
                      <SearchMultiSelect
                        label="محصولات قابل تأمین"
                        required
                        hint="جستجو کنید و انتخاب کنید؛ در صورت نیاز مورد جدید بسازید"
                        placeholder="انتخاب محصولات"
                        searchPlaceholder="جستجوی محصول..."
                        options={productOptions}
                        value={field.value}
                        onChange={field.onChange}
                        allowCustom
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <p className="text-sm font-medium">حداکثر ظرفیت تأمین</p>
                <p className="text-[11px] text-muted-foreground">اختیاری ولی برای بررسی ادمین مفید است</p>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <FormField
                    control={form.control}
                    name="capacityAmount"
                    render={({ field }) => (
                      <FormItem className="col-span-1">
                        <FormControl>
                          <Input dir="ltr" inputMode="decimal" placeholder="100" className="rounded-xl" {...field} />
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
                            className="h-10 w-full rounded-xl border border-input bg-background px-2 text-sm"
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
                            className="h-10 w-full rounded-xl border border-input bg-background px-2 text-sm"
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
                render={() => (
                  <FormItem>
                    <FormControl>
                      <SearchMultiSelect
                        label="مناطق تحت پوشش"
                        required
                        hint="سراسر ایران، صادرات یا استان‌های موردنظر را جستجو و انتخاب کنید"
                        placeholder="انتخاب محدوده پوشش"
                        searchPlaceholder="جستجوی استان..."
                        options={coverageOptions}
                        value={coverageValue}
                        onChange={setCoverageValue}
                        allowCustom={false}
                        maxItems={40}
                        disabled={isPending}
                      />
                    </FormControl>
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
                      <Input type="number" placeholder="۵" className="rounded-xl" {...field} />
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
                      <Input dir="ltr" placeholder="@business" className="rounded-xl" {...field} />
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
                      <Input dir="ltr" placeholder="@business" className="rounded-xl" {...field} />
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
                      <Input dir="ltr" placeholder="09..." className="rounded-xl" {...field} />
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
                      <Input dir="ltr" placeholder="https://" className="rounded-xl" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          ) : null}

          {currentStep.id === "review" ? (
            <div className="space-y-5">
              <div>
                <h2 className="text-[15px] font-bold">بازبینی و ارسال</h2>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  خلاصه اطلاعات را بررسی کنید و ارسال کنید
                </p>
              </div>

              <div className="space-y-3.5 text-sm">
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
                    <label className="flex items-start gap-2.5 text-[12px] leading-6">
                      <input
                        type="checkbox"
                        className="mt-1 size-4 shrink-0 accent-emerald-600"
                        checked={field.value}
                        onChange={(event) => field.onChange(event.target.checked)}
                      />
                      <span className="inline-flex items-start gap-1">
                        <RequiredMark />
                        <span>اطلاعات وارد شده صحیح است و قوانین اول کشاورز را می‌پذیرم.</span>
                      </span>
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
                <Button
                  type="button"
                  className={cn(
                    "flex-1",
                    !canProceed &&
                      "bg-muted text-muted-foreground hover:bg-muted hover:text-muted-foreground disabled:opacity-100",
                  )}
                  disabled={!canProceed}
                  onClick={() => void goNext()}
                >
                  ادامه
                  <ArrowLeft className="size-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  className={cn(
                    "flex-1",
                    !canProceed &&
                      "bg-muted text-muted-foreground hover:bg-muted hover:text-muted-foreground disabled:opacity-100",
                  )}
                  disabled={!canProceed || isPending}
                  onClick={() => void form.handleSubmit(submitValues)()}
                >
                  {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                  {editMode ? "ارسال مجدد" : "ارسال درخواست"}
                </Button>
              )}
              {stepIndex > 0 ? (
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
  <div className="flex items-start justify-between gap-4">
    <span className="shrink-0 text-[12px] text-muted-foreground">{label}</span>
    <span className="max-w-[70%] text-left text-[13px] font-medium leading-6">{value}</span>
  </div>
);
