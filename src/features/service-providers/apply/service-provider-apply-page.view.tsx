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
import {
  useForm,
  type ControllerRenderProps,
  type Resolver,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Clock3, Loader2, XCircle } from "lucide-react";

import { ChipSearchMultiSelect } from "@/components/chip-search-multi-select";
import { SearchMultiSelect } from "@/components/search-multi-select";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useProvinces } from "@/features/ads/api/use-locations.api";
import { pairedGeoFields } from "@/features/businesses/api/use-create-supplier-application.api";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  galleryKeptPaths,
  galleryNewFiles,
  ImageGalleryPicker,
  type GalleryItem,
} from "@/features/businesses/components/image-gallery-picker.view";
import { LogoImagePicker } from "@/features/businesses/components/logo-image-picker.view";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useShahkarCheck } from "@/features/identity/api/use-shahkar-check.api";
import { ShahkarCheckingOverlay } from "@/features/identity/components/shahkar-checking-overlay.view";
import { nationalIdLiveMessage } from "@/lib/iran-national-id";
import { sanitizePhoneInput } from "@/lib/phone";
import {
  useCreateServiceApplication,
  useUpdateServiceApplication,
} from "@/features/service-providers/api/use-create-service-application.api";
import { useMyServiceApplication } from "@/features/service-providers/api/use-my-service-application.api";
import {
  COVERAGE_NATIONWIDE_ID,
  COMBINE_CROP_LABELS,
  DRONE_OPERATION_TYPE_LABELS,
  LAB_TEST_MENU_LABELS,
  combineCropOptions,
  droneOperationTypeOptions,
  labTestMenuOptions,
  greenhouseFacilityOptions,
  greenhouseGrowingOptions,
  greenhouseSubstrateOptions,
  GREENHOUSE_CLIMATE_LABELS,
  GREENHOUSE_FACILITY_LABELS,
  GREENHOUSE_GROWING_LABELS,
  SERVICE_APPLY_PLACEHOLDERS,
} from "@/features/service-providers/apply/service-provider-apply.constants";
import {
  buildSpecialtyPayload,
  createServiceProviderApplySchema,
  getServiceProviderApplyStepFields,
  isServiceProviderApplyStepReady,
  SERVICE_PROVIDER_APPLY_STEPS,
  type ServiceProviderApplyFormValues,
} from "@/features/service-providers/apply/service-provider-apply.schema";
import {
  SERVICE_CATEGORY_CONFIG,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
const PROFILE_AFTER_APPLY_PATH = "/profile";
import type { ServiceKindPayload } from "@/features/service-providers/types";
import { useListingFormWizardStep } from "@/features/listings/create/use-listing-form-wizard";
import {
  asNumberList,
  asPositiveInt,
  asStringList,
} from "@/lib/as-string-list";
import { navigateReplaceTo } from "@/lib/navigation-history";
import { cn } from "@/lib/utils";
import { parseSupplierCorrectionReason } from "@/features/suppliers/apply/supplier-correction.utils";

const Req = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center gap-1">
    <span className="text-destructive" aria-hidden>
      *
    </span>
    <span>{children}</span>
  </span>
);

const numStr = (v: unknown) => {
  if (v == null || v === "") return "";
  const n = Number(v);
  return Number.isFinite(n) ? String(n) : "";
};

