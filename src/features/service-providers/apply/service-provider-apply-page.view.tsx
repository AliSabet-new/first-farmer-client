"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsInteger, useQueryState } from "nuqs";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  XCircle,
} from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { ChipSearchMultiSelect } from "@/components/chip-search-multi-select";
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
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { pairedGeoFields } from "@/features/businesses/api/use-create-supplier-application.api";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  galleryKeptPaths,
  galleryNewFiles,
  ImageGalleryPicker,
  type GalleryItem,
} from "@/features/businesses/components/image-gallery-picker.view";
import { TagChipInput } from "@/components/tag-chip-input";
import { LogoImagePicker } from "@/features/businesses/components/logo-image-picker.view";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import {
  useCreateServiceApplication,
  useUpdateServiceApplication,
} from "@/features/service-providers/api/use-create-service-application.api";
import { useMyServiceApplication } from "@/features/service-providers/api/use-my-service-application.api";
import {
  COMBINE_CROP_LABELS,
  COVERAGE_NATIONWIDE_ID,
  combineCropOptions,
  DRONE_OPERATION_TYPE_LABELS,
  droneOperationTypeOptions,
  LAB_TEST_MENU_LABELS,
  labTestMenuOptions,
} from "@/features/service-providers/apply/service-provider-apply.constants";
import {
  buildSpecialtyPayload,
  createServiceProviderApplySchema,
  isServiceProviderApplyStepReady,
  SERVICE_PROVIDER_APPLY_STEP_FIELDS,
  SERVICE_PROVIDER_APPLY_STEPS,
  type ServiceProviderApplyFormValues,
} from "@/features/service-providers/apply/service-provider-apply.schema";
import {
  SERVICE_CATEGORY_CONFIG,
  serviceCategoriesRequireHomeCity,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import type { ServiceKindPayload } from "@/features/service-providers/types";
import { useListingFormWizardStep } from "@/features/listings/create/use-listing-form-wizard";
import {
  asNumberList,
  asPositiveInt,
  asStringList,
} from "@/lib/as-string-list";
import { navigateReplaceTo } from "@/lib/navigation-history";
import { cn } from "@/lib/utils";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { parseSupplierCorrectionReason } from "@/features/suppliers/apply/supplier-correction.utils";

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

const optionalNumberString = (value: unknown) => {
  if (value == null || value === "") return "";
  const n = Number(value);
  return Number.isFinite(n) ? String(n) : "";
};

export const ServiceProviderApplyPageView = ({
  category,
}: {
  category: ServiceCategoryPhase0;
}) => {
  const router = useRouter();
  const categoryConfig = SERVICE_CATEGORY_CONFIG[category];
  const requiresHomeCity = serviceCategoriesRequireHomeCity([category]);
  const homeLocationHint = requiresHomeCity
    ? "استان و شهر محل آزمایشگاه یا دفتر کارتان را انتخاب کنید."
    : "اگر دفتر یا پایگاهی دارید می‌توانید انتخاب کنید. موقعیت لحظه‌ای را بعداً هنگام کار می‌فرستید.";
  const supportsPresence = category !== "LAB";

  const [applicationIdParam] = useQueryState("applicationId", parseAsInteger);
  const applicationId =
    applicationIdParam && applicationIdParam > 0 ? applicationIdParam : null;

  const { data: profile } = useProfile();
  const { data: hub } = useMyBusinessHub(true);
  const { data: existing, isLoading: existingLoading } =
    useMyServiceApplication(category, true, applicationId);
  const { mutate: createApplication, isPending: isCreating } =
    useCreateServiceApplication();
  const { mutate: updateApplication, isPending: isUpdating } =
    useUpdateServiceApplication();
  const isPending = isCreating || isUpdating;

  const approvedService =
    hub?.service?.status === "ACTIVE" &&
    Array.isArray(hub.service.categories) &&
    hub.service.categories.includes(category)
      ? hub.service
      : null;

  const exitApply = useCallback(() => {
    navigateReplaceTo(router, "/profile");
  }, [router]);

  const { stepIndex, currentStep, goToPreviousStep, goToNextStep } =
    useListingFormWizardStep(SERVICE_PROVIDER_APPLY_STEPS, {
      onExit: exitApply,
    });

  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [prefilled, setPrefilled] = useState(false);
  const [shellPrefilled, setShellPrefilled] = useState(false);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [existingCoverUrl, setExistingCoverUrl] = useState<string | null>(null);

  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();

  const resolver = useMemo(
    () =>
      zodResolver(
        createServiceProviderApplySchema(category),
      ) as Resolver<ServiceProviderApplyFormValues>,
    [category],
  );

  const form = useForm<ServiceProviderApplyFormValues>({
    resolver,
    defaultValues: {
      displayName: "",
      description: "",
      contactPhone: "",
      whatsappPhone: "",
      instagramUrl: "",
      telegramUrl: "",
      websiteUrl: "",
      provinceId: 0,
      cityId: 0,
      addressLine: "",
      latitude: undefined,
      longitude: undefined,
      yearsOfExperience: "",
      interestTags: [],
      droneOperationTypes: [],
      dronePayloadKg: "",
      droneTankLiters: "",
      droneFleetCount: "",
      droneModel: "",
      droneCertificationsNotes: "",
      combineHeaderWidthM: "",
      combineCrops: [],
      combineFleetCount: "",
      combineIncludesOperator: true,
      combineHarvestSeasonNotes: "",
      labTestMenu: [],
      labTurnaroundDays: "",
      labSampleDropoff: false,
      labSamplePickup: false,
      labHoursNotes: "",
      labAccreditationNotes: "",
      coverageProvinceIds: [],
      coverageNationwide: false,
      coverageNotes: "",
      defaultServiceRadiusKm: "",
      presenceSharingEnabled: false,
      termsAccepted: false,
    },
    mode: "onChange",
  });

  const watchedValues = form.watch();
  const canProceed = isServiceProviderApplyStepReady(
    currentStep.id,
    watchedValues,
    category,
  );

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const latitude = form.watch("latitude");
  const longitude = form.watch("longitude");
  const { data: cities = [], isLoading: citiesLoading } = useCities(
    provinceId || null,
  );

  const coverageNationwide = form.watch("coverageNationwide");
  const coverageProvinceIds = form.watch("coverageProvinceIds");

  const coverageOptions = useMemo(
    () => [
      { id: COVERAGE_NATIONWIDE_ID, label: "سراسر ایران" },
      ...provinces.map((province) => ({
        id: String(province.id),
        label: province.name,
      })),
    ],
    [provinces],
  );

  const coverageValue = useMemo(() => {
    const selected: string[] = [];
    if (coverageNationwide) selected.push(COVERAGE_NATIONWIDE_ID);
    for (const id of coverageProvinceIds) {
      selected.push(String(id));
    }
    return selected;
  }, [coverageNationwide, coverageProvinceIds]);

  const setCoverageValue = (selected: string[]) => {
    form.setValue(
      "coverageNationwide",
      selected.includes(COVERAGE_NATIONWIDE_ID),
      { shouldValidate: true },
    );
    form.setValue(
      "coverageProvinceIds",
      selected
        .filter((id) => id !== COVERAGE_NATIONWIDE_ID)
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id) && id > 0),
      { shouldValidate: true },
    );
  };

  useEffect(() => {
    if (existing || prefilled || shellPrefilled || applicationId) return;
    const parent = hub?.business;
    if (!parent) return;

    if (profile?.phone) {
      form.setValue("contactPhone", profile.phone, { shouldValidate: true });
    } else if (parent.contactPhone) {
      form.setValue("contactPhone", parent.contactPhone, {
        shouldValidate: true,
      });
    }
    setShellPrefilled(true);
  }, [
    applicationId,
    existing,
    form,
    hub?.business,
    prefilled,
    profile?.phone,
    shellPrefilled,
  ]);

  useEffect(() => {
    if (existing || prefilled) return;
    if (!profile?.phone || shellPrefilled) return;
    form.setValue("contactPhone", profile.phone, { shouldValidate: true });
  }, [existing, form, prefilled, profile, shellPrefilled]);

  useEffect(() => {
    if (!supportsPresence) {
      form.setValue("presenceSharingEnabled", false, { shouldValidate: true });
    }
  }, [form, supportsPresence]);

  useEffect(() => {
    if (!existing || prefilled) return;
    if (
      existing.status !== "REJECTED" &&
      existing.status !== "CHANGES_REQUESTED" &&
      existing.status !== "DRAFT"
    )
      return;

    const existingId = asPositiveInt(existing.id);
    if (applicationId && existingId !== applicationId) return;

    const payload = existing.kindPayload as
      | (ServiceKindPayload & Record<string, unknown>)
      | null
      | undefined;
    const specialty =
      payload?.specialtyPayload && typeof payload.specialtyPayload === "object"
        ? (payload.specialtyPayload as Record<string, unknown>)
        : {};

    form.reset({
      displayName: existing.displayName ?? "",
      description: existing.description ?? "",
      contactPhone: existing.contactPhone,
      whatsappPhone: existing.whatsappPhone ?? "",
      instagramUrl: existing.instagramUrl ?? "",
      telegramUrl: existing.telegramUrl ?? "",
      websiteUrl: existing.websiteUrl ?? "",
      provinceId: asPositiveInt(existing.provinceId),
      cityId: asPositiveInt(existing.cityId),
      addressLine: existing.address ?? existing.addressLine ?? "",
      latitude:
        existing.latitude != null ? Number(existing.latitude) : undefined,
      longitude:
        existing.longitude != null ? Number(existing.longitude) : undefined,
      yearsOfExperience:
        (payload?.yearsOfExperience ?? existing.yearsOfExperience) != null
          ? String(payload?.yearsOfExperience ?? existing.yearsOfExperience)
          : "",
      interestTags: asStringList(
        payload?.interestTags ?? existing.interestTags,
      ),
      droneOperationTypes: asStringList(specialty.operationTypes),
      dronePayloadKg: optionalNumberString(specialty.payloadKg),
      droneTankLiters: optionalNumberString(specialty.tankLiters),
      droneFleetCount: optionalNumberString(specialty.fleetCount),
      droneModel: typeof specialty.model === "string" ? specialty.model : "",
      droneCertificationsNotes:
        typeof specialty.certificationsNotes === "string"
          ? specialty.certificationsNotes
          : "",
      combineHeaderWidthM: optionalNumberString(specialty.headerWidthM),
      combineCrops: asStringList(specialty.crops),
      combineFleetCount: optionalNumberString(specialty.fleetCount),
      combineIncludesOperator:
        specialty.includesOperator == null
          ? true
          : Boolean(specialty.includesOperator),
      combineHarvestSeasonNotes:
        typeof specialty.harvestSeasonNotes === "string"
          ? specialty.harvestSeasonNotes
          : "",
      labTestMenu: asStringList(specialty.testMenu),
      labTurnaroundDays: optionalNumberString(specialty.turnaroundDays),
      labSampleDropoff: Boolean(specialty.sampleDropoff),
      labSamplePickup: Boolean(specialty.samplePickup),
      labHoursNotes:
        typeof specialty.hoursNotes === "string" ? specialty.hoursNotes : "",
      labAccreditationNotes:
        typeof specialty.accreditationNotes === "string"
          ? specialty.accreditationNotes
          : "",
      coverageProvinceIds: asNumberList(
        payload?.coverageProvinceIds ?? existing.coverageProvinceIds,
      ),
      coverageNationwide: Boolean(
        payload?.coverageNationwide ?? existing.coverageNationwide,
      ),
      coverageNotes:
        typeof payload?.coverageNotes === "string"
          ? payload.coverageNotes
          : (existing.coverageNotes ?? ""),
      defaultServiceRadiusKm: optionalNumberString(
        payload?.defaultServiceRadiusKm ?? existing.serviceRadiusKm,
      ),
      presenceSharingEnabled: supportsPresence
        ? Boolean(payload?.presenceSharingEnabled)
        : false,
      termsAccepted: false,
    });

    setGalleryItems(
      asStringList(existing.galleryPaths).map((path) => {
        const stored = path.replace(/^\/+/, "");
        return {
          source: "existing" as const,
          path: stored,
          url: resolveStorageUrl(stored) ?? `/${stored}`,
        };
      }),
    );
    setExistingLogoUrl(
      resolveStorageUrl(existing.logoPath) ?? existing.logoPath ?? null,
    );
    setExistingCoverUrl(
      resolveStorageUrl(existing.coverPath) ?? existing.coverPath ?? null,
    );

    setEditMode(true);
    setPrefilled(true);
  }, [applicationId, existing, form, prefilled, supportsPresence]);

  const correctionNote = useMemo(() => {
    if (!existing) return null;
    if (
      existing.status !== "REJECTED" &&
      existing.status !== "CHANGES_REQUESTED"
    )
      return null;
    return parseSupplierCorrectionReason(existing.rejectReason);
  }, [existing]);

  const provinceLabel = useMemo(
    () => provinces.find((p) => p.id === provinceId)?.name ?? null,
    [provinces, provinceId],
  );
  const cityLabel = useMemo(
    () => cities.find((c) => c.id === cityId)?.name ?? null,
    [cities, cityId],
  );
  const locationLabel =
    provinceLabel && cityLabel
      ? `${provinceLabel}، ${cityLabel}`
      : provinceLabel;

  const validateCurrentStep = async () => {
    if (currentStep.id === "review" || currentStep.id === "media") return true;
    const fields = SERVICE_PROVIDER_APPLY_STEP_FIELDS[currentStep.id];
    return form.trigger(fields);
  };

  const goNext = async () => {
    if (!canProceed) return;
    await goToNextStep(validateCurrentStep);
  };

  const goBack = () => {
    goToPreviousStep();
  };

  const buildPayload = (values: ServiceProviderApplyFormValues) => {
    const geo = pairedGeoFields(values.latitude, values.longitude);
    const radiusRaw = values.defaultServiceRadiusKm?.trim();
    const radiusNum = radiusRaw ? Number(radiusRaw) : null;
    const kindPayload: ServiceKindPayload = {
      schemaVersion: 1,
      categories: [category],
      coverageProvinceIds: values.coverageProvinceIds,
      coverageNationwide: values.coverageNationwide,
      coverageNotes: values.coverageNotes?.trim() || null,
      defaultServiceRadiusKm:
        radiusNum != null && Number.isFinite(radiusNum) ? radiusNum : null,
      presenceSharingEnabled:
        category === "LAB" ? false : values.presenceSharingEnabled,
      yearsOfExperience: values.yearsOfExperience
        ? Number(values.yearsOfExperience)
        : null,
      interestTags: values.interestTags,
      specialtyPayload: buildSpecialtyPayload(category, values),
    };

    return {
      displayName: values.displayName,
      description: values.description || undefined,
      contactPhone: values.contactPhone,
      whatsappPhone: values.whatsappPhone || undefined,
      instagramUrl: values.instagramUrl || undefined,
      telegramUrl: values.telegramUrl || undefined,
      websiteUrl: values.websiteUrl || undefined,
      cityId: values.cityId > 0 ? values.cityId : undefined,
      address: values.addressLine || undefined,
      ...geo,
      kindPayload,
      termsAccepted: values.termsAccepted,
      logo: logoFile,
      cover: coverFile,
      gallery: galleryNewFiles(galleryItems),
      keptGalleryPaths: galleryKeptPaths(galleryItems),
    };
  };

  const submitValues = (values: ServiceProviderApplyFormValues) => {
    const base = buildPayload(values);
    if (editMode && existing) {
      updateApplication(
        {
          applicationId: existing.id,
          ...base,
          keptGalleryPaths: base.keptGalleryPaths,
        },
        { onSuccess: () => exitApply() },
      );
      return;
    }
    const { keptGalleryPaths: _gallery, ...createPayload } = base;
    createApplication(createPayload, { onSuccess: () => exitApply() });
  };

  const onFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canProceed) return;
    if (stepIndex < SERVICE_PROVIDER_APPLY_STEPS.length - 1) {
      void goNext();
      return;
    }
    void form.handleSubmit(submitValues)(event);
  };

  if (approvedService) {
    return (
      <StatusScreen
        onBack={exitApply}
        title="تأیید شد"
        subtitle="خدمات‌دهنده فعال است"
      >
        <div className="mx-4 mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
          <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-emerald-900">
            درخواست تأیید شد
          </h2>
          <p className="mt-2 text-sm text-emerald-800">
            پروفایل خدمات‌دهنده شما برای «{categoryConfig.shortLabelFa}» فعال
            است.
          </p>
          <Button asChild className="mt-4 w-full">
            <Link href="/profile/business">مشاهده پروفایل کسب‌وکار</Link>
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
      <StatusScreen
        onBack={exitApply}
        title="درخواست شما"
        subtitle="وضعیت بررسی"
      >
        <div className="mx-4 mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
          <Clock3 className="mx-auto size-10 text-amber-600" />
          <h2 className="mt-3 text-base font-bold text-amber-900">
            در حال بررسی
          </h2>
          <p className="mt-2 text-sm text-amber-800">
            درخواست «{existing.displayName}» ثبت شد و توسط کارشناسان اول کشاورز
            بررسی می‌شود.
          </p>
          <Button asChild className="mt-4 w-full" variant="outline">
            <Link href="/profile">بازگشت به پروفایل</Link>
          </Button>
        </div>
      </StatusScreen>
    );
  }

  if (existing?.status === "APPROVED") {
    return (
      <StatusScreen
        onBack={exitApply}
        title="تأیید شد"
        subtitle="خدمات‌دهنده فعال است"
      >
        <div className="mx-4 mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
          <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-emerald-900">
            درخواست تأیید شد
          </h2>
          <p className="mt-2 text-sm text-emerald-800">
            پروفایل خدمات‌دهنده شما فعال است. از داشبورد کسب‌وکار خدمات خود را
            مدیریت کنید.
          </p>
          <Button asChild className="mt-4 w-full">
            <Link href="/profile/business">پروفایل کسب‌وکار</Link>
          </Button>
        </div>
      </StatusScreen>
    );
  }

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={`ثبت‌نام خدمات‌دهنده · ${categoryConfig.shortLabelFa}`}
        subtitle={`مرحله ${(stepIndex + 1).toLocaleString("fa-IR")} از ${SERVICE_PROVIDER_APPLY_STEPS.length.toLocaleString("fa-IR")} · ${currentStep.label}`}
        onBack={goBack}
      />

      <div className={MOBILE_FIXED_HEADER_PT}>
        <div className="flex gap-1 px-4 pb-3">
          {SERVICE_PROVIDER_APPLY_STEPS.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                index <= stepIndex ? "bg-emerald-600" : "bg-muted",
              )}
            />
          ))}
        </div>

        {existing?.status === "REJECTED" ||
        existing?.status === "CHANGES_REQUESTED" ? (
          <div
            className={cn(
              "mx-4 mt-3 rounded-2xl border px-3.5 py-3 text-[12px] leading-6",
              existing.status === "CHANGES_REQUESTED"
                ? "border-amber-200 bg-amber-50 text-amber-950"
                : "border-red-200 bg-red-50 text-red-900",
            )}
          >
            <div className="flex items-start gap-2">
              <XCircle className="mt-0.5 size-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-bold">
                  {existing.status === "CHANGES_REQUESTED"
                    ? "نیاز به اصلاح — اطلاعات قبلی پر شده است"
                    : "درخواست رد شده — می‌توانید اصلاح و دوباره ارسال کنید"}
                </p>
                {correctionNote?.sections.length ? (
                  <p className="mt-1.5">
                    <span className="font-semibold">
                      بخش‌های نیازمند اصلاح:{" "}
                    </span>
                    {correctionNote.sections.join("، ")}
                  </p>
                ) : null}
                {correctionNote?.note ? (
                  <p className="mt-1 whitespace-pre-wrap opacity-90">
                    {correctionNote.note}
                  </p>
                ) : existing.rejectReason &&
                  !correctionNote?.sections.length ? (
                  <p className="mt-1 whitespace-pre-wrap opacity-90">
                    {existing.rejectReason}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        <Form {...form}>
          <form onSubmit={onFormSubmit} className="px-4 pt-4">
            {currentStep.id === "intro" ? (
              <div className="space-y-4">
                <p className="text-[12px] leading-6 text-muted-foreground">
                  شما در حال ثبت درخواست فعالیت به‌عنوان خدمات‌دهنده «
                  {categoryConfig.labelFa}» در اول کشاورز هستید. پس از بررسی
                  کارشناسان، درخواست تأیید یا رد می‌شود.
                </p>
                <FormField
                  control={form.control}
                  name="displayName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredFieldLabel>نام نمایشی</RequiredFieldLabel>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="نام شخص، شرکت یا مجموعه‌ای که با آن خدمات می‌دهید"
                          {...field}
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
                      <FormLabel>معرفی کوتاه (اختیاری)</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="توانمندی‌ها، تجهیزات و محدوده کاری خود را بنویسید"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <MobileSearchPickerRow
                  label={requiresHomeCity ? "محل فعالیت" : "محل اصلی (اختیاری)"}
                  required={requiresHomeCity}
                  value={locationLabel}
                  placeholder="انتخاب استان و شهر"
                  icon={<MapPin className="h-5 w-5" />}
                  isLoading={provincesLoading}
                  onClick={() => setLocationSheetOpen(true)}
                />
                <p className="text-[11px] leading-5 text-muted-foreground">
                  {homeLocationHint}
                </p>
                <FormField
                  control={form.control}
                  name="addressLine"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>آدرس دقیق (اختیاری)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="خیابان، کوچه، پلاک..."
                          className="rounded-xl"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="latitude"
                  render={() => (
                    <FormItem>
                      <FormLabel>موقعیت روی نقشه (اختیاری)</FormLabel>
                      <FormControl>
                        <ProductMapPicker
                          latitude={latitude}
                          longitude={longitude}
                          markerLabel="خدمات‌دهنده"
                          hideHeader
                          required={false}
                          error={form.formState.errors.latitude?.message}
                          onChange={(coords) => {
                            if (!coords) {
                              form.setValue("latitude", undefined, {
                                shouldDirty: true,
                                shouldValidate: true,
                              });
                              form.setValue("longitude", undefined, {
                                shouldDirty: true,
                                shouldValidate: true,
                              });
                              return;
                            }
                            form.setValue("latitude", coords.latitude, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            form.setValue("longitude", coords.longitude, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            form.clearErrors("latitude");
                          }}
                        />
                      </FormControl>
                      <p className="text-[11px] leading-5 text-muted-foreground">
                        {requiresHomeCity
                          ? "اگر بخواهید، محل آزمایشگاه را روی نقشه هم مشخص کنید."
                          : "الان لازم نیست. بعداً می‌توانید موقعیت کارتان را بفرستید تا روی نقشه دیده شوید."}
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredFieldLabel>شماره تماس</RequiredFieldLabel>
                      </FormLabel>
                      <FormControl>
                        <Input
                          inputMode="tel"
                          placeholder="۰۹۱۲..."
                          className="rounded-xl"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="space-y-3 rounded-2xl border border-border/70 bg-muted/20 p-3.5">
                  <p className="text-[12px] font-semibold">
                    راه‌های تماس بیشتر
                  </p>
                  <FormField
                    control={form.control}
                    name="whatsappPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>واتساپ (اختیاری)</FormLabel>
                        <FormControl>
                          <Input
                            inputMode="tel"
                            placeholder="۰۹۱۲..."
                            className="rounded-xl"
                            {...field}
                          />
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
                        <FormLabel>اینستاگرام (اختیاری)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="@username یا لینک"
                            className="rounded-xl"
                            {...field}
                          />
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
                        <FormLabel>تلگرام (اختیاری)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="@username یا لینک"
                            className="rounded-xl"
                            {...field}
                          />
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
                        <FormLabel>وب‌سایت (اختیاری)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="example.com"
                            className="rounded-xl"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                {form.formState.errors.provinceId ||
                form.formState.errors.cityId ? (
                  <p className="text-[12px] text-destructive">
                    {form.formState.errors.cityId?.message ||
                      form.formState.errors.provinceId?.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            {currentStep.id === "category" ? (
              <div className="space-y-5">
                {category === "DRONE" ? (
                  <>
                    <FormField
                      control={form.control}
                      name="droneOperationTypes"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <ChipSearchMultiSelect
                              label="نوع عملیات"
                              required
                              placeholder="انتخاب نوع عملیات"
                              options={droneOperationTypeOptions}
                              value={field.value}
                              onChange={field.onChange}
                              disabled={isPending}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name="dronePayloadKg"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ظرفیت بار (کیلوگرم)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                inputMode="decimal"
                                placeholder="مثلاً ۱۰"
                                className="rounded-xl"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="droneTankLiters"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>مخزن (لیتر)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                inputMode="decimal"
                                placeholder="مثلاً ۱۶"
                                className="rounded-xl"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name="droneFleetCount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>تعداد پهپاد</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                inputMode="numeric"
                                placeholder="مثلاً ۲"
                                className="rounded-xl"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="droneModel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>مدل (اختیاری)</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="مثلاً DJI Agras"
                                className="rounded-xl"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="droneCertificationsNotes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>گواهی‌ها و مجوزها (اختیاری)</FormLabel>
                          <FormControl>
                            <Textarea
                              rows={3}
                              placeholder="مجوز پرواز، بیمه، گواهی سم‌پاشی و ..."
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                ) : null}

                {category === "COMBINE" ? (
                  <>
                    <FormField
                      control={form.control}
                      name="combineCrops"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <ChipSearchMultiSelect
                              label="محصولات قابل برداشت"
                              required
                              placeholder="انتخاب محصول"
                              options={combineCropOptions}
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
                      name="combineHeaderWidthM"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>عرض هد (متر) — اختیاری</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              inputMode="decimal"
                              placeholder="مثلاً ۵"
                              className="rounded-xl"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name="combineFleetCount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>تعداد کمباین</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                inputMode="numeric"
                                placeholder="مثلاً ۱"
                                className="rounded-xl"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="combineIncludesOperator"
                        render={({ field }) => (
                          <FormItem className="flex flex-col justify-end gap-2">
                            <FormLabel>همراه با اپراتور</FormLabel>
                            <FormControl>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => field.onChange(!field.value)}
                                className={cn(
                                  "h-11 rounded-xl border px-3 text-[13px] font-medium transition-colors",
                                  field.value
                                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800"
                                    : "border-border/70 bg-background text-muted-foreground",
                                )}
                              >
                                {field.value ? "بله" : "خیر"}
                              </button>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="combineHarvestSeasonNotes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>فصل برداشت (اختیاری)</FormLabel>
                          <FormControl>
                            <Textarea
                              rows={3}
                              placeholder="مثلاً خرداد تا مرداد — استان‌های غرب کشور"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                ) : null}

                {category === "LAB" ? (
                  <>
                    <FormField
                      control={form.control}
                      name="labTestMenu"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <ChipSearchMultiSelect
                              label="منوی آزمایش"
                              required
                              placeholder="انتخاب نوع آزمایش"
                              options={labTestMenuOptions}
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
                      name="labTurnaroundDays"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>زمان پاسخ (روز) — اختیاری</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              inputMode="numeric"
                              placeholder="مثلاً ۳"
                              className="rounded-xl"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="labSampleDropoff"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
                            <p className="text-sm font-medium">
                              تحویل حضوری نمونه
                            </p>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                disabled={isPending}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="labSamplePickup"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
                            <p className="text-sm font-medium">
                              دریافت نمونه از محل
                            </p>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                disabled={isPending}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="labHoursNotes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ساعات کاری (اختیاری)</FormLabel>
                          <FormControl>
                            <Textarea
                              rows={2}
                              placeholder="مثلاً شنبه تا چهارشنبه ۹ تا ۱۷"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="labAccreditationNotes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            اعتبارنامه / مجوز آزمایشگاه (اختیاری)
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              rows={3}
                              placeholder="استاندارد، مجوز رسمی، گواهی‌ها و ..."
                              {...field}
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
                  name="yearsOfExperience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>سابقه فعالیت (سال) — اختیاری</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="۵"
                          className="rounded-xl"
                          {...field}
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
                        <TagChipInput
                          label="برچسب‌های تخصصی (اختیاری)"
                          hint="چند کلمه ساده بنویسید تا کشاورزان راحت‌تر شما را پیدا کنند"
                          placeholder="مثلاً سم‌پاشی باغ، گندم، خاک کشاورزی"
                          value={field.value}
                          onChange={field.onChange}
                          disabled={isPending}
                          maxTags={20}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ) : null}

            {currentStep.id === "coverage" ? (
              <div className="space-y-5">
                <FormField
                  control={form.control}
                  name="coverageProvinceIds"
                  render={() => (
                    <FormItem>
                      <FormControl>
                        <ChipSearchMultiSelect
                          label="محدوده خدمت"
                          required
                          placeholder="انتخاب استان‌های پوشش"
                          hint="استان‌هایی که در آن‌ها خدمات می‌دهید را انتخاب کنید؛ همه ایران هم قابل انتخاب است"
                          options={coverageOptions}
                          value={coverageValue}
                          onChange={setCoverageValue}
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="defaultServiceRadiusKm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>شعاع خدمت پیش‌فرض (کیلومتر)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          inputMode="numeric"
                          placeholder="مثلاً ۴۰"
                          className="rounded-xl"
                          {...field}
                        />
                      </FormControl>
                      <p className="text-[11px] text-muted-foreground">
                        اختیاری؛ معمولاً تا چند کیلومتر برای انجام کار می‌روید؟
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="coverageNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>توضیح محدوده خدمت (اختیاری)</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="مثلاً فقط دشت‌های هموار، یا شهرهای حاشیه استان..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {supportsPresence ? (
                  <FormField
                    control={form.control}
                    name="presenceSharingEnabled"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background px-4 py-3">
                          <div className="min-w-0">
                            <p className="text-sm font-medium">
                              اشتراک موقعیت زنده
                            </p>
                            <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
                              اگر روشن باشد، کشاورزان شما را روی نقشه خدمات می‌بینند
                            </p>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              disabled={isPending}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : null}
              </div>
            ) : null}

            {currentStep.id === "media" ? (
              <div className="space-y-5 pb-4">
                <p className="text-[12px] leading-6 text-muted-foreground">
                  عکس پروفایل همان تصویری است که دیگران از شما می‌بینند. لوگو،
                  تجهیزات یا محل کار هم مناسب است. گالری اختیاری است.
                </p>
                <LogoImagePicker
                  value={logoFile}
                  existingUrl={existingLogoUrl}
                  onChange={setLogoFile}
                  onClearExisting={() => setExistingLogoUrl(null)}
                  disabled={isPending}
                  label="تصویر پروفایل خدمات‌دهنده"
                  hint="در لیست خدمات‌دهندگان و صفحه شما نشان داده می‌شود. ترجیحاً مربع و واضح؛ حداکثر ۸ مگابایت."
                />
                <LogoImagePicker
                  value={coverFile}
                  existingUrl={existingCoverUrl}
                  onChange={setCoverFile}
                  onClearExisting={() => setExistingCoverUrl(null)}
                  disabled={isPending}
                  label="تصویر کاور (اختیاری)"
                  hint="عکس بالای صفحه پروفایل؛ بهتر است افقی و واضح باشد (حداکثر ۸ مگابایت)."
                />
                <ImageGalleryPicker
                  title="گالری تصاویر"
                  description="چند عکس از تجهیزات، کار در مزرعه یا محل فعالیت (تا ۱۲ تصویر)"
                  items={galleryItems}
                  onChange={setGalleryItems}
                  maxCount={12}
                  disabled={isPending}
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
                  <ReviewRow
                    label="نام نمایشی"
                    value={form.getValues("displayName")}
                  />
                  <ReviewRow label="دسته" value={categoryConfig.labelFa} />
                  <ReviewRow
                    label={requiresHomeCity ? "محل فعالیت" : "محل اصلی"}
                    value={locationLabel ?? "ثبت نشده"}
                  />
                  <ReviewRow
                    label="موقعیت نقشه"
                    value={
                      latitude != null && longitude != null
                        ? "ثبت شده"
                        : "ثبت نشده"
                    }
                  />
                  {category === "DRONE" ? (
                    <ReviewRow
                      label="نوع عملیات"
                      value={
                        form
                          .getValues("droneOperationTypes")
                          .map(
                            (item) =>
                              DRONE_OPERATION_TYPE_LABELS[
                                item as keyof typeof DRONE_OPERATION_TYPE_LABELS
                              ] ?? item,
                          )
                          .join("، ") || "—"
                      }
                    />
                  ) : null}
                  {category === "COMBINE" ? (
                    <ReviewRow
                      label="محصولات قابل برداشت"
                      value={
                        form
                          .getValues("combineCrops")
                          .map(
                            (item) =>
                              COMBINE_CROP_LABELS[
                                item as keyof typeof COMBINE_CROP_LABELS
                              ] ?? item,
                          )
                          .join("، ") || "—"
                      }
                    />
                  ) : null}
                  {category === "LAB" ? (
                    <ReviewRow
                      label="منوی آزمایش"
                      value={
                        form
                          .getValues("labTestMenu")
                          .map(
                            (item) =>
                              LAB_TEST_MENU_LABELS[
                                item as keyof typeof LAB_TEST_MENU_LABELS
                              ] ?? item,
                          )
                          .join("، ") || "—"
                      }
                    />
                  ) : null}
                  <ReviewRow
                    label="پوشش"
                    value={
                      [
                        form.getValues("coverageNationwide")
                          ? "سراسر ایران"
                          : null,
                        ...form
                          .getValues("coverageProvinceIds")
                          .map((id) => provinces.find((p) => p.id === id)?.name)
                          .filter(Boolean),
                      ]
                        .filter(Boolean)
                        .join("، ") || "—"
                    }
                  />
                  {form.getValues("coverageNotes")?.trim() ? (
                    <ReviewRow
                      label="توضیح پوشش"
                      value={form.getValues("coverageNotes")!}
                    />
                  ) : null}
                  <ReviewRow
                    label="شعاع خدمت"
                    value={
                      form.getValues("defaultServiceRadiusKm")
                        ? `${form.getValues("defaultServiceRadiusKm")} کیلومتر`
                        : "—"
                    }
                  />
                  {supportsPresence ? (
                    <ReviewRow
                      label="موقعیت زنده"
                      value={
                        form.getValues("presenceSharingEnabled")
                          ? "فعال"
                          : "غیرفعال"
                      }
                    />
                  ) : null}
                  {form.getValues("interestTags").length > 0 ? (
                    <ReviewRow
                      label="برچسب‌ها"
                      value={form.getValues("interestTags").join("، ")}
                    />
                  ) : null}
                  {category === "DRONE" &&
                  (form.getValues("droneFleetCount") ||
                    form.getValues("droneModel")) ? (
                    <ReviewRow
                      label="ناوگان پهپاد"
                      value={
                        [
                          form.getValues("droneFleetCount")
                            ? `${form.getValues("droneFleetCount")} دستگاه`
                            : null,
                          form.getValues("droneModel") || null,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "—"
                      }
                    />
                  ) : null}
                  {category === "COMBINE" &&
                  (form.getValues("combineFleetCount") ||
                    form.getValues("combineIncludesOperator") != null) ? (
                    <ReviewRow
                      label="ناوگان کمباین"
                      value={[
                        form.getValues("combineFleetCount")
                          ? `${form.getValues("combineFleetCount")} دستگاه`
                          : null,
                        form.getValues("combineIncludesOperator")
                          ? "با اپراتور"
                          : "بدون اپراتور",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    />
                  ) : null}
                  {category === "LAB" &&
                  (form.getValues("labHoursNotes") ||
                    form.getValues("labAccreditationNotes")) ? (
                    <ReviewRow
                      label="جزئیات آزمایشگاه"
                      value={
                        [
                          form.getValues("labHoursNotes") || null,
                          form.getValues("labAccreditationNotes") || null,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "—"
                      }
                    />
                  ) : null}
                  <ReviewRow
                    label="رسانه"
                    value={
                      [
                        logoFile || existingLogoUrl ? "تصویر پروفایل" : null,
                        coverFile || existingCoverUrl ? "کاور" : null,
                        galleryItems.length
                          ? `${galleryItems.length} تصویر گالری`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "بدون رسانه"
                    }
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
                          onChange={(event) =>
                            field.onChange(event.target.checked)
                          }
                        />
                        <span className="inline-flex items-start gap-1">
                          <RequiredMark />
                          <span>
                            اطلاعات وارد شده صحیح است و قوانین اول کشاورز را
                            می‌پذیرم.
                          </span>
                        </span>
                      </label>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ) : null}

            <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
              <div className="mx-auto max-w-md">
                {stepIndex < SERVICE_PROVIDER_APPLY_STEPS.length - 1 ? (
                  <Button
                    type="button"
                    className={cn(
                      "w-full",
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
                      "w-full",
                      !canProceed &&
                        "bg-muted text-muted-foreground hover:bg-muted hover:text-muted-foreground disabled:opacity-100",
                    )}
                    disabled={!canProceed || isPending}
                    onClick={() => void form.handleSubmit(submitValues)()}
                  >
                    {isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : null}
                    {editMode ? "ارسال مجدد" : "ارسال درخواست"}
                  </Button>
                )}
              </div>
            </footer>
          </form>
        </Form>
      </div>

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
        onCityChange={(id) =>
          form.setValue("cityId", id ?? 0, { shouldValidate: true })
        }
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
    <MobileFixedPageHeader title={title} subtitle={subtitle} onBack={onBack} />
    <div className={cn("pb-10", MOBILE_FIXED_HEADER_PT)}>{children}</div>
  </div>
);

const ReviewRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-start justify-between gap-4">
    <span className="shrink-0 text-[12px] text-muted-foreground">{label}</span>
    <span className="max-w-[70%] text-left text-[13px] font-medium leading-6">
      {value}
    </span>
  </div>
);
