"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Clock3, Loader2, MapPin, Smartphone, XCircle } from "lucide-react";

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
import { useCreateSupplierApplication } from "@/features/businesses/api/use-create-supplier-application.api";
import { useMySupplierApplication } from "@/features/businesses/api/use-my-supplier-application.api";
import { useUpdateSupplierApplication } from "@/features/businesses/api/use-update-supplier-application.api";
import type { SupplierApplicationCategory } from "@/features/businesses/types";
import { SUPPLIER_APPLICATION_CATEGORY_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { profileDisplayName } from "@/features/profile/profile.utils";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { TagChipInput } from "@/components/tag-chip-input";
import { useCatalogProducts } from "@/features/catalog/api/use-catalog-products.api";
import {
  SUPPLIER_APPLY_STEP_FIELDS,
  SUPPLIER_APPLY_STEPS,
  supplierApplySchema,
  type SupplierApplyFormValues,
} from "@/features/suppliers/apply/api/create-supplier-application.schema";
import {
  DocumentUploader,
  type DocumentItem,
} from "@/features/suppliers/apply/components/document-uploader.view";
import { cn } from "@/lib/utils";

const DRONE_SERVICE_SUGGESTIONS = ["سم‌پاشی", "بذرپاشی", "مانیتورینگ مزرعه", "نقشه‌برداری"];
const COMBINE_SERVICE_SUGGESTIONS = ["برداشت گندم", "برداشت جو", "برداشت کلزا", "اجاره با اپراتور"];
const SUPPLY_FALLBACK_SUGGESTIONS = ["گندم", "جو", "ذرت", "برنج", "نهاده دامی", "کود شیمیایی"];

const resolveCategory = (
  categoryParam: string | null,
  equipmentParam: string | null,
): SupplierApplicationCategory => {
  if (categoryParam === "SUPPLIER" || categoryParam === "DRONE" || categoryParam === "COMBINE") {
    return categoryParam;
  }
  if (equipmentParam === "DRONE" || equipmentParam === "COMBINE") {
    return equipmentParam;
  }
  return "SUPPLIER";
};

export const SupplierApplyPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const applicationCategory = resolveCategory(
    searchParams.get("category"),
    searchParams.get("equipment"),
  );
  const applicationIdParam = Number(searchParams.get("applicationId") || 0) || undefined;
  const categoryLabel = SUPPLIER_APPLICATION_CATEGORY_LABELS[applicationCategory];
  const servicePrefilled = useRef(false);
  const { data: profile, isLoading: profileLoading, isError: profileError } = useProfile();
  const isAuthenticated = Boolean(profile?.id);
  const { data: existing, isLoading: existingLoading } = useMySupplierApplication(
    isAuthenticated,
    applicationCategory,
  );
  const { mutate: createApplication, isPending: isCreating } = useCreateSupplierApplication();
  const { mutate: updateApplication, isPending: isUpdating } = useUpdateSupplierApplication();
  const isPending = isCreating || isUpdating;

  const [stepIndex, setStepIndex] = useState(0);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [documentsError, setDocumentsError] = useState<string | null>(null);
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const currentStep = SUPPLIER_APPLY_STEPS[stepIndex];

  const form = useForm<SupplierApplyFormValues>({
    resolver: zodResolver(supplierApplySchema) as Resolver<SupplierApplyFormValues>,
    defaultValues: {
      description: "",
      contactPhone: "",
      contactEmail: "",
      websiteUrl: "",
      instagramUrl: "",
      telegramUrl: "",
      addressLine: "",
      serviceRadiusKm: "50",
      operatingHours: "",
      offeredServices: [],
      yearsOfExperience: "",
      licensesNotes: "",
      insuranceNotes: "",
      equipmentCapabilities:
        applicationCategory === "DRONE"
          ? ["DRONE"]
          : applicationCategory === "COMBINE"
            ? ["COMBINE"]
            : [],
      provinceId: 0,
      cityId: 0,
      capacityNotes: "",
      coverageNotes: "",
      interestTags: [],
    },
    mode: "onChange",
  });

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId || null);
  const { data: catalogProducts = [] } = useCatalogProducts();

  const supplySuggestions = useMemo(() => {
    const fromCatalog = catalogProducts.map((item) => item.name).filter(Boolean);
    return fromCatalog.length > 0 ? fromCatalog : SUPPLY_FALLBACK_SUGGESTIONS;
  }, [catalogProducts]);

  const serviceSuggestions =
    applicationCategory === "DRONE"
      ? DRONE_SERVICE_SUGGESTIONS
      : applicationCategory === "COMBINE"
        ? COMBINE_SERVICE_SUGGESTIONS
        : [];

  useEffect(() => {
    if (existing || prefilled) return;
    if (!profile?.phone) return;
    form.setValue("contactPhone", profile.phone, { shouldValidate: true });
  }, [existing, form, prefilled, profile?.phone]);

  useEffect(() => {
    if (applicationCategory === "SUPPLIER" || existing || prefilled || servicePrefilled.current) return;
    const label = applicationCategory === "DRONE" ? "خدمات پهپاد" : "خدمات کمباین";
    form.setValue(
      "equipmentCapabilities",
      applicationCategory === "DRONE" ? ["DRONE"] : ["COMBINE"],
    );
    form.setValue("offeredServices", [label]);
    form.setValue(
      "description",
      applicationCategory === "DRONE"
        ? "متقاضی ارائه خدمات پهپاد کشاورزی"
        : "متقاضی ارائه خدمات کمباین و برداشت",
    );
    servicePrefilled.current = true;
  }, [applicationCategory, existing, form, prefilled]);

  useEffect(() => {
    if (!existing || prefilled || existing.status !== "REJECTED") return;
    if (applicationIdParam && existing.id !== applicationIdParam) return;
    form.reset({
      description: existing.description ?? "",
      contactPhone: existing.contactPhone,
      contactEmail: existing.contactEmail ?? "",
      websiteUrl: existing.websiteUrl ?? "",
      instagramUrl: existing.instagramUrl ?? "",
      telegramUrl: existing.telegramUrl ?? "",
      addressLine: existing.addressLine ?? "",
      serviceRadiusKm:
        existing.serviceRadiusKm != null ? String(existing.serviceRadiusKm) : "50",
      operatingHours: existing.operatingHours ?? "",
      offeredServices: existing.offeredServices ?? [],
      yearsOfExperience:
        existing.yearsOfExperience != null ? String(existing.yearsOfExperience) : "",
      licensesNotes: existing.licensesNotes ?? "",
      insuranceNotes: existing.insuranceNotes ?? "",
      equipmentCapabilities:
        applicationCategory === "DRONE"
          ? ["DRONE"]
          : applicationCategory === "COMBINE"
            ? ["COMBINE"]
            : [],
      provinceId: existing.provinceId ?? 0,
      cityId: existing.cityId ?? 0,
      capacityNotes: existing.capacityNotes ?? "",
      coverageNotes: existing.coverageNotes ?? "",
      interestTags: existing.interestTags ?? [],
      latitude: existing.latitude != null ? Number(existing.latitude) : undefined,
      longitude: existing.longitude != null ? Number(existing.longitude) : undefined,
    });
    setDocuments(
      (existing.documents ?? []).map((doc) => ({
        source: "existing" as const,
        path: doc.path,
        name: doc.originalName || doc.path.split("/").pop() || "مدرک",
        url: doc.url,
      })),
    );
    setPrefilled(true);
  }, [applicationCategory, applicationIdParam, existing, form, prefilled]);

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
    if (currentStep.id === "documents") {
      if (documents.length < 1) {
        setDocumentsError("حداقل یک مدرک بارگذاری کنید");
        return false;
      }
      setDocumentsError(null);
      return true;
    }
    if (currentStep.id === "review") return true;

    const fields = SUPPLIER_APPLY_STEP_FIELDS[currentStep.id as keyof typeof SUPPLIER_APPLY_STEP_FIELDS];
    if (!fields) return true;
    return form.trigger(fields);
  };

  const goNext = async () => {
    const valid = await validateCurrentStep();
    if (!valid) return;
    setStepIndex((current) => Math.min(current + 1, SUPPLIER_APPLY_STEPS.length - 1));
  };

  const goBack = () => {
    setStepIndex((current) => Math.max(current - 1, 0));
  };

  const buildPayload = (values: SupplierApplyFormValues) => {
    const newFiles = documents
      .filter((d): d is Extract<DocumentItem, { source: "new" }> => d.source === "new")
      .map((d) => d.file);

    const keptDocumentPaths = documents
      .filter((d): d is Extract<DocumentItem, { source: "existing" }> => d.source === "existing")
      .map((d) => d.path);

    const equipmentCapabilities: Array<"DRONE" | "COMBINE"> =
      applicationCategory === "DRONE"
        ? ["DRONE"]
        : applicationCategory === "COMBINE"
          ? ["COMBINE"]
          : [];

    return {
      applicationCategory,
      description: values.description,
      contactPhone: values.contactPhone,
      contactEmail: values.contactEmail || undefined,
      websiteUrl: values.websiteUrl || undefined,
      instagramUrl: values.instagramUrl || undefined,
      telegramUrl: values.telegramUrl || undefined,
      addressLine: values.addressLine || undefined,
      latitude: values.latitude,
      longitude: values.longitude,
      serviceRadiusKm: values.serviceRadiusKm ? Number(values.serviceRadiusKm) : undefined,
      operatingHours: values.operatingHours || undefined,
      offeredServices: values.offeredServices ?? [],
      yearsOfExperience: values.yearsOfExperience ? Number(values.yearsOfExperience) : undefined,
      licensesNotes: values.licensesNotes || undefined,
      insuranceNotes: values.insuranceNotes || undefined,
      equipmentCapabilities,
      provinceId: values.provinceId,
      cityId: values.cityId,
      capacityNotes: values.capacityNotes,
      coverageNotes: values.coverageNotes,
      interestTags: values.interestTags ?? [],
      documents: newFiles,
      keptDocumentPaths,
    };
  };

  const handleSubmit = form.handleSubmit((values) => {
    const payload = buildPayload(values);
    if (editMode && existing) {
      updateApplication(
        {
          applicationId: existing.id,
          applicationCategory: payload.applicationCategory,
          description: payload.description,
          contactPhone: payload.contactPhone,
          contactEmail: payload.contactEmail,
          websiteUrl: payload.websiteUrl,
          instagramUrl: payload.instagramUrl,
          telegramUrl: payload.telegramUrl,
          addressLine: payload.addressLine,
          latitude: payload.latitude,
          longitude: payload.longitude,
          serviceRadiusKm: payload.serviceRadiusKm,
          operatingHours: payload.operatingHours,
          offeredServices: payload.offeredServices,
          yearsOfExperience: payload.yearsOfExperience,
          licensesNotes: payload.licensesNotes,
          insuranceNotes: payload.insuranceNotes,
          equipmentCapabilities: payload.equipmentCapabilities,
          provinceId: payload.provinceId,
          cityId: payload.cityId,
          capacityNotes: payload.capacityNotes,
          coverageNotes: payload.coverageNotes,
          interestTags: payload.interestTags,
          documents: payload.documents,
          keptDocumentPaths: payload.keptDocumentPaths,
        },
        {
          onSuccess: () => router.push("/profile/business"),
        },
      );
      return;
    }
    createApplication(
      {
        applicationCategory: payload.applicationCategory,
        description: payload.description,
        contactPhone: payload.contactPhone,
        contactEmail: payload.contactEmail,
        websiteUrl: payload.websiteUrl,
        instagramUrl: payload.instagramUrl,
        telegramUrl: payload.telegramUrl,
        addressLine: payload.addressLine,
        latitude: payload.latitude,
        longitude: payload.longitude,
        serviceRadiusKm: payload.serviceRadiusKm,
        operatingHours: payload.operatingHours,
        offeredServices: payload.offeredServices,
        yearsOfExperience: payload.yearsOfExperience,
        licensesNotes: payload.licensesNotes,
        insuranceNotes: payload.insuranceNotes,
        equipmentCapabilities: payload.equipmentCapabilities,
        provinceId: payload.provinceId,
        cityId: payload.cityId,
        capacityNotes: payload.capacityNotes,
        coverageNotes: payload.coverageNotes,
        interestTags: payload.interestTags,
        documents: payload.documents,
      },
      {
        onSuccess: () => router.push("/profile/business"),
      },
    );
  });

  useEffect(() => {
    if (profileLoading) return;
    if (!isAuthenticated || profileError) {
      const backlink = `/suppliers/apply${window.location.search}`;
      window.location.href = `/auth/signin?backlink=${encodeURIComponent(backlink)}`;
    }
  }, [isAuthenticated, profileError, profileLoading]);

  if (profileLoading || !isAuthenticated || (isAuthenticated && existingLoading)) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (existing && !editMode && existing.status === "PENDING") {
    return (
      <StatusScreen
        onBack={() => router.push("/profile/business")}
        title={`درخواست ${categoryLabel}`}
        subtitle="وضعیت درخواست شما"
      >
        <div className="flex flex-col items-center px-6 pt-10 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <Clock3 className="size-8" />
          </span>
          <h2 className="mt-5 text-[17px] font-black">در صف بررسی</h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {new Date(existing.createdAt).toLocaleDateString("fa-IR")} ثبت شده
          </p>
          <p className="mt-4 max-w-xs text-[13px] leading-7 text-muted-foreground">
            درخواست «{categoryLabel}» شما در حال بررسی توسط تیم ماست. می‌توانید همزمان برای سایر
            خدمت‌ها هم جداگانه درخواست دهید. پس از تأیید، داشبورد این کسب‌وکار فعال می‌شود.
          </p>
          <div className="mt-8 w-full space-y-2">
            <div className="flex items-center justify-between rounded-2xl bg-muted/50 px-4 py-3 text-[13px]">
              <span className="text-muted-foreground">متقاضی</span>
              <span className="font-semibold">
                {profileDisplayName(profile) || existing.displayName}
              </span>
            </div>
            <Button asChild variant="outline" className="w-full rounded-xl">
              <Link href="/profile/business">کسب‌وکارهای من</Link>
            </Button>
          </div>
        </div>
      </StatusScreen>
    );
  }

  if (existing?.status === "APPROVED" && !editMode) {
    return (
      <StatusScreen
        onBack={() => router.push("/profile/business")}
        title={categoryLabel}
        subtitle="این خدمت برای شما فعال است"
      >
        <div className="flex flex-col items-center px-6 pt-10 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="size-8" />
          </span>
          <h2 className="mt-5 text-[17px] font-black">تأیید شده</h2>
          <p className="mt-4 max-w-xs text-[13px] leading-7 text-muted-foreground">
            کسب‌وکار «{categoryLabel}» شما فعال است و از داشبورد اختصاصی آن مدیریت می‌شود. برای سایر
            خدمت‌ها می‌توانید درخواست جداگانه ثبت کنید.
          </p>
          <div className="mt-8 w-full space-y-2">
            <Button asChild className="w-full rounded-xl">
              <Link
                href={
                  existing.businessProfileId
                    ? `/profile/business/${existing.businessProfileId}`
                    : "/profile/business"
                }
              >
                رفتن به داشبورد
              </Link>
            </Button>
            <Button asChild variant="ghost" className="w-full rounded-xl">
              <Link href="/profile/business">همه کسب‌وکارها</Link>
            </Button>
          </div>
        </div>
      </StatusScreen>
    );
  }

  if (existing?.status === "REJECTED" && !editMode) {
    return (
      <StatusScreen
        onBack={() => router.push("/profile/business")}
        title={`درخواست ${categoryLabel}`}
        subtitle="نیاز به اصلاح دارد"
      >
        <div className="flex flex-col items-center px-6 pt-10 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <XCircle className="size-8" />
          </span>
          <h2 className="mt-5 text-[17px] font-black">رد شده</h2>
          <p className="mt-4 max-w-xs text-[13px] leading-7 text-muted-foreground">
            نگران نباشید — می‌توانید اطلاعات را اصلاح و دوباره ارسال کنید.
          </p>
          <div className="mt-6 w-full rounded-2xl bg-rose-50 px-4 py-3.5 text-right">
            <p className="text-[11px] font-semibold text-rose-500">دلیل رد</p>
            <p className="mt-1 text-[13px] leading-6 text-rose-800">
              {existing.rejectReason || "دلیلی ثبت نشده است."}
            </p>
          </div>
          <div className="mt-6 w-full space-y-2">
            <Button className="w-full rounded-xl" onClick={() => setEditMode(true)}>
              ویرایش و ارسال مجدد
            </Button>
            <Button asChild variant="ghost" className="w-full rounded-xl">
              <Link href="/profile/business">بازگشت به کسب‌وکارهای من</Link>
            </Button>
          </div>
        </div>
      </StatusScreen>
    );
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => (stepIndex > 0 ? goBack() : router.back())}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-bold">
              {editMode ? `ویرایش ${categoryLabel}` : `ثبت‌نام ${categoryLabel}`}
            </h1>
            <p className="text-xs text-muted-foreground">{currentStep.label}</p>
          </div>
          <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
            {(stepIndex + 1).toLocaleString("fa-IR")} از{" "}
            {SUPPLIER_APPLY_STEPS.length.toLocaleString("fa-IR")}
          </span>
        </div>
        <div className="flex gap-1 px-4 pb-3">
          {SUPPLIER_APPLY_STEPS.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors",
                index <= stepIndex ? "bg-primary" : "bg-muted",
              )}
            />
          ))}
        </div>
      </header>

      <Form {...form}>
        <form onSubmit={handleSubmit} className="pb-28">
          <div className="space-y-4 px-4 py-5">
            {currentStep.id === "identity" ? (
              <>
                <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm">
                  <p className="text-xs text-muted-foreground">متقاضی</p>
                  <p className="mt-1 font-semibold">{profileDisplayName(profile)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    درخواست با هویت حساب کاربری شما ثبت می‌شود
                  </p>
                </div>
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>معرفی کوتاه (اختیاری)</FormLabel>
                      <FormControl>
                        <Textarea rows={3} placeholder="مثلاً کشاورز گندم و جو در منطقه…" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <MobileSearchPickerRow
                  label="موقعیت"
                  value={locationLabel}
                  placeholder="انتخاب استان و شهر"
                  icon={<MapPin className="h-5 w-5" />}
                  isLoading={provincesLoading}
                  onClick={() => setLocationSheetOpen(true)}
                />
                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>شماره تماس</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Smartphone className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input className="pr-10" placeholder="09xxxxxxxxx" dir="ltr" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : null}

            {currentStep.id === "supply" ? (
              <>
                <FormField
                  control={form.control}
                  name="capacityNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ظرفیت تأمین</FormLabel>
                      <FormControl>
                        <Textarea rows={3} placeholder="حجم و نوع محصولات قابل تأمین" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="coverageNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>پوشش جغرافیایی</FormLabel>
                      <FormControl>
                        <Textarea rows={3} placeholder="مناطق تحت پوشش ارسال" {...field} />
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
                        <TagChipInput
                          label={
                            applicationCategory === "SUPPLIER"
                              ? "محصولات قابل تأمین"
                              : "حوزه‌های فعالیت"
                          }
                          value={field.value ?? []}
                          onChange={field.onChange}
                          suggestions={
                            applicationCategory === "SUPPLIER" ? supplySuggestions : serviceSuggestions
                          }
                          placeholder="مثلاً گندم"
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="offeredServices"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <TagChipInput
                          label={
                            applicationCategory === "SUPPLIER"
                              ? "خدمات جانبی (اختیاری)"
                              : "خدمات قابل ارائه"
                          }
                          value={field.value ?? []}
                          onChange={field.onChange}
                          suggestions={serviceSuggestions}
                          placeholder="مثلاً ارسال سراسری"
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
                      <FormLabel>سابقه فعالیت (سال)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="serviceRadiusKm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>شعاع پوشش (کیلومتر)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="operatingHours"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ساعات کاری</FormLabel>
                      <FormControl>
                        <Input placeholder="مثلاً ۸ تا ۱۷" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="licensesNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>مجوزها و گواهی‌ها</FormLabel>
                      <FormControl>
                        <Textarea rows={2} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="insuranceNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>بیمه</FormLabel>
                      <FormControl>
                        <Textarea rows={2} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {applicationCategory !== "SUPPLIER" ? (
                  <div className="rounded-xl border border-border/70 bg-muted/40 px-3 py-2.5 text-[12px] text-muted-foreground">
                    نوع خدمت این درخواست:{" "}
                    <span className="font-semibold text-foreground">{categoryLabel}</span>
                  </div>
                ) : null}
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
                <FormField
                  control={form.control}
                  name="instagramUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>اینستاگرام</FormLabel>
                      <FormControl>
                        <Input dir="ltr" {...field} />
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
                        <Input dir="ltr" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : null}

            {currentStep.id === "documents" ? (
              <DocumentUploader
                items={documents}
                onChange={setDocuments}
                disabled={isPending}
                error={documentsError}
                title="مدارک کسب‌وکار"
                description="چند فایل تصویر یا PDF مربوط به این کسب‌وکار — حداقل ۱ و حداکثر ۱۰"
              />
            ) : null}

            {currentStep.id === "review" ? (
              <>
                <div className="flex flex-col items-center pb-2 pt-1 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <CheckCircle2 className="size-6" />
                  </span>
                  <h2 className="mt-3 text-[15px] font-bold">بازبینی نهایی</h2>
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    اطلاعات زیر برای بررسی به تیم ما ارسال می‌شود
                  </p>
                </div>
                <div className="divide-y divide-border/60 rounded-2xl border border-border bg-card px-4 text-sm [&>div]:py-3">
                  <ReviewRow label="نوع خدمت" value={categoryLabel} />
                  <ReviewRow label="متقاضی" value={profileDisplayName(profile)} />
                  <ReviewRow label="موقعیت" value={locationLabel ?? "—"} />
                  <ReviewRow label="تماس" value={form.getValues("contactPhone")} />
                  {(form.getValues("interestTags")?.length ?? 0) > 0 ? (
                    <div className="space-y-2">
                      <p className="text-[12px] text-muted-foreground">
                        {applicationCategory === "SUPPLIER" ? "محصولات قابل تأمین" : "حوزه‌ها"}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {form.getValues("interestTags").map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-800"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <ReviewRow
                    label="مدارک"
                    value={`${documents.length.toLocaleString("fa-IR")} فایل`}
                  />
                </div>
              </>
            ) : null}
          </div>

          <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
            <div className="mx-auto flex max-w-md gap-2">
              {stepIndex < SUPPLIER_APPLY_STEPS.length - 1 ? (
                <Button type="button" className="flex-1" onClick={goNext}>
                  مرحله بعد
                  <ArrowLeft className="size-4" />
                </Button>
              ) : (
                <Button type="submit" className="flex-1" disabled={isPending}>
                  {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                  {editMode ? "ارسال مجدد" : "ثبت درخواست"}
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
          className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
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
    <span className="text-left font-medium">{value}</span>
  </div>
);