export const ServiceProviderApplyPageView = ({
  category,
}: {
  category: ServiceCategoryPhase0;
}) => {
  const router = useRouter();
  const config = SERVICE_CATEGORY_CONFIG[category];
  const ph = SERVICE_APPLY_PLACEHOLDERS[category];

  const [appIdParam] = useQueryState("applicationId", parseAsInteger);
  const applicationId = appIdParam && appIdParam > 0 ? appIdParam : null;

  const { data: profile } = useProfile();
  const { data: hub } = useMyBusinessHub(true);
  const { data: existing, isLoading: existingLoading } =
    useMyServiceApplication(category, true, applicationId);
  const { mutate: createApp, isPending: creating } =
    useCreateServiceApplication();
  const { mutate: updateApp, isPending: updating } =
    useUpdateServiceApplication();
  const pending = creating || updating;

  const approved =
    hub?.service?.status === "ACTIVE" &&
    Array.isArray(hub.service.categories) &&
    hub.service.categories.includes(category)
      ? hub.service
      : null;

  const exit = useCallback(
    () => navigateReplaceTo(router, PROFILE_AFTER_APPLY_PATH),
    [router],
  );

  const { stepIndex, currentStep, goToPreviousStep, goToNextStep } =
    useListingFormWizardStep(SERVICE_PROVIDER_APPLY_STEPS, { onExit: exit });

  const [editMode, setEditMode] = useState(false);
  const [prefilled, setPrefilled] = useState(false);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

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
    mode: "onTouched",
    defaultValues: {
      displayName: "",
      description: "",
      contactPhone: "",
      addressLine: "",
      latitude: undefined,
      longitude: undefined,
      yearsOfExperience: "",
      droneOperationTypes: [],
      droneFleetCount: "",
      droneModel: "",
      combineCrops: [],
      combineFleetCount: "",
      combineIncludesOperator: true,
      labTestMenu: [],
      labTurnaroundDays: "",
      ghFacilityTypes: [],
      ghCoveredArea: "",
      ghGrowingSystems: [],
      ghClimate: "",
      ghPrimaryCrops: "",
      ghOffersNursery: true,
      ghOffersCapacity: false,
      ghOffersSpace: false,
      ghPickup: true,
      ghDelivery: false,
      ghDefaultSubstrate: "",
      ghOrderNotes: "",
      ghContactHours: "",
      coverageProvinceIds: [],
      coverageNationwide: false,
      coverageNotes: "",
      nationalId: "",
      referralCode: "",
      termsAccepted: true,
    },
  });

  const shahkarCheck = useShahkarCheck();
  const latitude = form.watch("latitude");
  const longitude = form.watch("longitude");
  const values = form.watch();

  const canProceed =
    isServiceProviderApplyStepReady(currentStep.id, values, category) &&
    !pending &&
    !shahkarCheck.isPending &&
    ((currentStep.id !== "media" && currentStep.id !== "review") ||
      Boolean(logoFile || logoUrl));
  const isLastStep = stepIndex >= SERVICE_PROVIDER_APPLY_STEPS.length - 1;

  useEffect(() => {
    if (existing || prefilled || !profile?.phone) return;
    form.setValue("contactPhone", sanitizePhoneInput(profile.phone), {
      shouldValidate: true,
    });
  }, [existing, form, prefilled, profile]);

  useEffect(() => {
    if (!existing || prefilled) return;
    if (
      existing.status !== "REJECTED" &&
      existing.status !== "CHANGES_REQUESTED" &&
      existing.status !== "DRAFT"
    )
      return;
    if (applicationId && asPositiveInt(existing.id) !== applicationId) return;

    const payload = existing.kindPayload as
      | (ServiceKindPayload & Record<string, unknown>)
      | null
      | undefined;
    const sp =
      payload?.specialtyPayload && typeof payload.specialtyPayload === "object"
        ? (payload.specialtyPayload as Record<string, unknown>)
        : {};

    form.reset({
      displayName: existing.displayName ?? "",
      description: existing.description ?? "",
      contactPhone: sanitizePhoneInput(existing.contactPhone ?? ""),
      addressLine: existing.address ?? existing.addressLine ?? "",
      latitude:
        existing.latitude != null ? Number(existing.latitude) : undefined,
      longitude:
        existing.longitude != null ? Number(existing.longitude) : undefined,
      yearsOfExperience:
        (payload?.yearsOfExperience ?? existing.yearsOfExperience) != null
          ? String(payload?.yearsOfExperience ?? existing.yearsOfExperience)
          : "",
      droneOperationTypes: asStringList(sp.operationTypes),
      droneFleetCount: numStr(sp.fleetCount),
      droneModel: typeof sp.model === "string" ? sp.model : "",
      combineCrops: asStringList(sp.crops),
      combineFleetCount: numStr(sp.fleetCount),
      combineIncludesOperator:
        sp.includesOperator == null ? true : Boolean(sp.includesOperator),
      labTestMenu: asStringList(sp.testMenu),
      labTurnaroundDays: numStr(sp.turnaroundDays),
      ghFacilityTypes: asStringList(sp.facilityTypes),
      ghCoveredArea: numStr(sp.coveredAreaM2),
      ghGrowingSystems: asStringList(sp.growingSystems),
      ghClimate: typeof sp.climateControl === "string" ? sp.climateControl : "",
      ghPrimaryCrops: asStringList(sp.primaryCrops).join("، "),
      ghOffersNursery: sp.offersNurseryStock == null ? true : Boolean(sp.offersNurseryStock),
      ghOffersCapacity: Boolean(sp.offersProductionCapacity),
      ghOffersSpace: Boolean(sp.offersSpaceRental),
      ghPickup: sp.pickupAvailable == null ? true : Boolean(sp.pickupAvailable),
      ghDelivery: Boolean(sp.deliveryAvailable),
      ghDefaultSubstrate:
        typeof sp.defaultSubstrate === "string" ? sp.defaultSubstrate : "",
      ghOrderNotes: typeof sp.orderNotes === "string" ? sp.orderNotes : "",
      ghContactHours: typeof sp.contactHours === "string" ? sp.contactHours : "",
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
      nationalId: payload?.identity?.nationalId ?? "",
      referralCode: payload?.identity?.referralCode ?? "",
      termsAccepted: true,
    });

    setGallery(
      asStringList(existing.galleryPaths).map((path) => {
        const stored = path.replace(/^\/+/, "");
        return {
          source: "existing" as const,
          path: stored,
          url: resolveStorageUrl(stored) ?? `/${stored}`,
        };
      }),
    );
    setLogoUrl(
      resolveStorageUrl(existing.logoPath) ?? existing.logoPath ?? null,
    );
    setEditMode(true);
    setPrefilled(true);
  }, [applicationId, existing, form, prefilled]);

  const correction = useMemo(() => {
    if (
      !existing ||
      (existing.status !== "REJECTED" &&
        existing.status !== "CHANGES_REQUESTED")
    )
      return null;
    return parseSupplierCorrectionReason(existing.rejectReason);
  }, [existing]);

  const coverageOptions = useMemo(
    () => [
      { id: COVERAGE_NATIONWIDE_ID, label: "سراسر کشور" },
      ...provinces.map((p) => ({ id: String(p.id), label: p.name })),
    ],
    [provinces],
  );
  const coverageValue = values.coverageNationwide
    ? [COVERAGE_NATIONWIDE_ID]
    : (values.coverageProvinceIds ?? []).map(String);

  const coverageReviewLabel = useMemo(() => {
    if (values.coverageNationwide) return "سراسر کشور";
    const names = (values.coverageProvinceIds ?? [])
      .map((id) => provinces.find((p) => p.id === id)?.name)
      .filter(Boolean);
    return names.length > 0 ? names.join("، ") : "—";
  }, [provinces, values.coverageNationwide, values.coverageProvinceIds]);

  const specialtyReviewRows = useMemo(() => {
    if (category === "DRONE") {
      return [
        {
          label: "نوع عملیات",
          value:
            values.droneOperationTypes
              .map(
                (id) =>
                  DRONE_OPERATION_TYPE_LABELS[
                    id as keyof typeof DRONE_OPERATION_TYPE_LABELS
                  ] ?? id,
              )
              .join("، ") || "—",
        },
        {
          label: "تعداد پهپاد",
          value: values.droneFleetCount?.trim() || "—",
        },
        {
          label: "مدل",
          value: values.droneModel?.trim() || "—",
        },
      ];
    }
    if (category === "COMBINE") {
      return [
        {
          label: "محصولات قابل برداشت",
          value:
            values.combineCrops
              .map(
                (id) =>
                  COMBINE_CROP_LABELS[id as keyof typeof COMBINE_CROP_LABELS] ??
                  id,
              )
              .join("، ") || "—",
        },
        {
          label: "تعداد کمباین",
          value: values.combineFleetCount?.trim() || "—",
        },
        {
          label: "همراه با اپراتور",
          value: values.combineIncludesOperator ? "بله" : "خیر",
        },
      ];
    }
    if (category === "GREENHOUSE") {
      return [
        {
          label: "نوع سازه",
          value:
            values.ghFacilityTypes
              .map((id) => GREENHOUSE_FACILITY_LABELS[id as keyof typeof GREENHOUSE_FACILITY_LABELS] ?? id)
              .join("، ") || "—",
        },
        { label: "مساحت پوشش", value: values.ghCoveredArea?.trim() ? `${values.ghCoveredArea} متر` : "—" },
        {
          label: "سیستم کشت",
          value:
            values.ghGrowingSystems
              .map((id) => GREENHOUSE_GROWING_LABELS[id as keyof typeof GREENHOUSE_GROWING_LABELS] ?? id)
              .join("، ") || "—",
        },
        {
          label: "اقلیم",
          value: GREENHOUSE_CLIMATE_LABELS[values.ghClimate as keyof typeof GREENHOUSE_CLIMATE_LABELS] ?? "—",
        },
        { label: "گونه‌های نشا", value: values.ghPrimaryCrops?.trim() || "—" },
      ];
    }
    return [
      {
        label: "منوی آزمایش",
        value:
          values.labTestMenu
            .map(
              (id) =>
                LAB_TEST_MENU_LABELS[id as keyof typeof LAB_TEST_MENU_LABELS] ??
                id,
            )
            .join("، ") || "—",
      },
      {
        label: "مدت آماده‌سازی",
        value: values.labTurnaroundDays?.trim()
          ? `${Number(values.labTurnaroundDays).toLocaleString("fa-IR")} روز`
          : "—",
      },
    ];
  }, [category, values]);

  const mediaReviewLabel = useMemo(() => {
    const parts: string[] = [];
    if (logoFile || logoUrl) parts.push("لوگو");
    if (gallery.length > 0) {
      parts.push(`${gallery.length.toLocaleString("fa-IR")} تصویر گالری`);
    }
    return parts.length > 0 ? parts.join(" · ") : "بدون رسانه";
  }, [gallery.length, logoFile, logoUrl]);

  const buildPayload = (v: ServiceProviderApplyFormValues) => {
    const geo = pairedGeoFields(v.latitude, v.longitude);
    if (geo.latitude == null || geo.longitude == null) {
      throw new Error("موقعیت روی نقشه الزامی است");
    }
    const yearsRaw = v.yearsOfExperience?.trim();
    const kindPayload: ServiceKindPayload = {
      schemaVersion: 1,
      categories: [category],
      coverageProvinceIds: v.coverageProvinceIds,
      coverageNationwide: v.coverageNationwide,
      coverageNotes: v.coverageNotes?.trim() || null,
      defaultServiceRadiusKm: null,
      // LIVE categories share by default; provider can disable later from profile.
      presenceSharingEnabled: category === "DRONE" || category === "COMBINE",
      yearsOfExperience: yearsRaw ? Number(yearsRaw) : null,
      interestTags: [],
      specialtyPayload: buildSpecialtyPayload(category, v),
      identity: {
        nationalId: v.nationalId.trim(),
        referralCode: v.referralCode?.trim() || null,
      },
    };
    return {
      displayName: v.displayName,
      description: v.description,
      contactPhone: v.contactPhone,
      address: v.addressLine?.trim() || "",
      latitude: geo.latitude,
      longitude: geo.longitude,
      kindPayload,
      termsAccepted: v.termsAccepted,
      logo: logoFile,
      gallery: galleryNewFiles(gallery),
      keptGalleryPaths: galleryKeptPaths(gallery),
    };
  };

  const submit = (v: ServiceProviderApplyFormValues) => {
    const base = buildPayload(v);
    if (editMode && existing) {
      updateApp(
        { applicationId: existing.id, ...base },
        { onSuccess: () => exit() },
      );
      return;
    }
    const { keptGalleryPaths: _k, ...createPayload } = base;
    createApp(createPayload, { onSuccess: () => exit() });
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending || shahkarCheck.isPending) return;
    if (!isLastStep) {
      if (!canProceed) {
        void form.trigger(getServiceProviderApplyStepFields(currentStep.id));
        return;
      }
      void goToNextStep(async () => {
        if (currentStep.id === "media") return true;
        const fieldsOk = await form.trigger(
          getServiceProviderApplyStepFields(currentStep.id),
        );
        if (!fieldsOk) return false;
        if (currentStep.id !== "identity") return true;
        try {
          await shahkarCheck.mutateAsync(form.getValues("nationalId").trim());
          return true;
        } catch {
          return false;
        }
      });
      return;
    }
    void form.handleSubmit(submit)(e);
  };

  if (approved) {
    return (
      <Shell title="تأیید شد" onBack={exit}>
        <Card
          tone="ok"
          icon={<CheckCircle2 className="mx-auto size-10 text-emerald-600" />}
        >
          <h2 className="mt-3 text-base font-bold">درخواست تأیید شد</h2>
          <p className="mt-2 text-sm">
            پروفایل «{config.shortLabelFa}» فعال است.
          </p>
          <Button asChild className="mt-4 w-full">
            <Link href={PROFILE_AFTER_APPLY_PATH}>پروفایل من</Link>
          </Button>
        </Card>
      </Shell>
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
      <Shell title="در حال بررسی" onBack={exit}>
        <Card
          tone="warn"
          icon={<Clock3 className="mx-auto size-10 text-amber-600" />}
        >
          <h2 className="mt-3 text-base font-bold">در صف بررسی</h2>
          <p className="mt-2 text-sm">پس از تأیید کارشناسان فعال می‌شوید.</p>
          <Button asChild variant="outline" className="mt-4 w-full">
            <Link href={PROFILE_AFTER_APPLY_PATH}>بازگشت</Link>
          </Button>
        </Card>
      </Shell>
    );
  }

  return (
    <div
      className="mx-auto min-h-dvh w-full min-w-0 max-w-md overflow-x-hidden bg-background pb-28"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={`عضویت ${config.shortLabelFa}`}
        onBack={() => goToPreviousStep()}
        centerTitle
        subtitle={`مرحله ${(stepIndex + 1).toLocaleString("fa-IR")} از ${SERVICE_PROVIDER_APPLY_STEPS.length.toLocaleString("fa-IR")} · ${currentStep.label}`}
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

        {correction ? (
          <div
            className={cn(
              "mx-4 mt-3 rounded-2xl border px-3.5 py-3 text-[12px] leading-6",
              existing?.status === "CHANGES_REQUESTED"
                ? "border-amber-200 bg-amber-50 text-amber-950"
                : "border-red-200 bg-red-50 text-red-900",
            )}
          >
            <div className="flex gap-2">
              <XCircle className="mt-0.5 size-4 shrink-0" />
              <div>
                <p className="font-bold">
                  {existing?.status === "CHANGES_REQUESTED"
                    ? "نیاز به اصلاح"
                    : "رد شده — اصلاح و ارسال مجدد"}
                </p>
                {correction.note ? (
                  <p className="mt-1 whitespace-pre-wrap opacity-90">
                    {correction.note}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        <Form {...form}>
          <form onSubmit={onSubmit} className="min-w-0 space-y-4 px-4 pt-4">
            {currentStep.id === "intro" ? (
              <>
                <p className="text-[12px] leading-6 text-muted-foreground">
                  درخواست عضویت «{config.labelFa}»
                </p>
                <Field
                  name="displayName"
                  label={<Req>نام نمایشی</Req>}
                  control={form.control}
                >
                  {(f) => <Input placeholder={ph.displayName} {...f} />}
                </Field>
                <Field
                  name="description"
                  label={<Req>معرفی خدمات</Req>}
                  control={form.control}
                >
                  {(f) => (
                    <Textarea
                      rows={4}
                      placeholder={ph.description}
                      className="min-w-0 max-w-full w-full break-words [overflow-wrap:anywhere] [field-sizing:fixed]"
                      {...f}
                    />
                  )}
                </Field>
                <Field
                  name="contactPhone"
                  label={<Req>شماره تماس</Req>}
                  control={form.control}
                >
                  {(f) => (
                    <Input
                      dir="ltr"
                      inputMode="tel"
                      autoComplete="tel"
                      {...f}
                      onChange={(event) =>
                        f.onChange(sanitizePhoneInput(event.target.value))
                      }
                    />
                  )}
                </Field>
              </>
            ) : null}

            {currentStep.id === "activity" ? (
              <>
                <p className="text-[12px] leading-6 text-muted-foreground">
                  فیلدهای ستاره‌دار الزامی‌اند؛ بقیه را در صورت تمایل پر کنید.
                </p>

                {category === "DRONE" ? (
                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="droneOperationTypes"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <ChipSearchMultiSelect
                              label="نوع عملیات"
                              required
                              options={droneOperationTypeOptions}
                              value={field.value}
                              onChange={field.onChange}
                              disabled={pending}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Field
                        name="droneFleetCount"
                        label="تعداد پهپاد"
                        control={form.control}
                      >
                        {(f) => (
                          <Input
                            inputMode="numeric"
                            placeholder={ph.specialty.fleetCount}
                            {...f}
                          />
                        )}
                      </Field>
                      <Field
                        name="droneModel"
                        label="مدل"
                        control={form.control}
                      >
                        {(f) => (
                          <Input placeholder={ph.specialty.model} {...f} />
                        )}
                      </Field>
                    </div>
                  </div>
                ) : null}

                {category === "COMBINE" ? (
                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="combineCrops"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <ChipSearchMultiSelect
                              label="محصولات قابل برداشت"
                              required
                              options={combineCropOptions}
                              value={field.value}
                              onChange={field.onChange}
                              disabled={pending}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Field
                      name="combineFleetCount"
                      label="تعداد کمباین"
                      control={form.control}
                    >
                      {(f) => (
                        <Input
                          inputMode="numeric"
                          placeholder={ph.specialty.fleetCount}
                          {...f}
                        />
                      )}
                    </Field>
                    <FormField
                      control={form.control}
                      name="combineIncludesOperator"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-xl border px-3 py-2.5">
                          <FormLabel className="mb-0">
                            همراه با اپراتور
                          </FormLabel>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                ) : null}

                {category === "LAB" ? (
                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="labTestMenu"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <ChipSearchMultiSelect
                              label="منوی آزمایش"
                              required
                              options={labTestMenuOptions}
                              value={field.value}
                              onChange={field.onChange}
                              disabled={pending}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Field
                      name="labTurnaroundDays"
                      label="مدت آماده‌سازی (روز)"
                      control={form.control}
                    >
                      {(f) => (
                        <Input
                          inputMode="numeric"
                          placeholder={ph.specialty.turnaroundDays}
                          {...f}
                        />
                      )}
                    </Field>
                  </div>
                ) : null}

                {category === "GREENHOUSE" ? (
                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="ghFacilityTypes"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <ChipSearchMultiSelect
                              label="نوع سازه"
                              required
                              options={greenhouseFacilityOptions}
                              value={field.value}
                              onChange={field.onChange}
                              disabled={pending}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Field name="ghCoveredArea" label="مساحت پوشش (متر مربع)" control={form.control}>
                      {(f) => <Input inputMode="decimal" placeholder="مثلاً ۱۲۰۰" {...f} />}
                    </Field>
                    <FormField
                      control={form.control}
                      name="ghGrowingSystems"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <ChipSearchMultiSelect
                              label="سیستم کشت"
                              required
                              options={greenhouseGrowingOptions}
                              value={field.value}
                              onChange={field.onChange}
                              disabled={pending}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="ghClimate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>کنترل اقلیم</FormLabel>
                          <FormControl>
                            <select
                              className="h-10 w-full rounded-xl border bg-background px-3 text-sm"
                              value={field.value}
                              onChange={field.onChange}
                              disabled={pending}
                            >
                              <option value="">انتخاب کنید</option>
                              {Object.entries(GREENHOUSE_CLIMATE_LABELS).map(([id, label]) => (
                                <option key={id} value={id}>
                                  {label}
                                </option>
                              ))}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Field name="ghPrimaryCrops" label="گونه‌های قابل تولید نشا" control={form.control}>
                      {(f) => <Input placeholder="گوجه، خیار، فلفل" {...f} />}
                    </Field>
                    {(
                      [
                        ["ghOffersNursery", "تولید و عرضه نشا و نهال"],
                        ["ghOffersCapacity", "سفارش تولید نشا (ظرفیت آینده)"],
                        ["ghOffersSpace", "اجاره فضای گلخانه"],
                        ["ghPickup", "تحویل حضوری"],
                        ["ghDelivery", "ارسال"],
                      ] as const
                    ).map(([name, label]) => (
                      <FormField
                        key={name}
                        control={form.control}
                        name={name}
                        render={({ field }) => (
                          <FormItem className="flex items-center justify-between rounded-xl border px-3 py-2.5">
                            <FormLabel className="mb-0">{label}</FormLabel>
                            <FormControl>
                              <Switch checked={field.value} onCheckedChange={field.onChange} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    ))}
                    <FormField
                      control={form.control}
                      name="ghDefaultSubstrate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>بستر کشت پیش‌فرض</FormLabel>
                          <FormControl>
                            <select
                              className="h-10 w-full rounded-xl border bg-background px-3 text-sm"
                              value={field.value}
                              onChange={field.onChange}
                              disabled={pending}
                            >
                              <option value="">اختیاری</option>
                              {greenhouseSubstrateOptions.map((option) => (
                                <option key={option.id} value={option.id}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <Field name="ghOrderNotes" label="حداقل سفارش / شرایط عمده" control={form.control}>
                      {(f) => (
                        <Input placeholder="مثلاً حداقل ۵۰۰ بوته؛ عمده با تخفیف" {...f} />
                      )}
                    </Field>
                    <Field name="ghContactHours" label="ساعات پاسخگویی" control={form.control}>
                      {(f) => <Input placeholder="مثلاً ۸ تا ۱۸" {...f} />}
                    </Field>
                  </div>
                ) : null}

                <FormField
                  control={form.control}
                  name="coverageProvinceIds"
                  render={() => (
                    <FormItem>
                      <FormControl>
                        <SearchMultiSelect
                          label="محدوده پوشش"
                          required
                          hint="سراسر کشور یا حداقل یک استان"
                          allowCustom={false}
                          maxItems={40}
                          options={coverageOptions}
                          value={coverageValue}
                          disabled={pending || provincesLoading}
                          onChange={(ids) => {
                            if (ids.includes(COVERAGE_NATIONWIDE_ID)) {
                              form.setValue("coverageNationwide", true, {
                                shouldValidate: true,
                                shouldTouch: true,
                              });
                              form.setValue("coverageProvinceIds", [], {
                                shouldValidate: true,
                                shouldTouch: true,
                              });
                              return;
                            }
                            form.setValue("coverageNationwide", false, {
                              shouldValidate: true,
                              shouldTouch: true,
                            });
                            form.setValue(
                              "coverageProvinceIds",
                              ids.map(Number).filter((n) => Number.isFinite(n)),
                              { shouldValidate: true, shouldTouch: true },
                            );
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Field
                  name="yearsOfExperience"
                  label="سابقه کار (سال)"
                  control={form.control}
                >
                  {(f) => (
                    <Input
                      inputMode="numeric"
                      placeholder={ph.yearsOfExperience}
                      {...f}
                    />
                  )}
                </Field>

                <Field
                  name="coverageNotes"
                  label="یادداشت پوشش"
                  control={form.control}
                >
                  {(f) => (
                    <Textarea
                      rows={3}
                      placeholder={ph.coverageNotes}
                      className="min-w-0 max-w-full w-full break-words [overflow-wrap:anywhere] [field-sizing:fixed]"
                      {...f}
                    />
                  )}
                </Field>
              </>
            ) : null}

            {currentStep.id === "contacts" ? (
              <>
                <p className="text-[12px] leading-6 text-muted-foreground">
                  موقعیت روی نقشه الزامی است. آدرس متنی اختیاری است.
                </p>

                <FormField
                  control={form.control}
                  name="latitude"
                  render={() => (
                    <FormItem>
                      <FormLabel>
                        <Req>موقعیت روی نقشه</Req>
                      </FormLabel>
                      <FormControl>
                        <ProductMapPicker
                          latitude={latitude}
                          longitude={longitude}
                          markerLabel={ph.mapMarker}
                          hideHeader
                          onChange={(coords) => {
                            if (!coords) {
                              form.setValue("latitude", undefined, {
                                shouldDirty: true,
                              });
                              form.setValue("longitude", undefined, {
                                shouldDirty: true,
                              });
                              return;
                            }
                            form.setValue("latitude", coords.latitude, {
                              shouldDirty: true,
                              shouldTouch: true,
                            });
                            form.setValue("longitude", coords.longitude, {
                              shouldDirty: true,
                              shouldTouch: true,
                            });
                            form.clearErrors(["latitude", "longitude"]);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="rounded-xl border border-sky-200/80 bg-sky-50/50 px-3.5 py-3 text-[12px] leading-6 text-sky-950">
                  <p>
                    بعداً می‌توانید موقعیت را از پروفایل خدمات تغییر دهید. پس از
                    پذیرش کارها، همین موقعیت به‌صورت خودکار برای انجام خدمت در
                    نظر گرفته می‌شود.
                  </p>
                </div>

                <Field
                  name="addressLine"
                  label="آدرس متنی (اختیاری)"
                  control={form.control}
                >
                  {(f) => (
                    <Input
                      placeholder={ph.addressLine}
                      className="rounded-xl"
                      {...f}
                    />
                  )}
                </Field>
              </>
            ) : null}

            {currentStep.id === "media" ? (
              <>
                <p className="text-[12px] text-muted-foreground">
                  لوگو الزامی است؛ گالری اختیاری است.
                </p>
                <LogoImagePicker
                  value={logoFile}
                  existingUrl={logoUrl}
                  onChange={setLogoFile}
                  onClearExisting={() => setLogoUrl(null)}
                  disabled={pending}
                  label="لوگو / تصویر پروفایل *"
                />
                {!logoFile && !logoUrl ? (
                  <p className="text-[12px] text-destructive">
                    لوگو الزامی است
                  </p>
                ) : null}
                <ImageGalleryPicker
                  title="گالری"
                  description="حداکثر ۱۲ تصویر"
                  items={gallery}
                  onChange={setGallery}
                  maxCount={12}
                  disabled={pending}
                />
              </>
            ) : null}

            {currentStep.id === "identity" ? (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[15px] font-bold">احراز هویت</h2>
                  <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
                    کد ملی باید متعلق به صاحب شماره موبایل حساب شما باشد. با
                    ادامه، استعلام شاهکار انجام می‌شود و در صورت عدم تطابق
                    نمی‌توانید این مرحله را رد کنید.
                  </p>
                  {profile?.phone ? (
                    <p
                      className="mt-2 text-[12px] text-foreground/80"
                      dir="ltr"
                    >
                      موبایل حساب: {profile.phone}
                    </p>
                  ) : null}
                </div>
                <Field name="nationalId" label="کد ملی" control={form.control}>
                  {(f) => {
                    const live = nationalIdLiveMessage(String(f.value ?? ""));
                    return (
                      <div className="space-y-1.5">
                        <Input
                          dir="ltr"
                          inputMode="numeric"
                          maxLength={10}
                          placeholder="۱۰ رقم"
                          className="rounded-xl"
                          value={String(f.value ?? "")}
                          disabled={pending || shahkarCheck.isPending}
                          onBlur={f.onBlur}
                          onChange={(event) =>
                            f.onChange(
                              event.target.value
                                .replace(/\D/g, "")
                                .slice(0, 10),
                            )
                          }
                        />
                        {live ? (
                          <p className="text-[12px] text-destructive">{live}</p>
                        ) : String(f.value ?? "").length === 10 ? (
                          <p className="text-[12px] text-emerald-700">
                            کد ملی معتبر است
                          </p>
                        ) : null}
                      </div>
                    );
                  }}
                </Field>
                <Field
                  name="referralCode"
                  label="کد معرف (اختیاری)"
                  control={form.control}
                >
                  {(f) => (
                    <Input
                      placeholder="اگر معرفی شده‌اید"
                      className="rounded-xl"
                      disabled={pending || shahkarCheck.isPending}
                      {...f}
                      value={String(f.value ?? "")}
                    />
                  )}
                </Field>
              </div>
            ) : null}

            {currentStep.id === "review" ? (
              <div className="space-y-4">
                <div>
                  <h2 className="text-[15px] font-bold">بازبینی و ارسال</h2>
                  <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
                    خلاصه اطلاعات را بررسی کنید؛ در صورت نیاز با دکمه بازگشت
                    اصلاح کنید.
                  </p>
                </div>

                <ReviewSection title="معرفی">
                  <ReviewRow
                    label="نام نمایشی"
                    value={values.displayName || "—"}
                  />
                  <ReviewRow label="دسته خدمات" value={config.labelFa} />
                  <ReviewRow
                    label="شماره تماس"
                    value={values.contactPhone || "—"}
                    dir="ltr"
                  />
                  <ReviewRow
                    label="معرفی"
                    value={values.description?.trim() || "—"}
                    multiline
                  />
                </ReviewSection>

                <ReviewSection title="تخصص و پوشش">
                  {specialtyReviewRows.map((row) => (
                    <ReviewRow
                      key={row.label}
                      label={row.label}
                      value={row.value}
                    />
                  ))}
                  <ReviewRow label="محدوده پوشش" value={coverageReviewLabel} />
                  <ReviewRow
                    label="سابقه کار"
                    value={
                      values.yearsOfExperience?.trim()
                        ? `${Number(values.yearsOfExperience).toLocaleString("fa-IR")} سال`
                        : "—"
                    }
                  />
                  {values.coverageNotes?.trim() ? (
                    <ReviewRow
                      label="یادداشت پوشش"
                      value={values.coverageNotes.trim()}
                      multiline
                    />
                  ) : null}
                </ReviewSection>

                <ReviewSection title="محل فعالیت">
                  <ReviewRow
                    label="موقعیت نقشه"
                    value={
                      latitude != null && longitude != null
                        ? "ثبت شده"
                        : "ثبت نشده"
                    }
                  />
                  <ReviewRow
                    label="آدرس"
                    value={values.addressLine?.trim() || "—"}
                    multiline
                  />
                </ReviewSection>

                <ReviewSection title="رسانه">
                  <ReviewRow label="تصاویر" value={mediaReviewLabel} />
                </ReviewSection>

                <ReviewSection title="احراز هویت">
                  <ReviewRow
                    label="کد ملی"
                    value={values.nationalId || "—"}
                    dir="ltr"
                  />
                  {values.referralCode?.trim() ? (
                    <ReviewRow label="کد معرف" value={values.referralCode} />
                  ) : null}
                </ReviewSection>

                <FormField
                  control={form.control}
                  name="termsAccepted"
                  render={({ field }) => (
                    <FormItem className="flex items-start gap-3 pt-1">
                      <FormControl>
                        <input
                          type="checkbox"
                          className="mt-1 size-4 accent-emerald-700"
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      </FormControl>
                      <div className="min-w-0 space-y-1">
                        <FormLabel className="text-[12px] font-medium leading-5 text-foreground">
                          قوانین عضویت خدمات‌دهنده را می‌پذیرم.
                        </FormLabel>
                        <p className="text-[11px] leading-5 text-muted-foreground">
                          با ارسال درخواست، اطلاعات شما برای بررسی کارشناسان
                          سامانه ارسال می‌شود.
                        </p>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />
              </div>
            ) : null}

            <div className="sticky bottom-0 z-10 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur">
              <Button
                type="submit"
                className="h-11 w-full rounded-xl font-bold"
                disabled={!canProceed || pending || shahkarCheck.isPending}
              >
                {pending || shahkarCheck.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                {shahkarCheck.isPending
                  ? "در حال استعلام…"
                  : pending
                    ? "در حال ارسال…"
                    : !isLastStep
                      ? "ادامه"
                      : "ارسال درخواست"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
      <ShahkarCheckingOverlay open={shahkarCheck.isPending} />
    </div>
  );
};

type Ctrl = ReturnType<
  typeof useForm<ServiceProviderApplyFormValues>
>["control"];

const Field = <TName extends keyof ServiceProviderApplyFormValues>({
  name,
  label,
  control,
  children,
}: {
  name: TName;
  label: ReactNode;
  control: Ctrl;
  children: (
    field: ControllerRenderProps<ServiceProviderApplyFormValues, TName>,
  ) => ReactNode;
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem className="min-w-0">
        <FormLabel>{label}</FormLabel>
        <FormControl>{children(field)}</FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

const ReviewSection = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section className="space-y-1">
    <h3 className="text-[12px] font-bold text-muted-foreground">{title}</h3>
    <div className="space-y-0.5">{children}</div>
  </section>
);

const ReviewRow = ({
  label,
  value,
  multiline = false,
  dir,
}: {
  label: string;
  value: string;
  multiline?: boolean;
  dir?: "ltr" | "rtl";
}) => (
  <div
    className={cn(
      "flex gap-3 py-2 text-sm",
      multiline ? "flex-col items-stretch" : "items-start justify-between",
    )}
  >
    <span className="shrink-0 text-[12px] text-muted-foreground">{label}</span>
    <span
      dir={dir}
      className={cn(
        "font-semibold text-foreground",
        multiline ? "whitespace-pre-wrap leading-6" : "text-left",
      )}
    >
      {value}
    </span>
  </div>
);

const Shell = ({
  title,
  onBack,
  children,
}: {
  title: string;
  onBack: () => void;
  children: ReactNode;
}) => (
  <div className="mx-auto min-h-dvh w-full max-w-md bg-background" dir="rtl">
    <MobileFixedPageHeader title={title} onBack={onBack} centerTitle />
    <div className={MOBILE_FIXED_HEADER_PT}>{children}</div>
  </div>
);

const Card = ({
  tone,
  icon,
  children,
}: {
  tone: "ok" | "warn";
  icon: ReactNode;
  children: ReactNode;
}) => (
  <div
    className={cn(
      "mx-4 mt-6 rounded-2xl border p-5 text-center",
      tone === "ok"
        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
        : "border-amber-200 bg-amber-50 text-amber-900",
    )}
  >
    {icon}
    {children}
  </div>
);
