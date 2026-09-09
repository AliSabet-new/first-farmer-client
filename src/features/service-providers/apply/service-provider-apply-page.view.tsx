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
import {
  useCreateServiceApplication,
  useUpdateServiceApplication,
} from "@/features/service-providers/api/use-create-service-application.api";
import { useMyServiceApplication } from "@/features/service-providers/api/use-my-service-application.api";
import {
  COVERAGE_NATIONWIDE_ID,
  combineCropOptions,
  droneOperationTypeOptions,
  labTestMenuOptions,
  SERVICE_APPLY_PLACEHOLDERS,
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
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import { PROFILE_SERVICE_PATH } from "@/features/service-providers/service-providers.routes";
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
    <span className="text-destructive" aria-hidden>*</span>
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
    () => navigateReplaceTo(router, PROFILE_SERVICE_PATH),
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
      coverageProvinceIds: [],
      coverageNationwide: false,
      coverageNotes: "",
      defaultServiceRadiusKm: "",
      termsAccepted: false,
    },
  });

  const latitude = form.watch("latitude");
  const longitude = form.watch("longitude");
  const values = form.watch();

  const canProceed =
    isServiceProviderApplyStepReady(currentStep.id, values, category) &&
    !pending;

  useEffect(() => {
    if (existing || prefilled || !profile?.phone) return;
    form.setValue("contactPhone", profile.phone, { shouldValidate: true });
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
      contactPhone: existing.contactPhone,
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
      defaultServiceRadiusKm: numStr(
        payload?.defaultServiceRadiusKm ?? existing.serviceRadiusKm,
      ),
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
    setLogoUrl(resolveStorageUrl(existing.logoPath) ?? existing.logoPath ?? null);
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

  const buildPayload = (v: ServiceProviderApplyFormValues) => {
    const geo = pairedGeoFields(v.latitude, v.longitude);
    if (geo.latitude == null || geo.longitude == null) {
      throw new Error("موقعیت روی نقشه الزامی است");
    }
    const radius = v.defaultServiceRadiusKm?.trim()
      ? Number(v.defaultServiceRadiusKm)
      : null;
    const yearsRaw = v.yearsOfExperience?.trim();
    const kindPayload: ServiceKindPayload = {
      schemaVersion: 1,
      categories: [category],
      coverageProvinceIds: v.coverageProvinceIds,
      coverageNationwide: v.coverageNationwide,
      coverageNotes: v.coverageNotes?.trim() || null,
      defaultServiceRadiusKm:
        radius != null && Number.isFinite(radius) ? radius : null,
      presenceSharingEnabled: false,
      yearsOfExperience: yearsRaw ? Number(yearsRaw) : null,
      interestTags: [],
      specialtyPayload: buildSpecialtyPayload(category, v),
    };
    return {
      displayName: v.displayName,
      description: v.description,
      contactPhone: v.contactPhone,
      address: v.addressLine,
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
    if (!canProceed) return;
    if (stepIndex < SERVICE_PROVIDER_APPLY_STEPS.length - 1) {
      void goToNextStep(async () => {
        if (currentStep.id === "review" || currentStep.id === "media")
          return true;
        return form.trigger(SERVICE_PROVIDER_APPLY_STEP_FIELDS[currentStep.id]);
      });
      return;
    }
    void form.handleSubmit(submit)(e);
  };

  if (approved) {
    return (
      <Shell title="تأیید شد" onBack={exit}>
        <Card tone="ok" icon={<CheckCircle2 className="mx-auto size-10 text-emerald-600" />}>
          <h2 className="mt-3 text-base font-bold">درخواست تأیید شد</h2>
          <p className="mt-2 text-sm">پروفایل «{config.shortLabelFa}» فعال است.</p>
          <Button asChild className="mt-4 w-full">
            <Link href={PROFILE_SERVICE_PATH}>خدمات من</Link>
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
        <Card tone="warn" icon={<Clock3 className="mx-auto size-10 text-amber-600" />}>
          <h2 className="mt-3 text-base font-bold">در صف بررسی</h2>
          <p className="mt-2 text-sm">پس از تأیید کارشناسان فعال می‌شوید.</p>
          <Button asChild variant="outline" className="mt-4 w-full">
            <Link href={PROFILE_SERVICE_PATH}>بازگشت</Link>
          </Button>
        </Card>
      </Shell>
    );
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28" dir="rtl">
      <MobileFixedPageHeader
        title={`عضویت ${config.shortLabelFa}`}
        onBack={() => goToPreviousStep()}
        centerTitle
        subtitle={`مرحله ${(stepIndex + 1).toLocaleString("fa-IR")} از ${SERVICE_PROVIDER_APPLY_STEPS.length.toLocaleString("fa-IR")} · ${currentStep.label}`}
      />

      <div className={MOBILE_FIXED_HEADER_PT}>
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
          <form onSubmit={onSubmit} className="space-y-4 px-4 pt-4">
            {currentStep.id === "intro" ? (
              <>
                <p className="text-[12px] leading-6 text-muted-foreground">
                  درخواست عضویت «{config.labelFa}»
                </p>
                <Field name="displayName" label={<Req>نام نمایشی</Req>} control={form.control}>
                  {(f) => <Input placeholder={ph.displayName} {...f} />}
                </Field>
                <Field name="description" label={<Req>معرفی خدمات</Req>} control={form.control}>
                  {(f) => (
                    <Textarea rows={4} placeholder={ph.description} {...f} />
                  )}
                </Field>
                <Field name="contactPhone" label={<Req>شماره تماس</Req>} control={form.control}>
                  {(f) => <Input dir="ltr" {...f} />}
                </Field>
              </>
            ) : null}

            {currentStep.id === "activity" ? (
              <>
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
                        {(f) => <Input inputMode="numeric" {...f} />}
                      </Field>
                      <Field name="droneModel" label="مدل" control={form.control}>
                        {(f) => <Input placeholder={ph.specialty.model} {...f} />}
                      </Field>
                    </div>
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
                      {(f) => <Input inputMode="numeric" {...f} />}
                    </Field>
                    <FormField
                      control={form.control}
                      name="combineIncludesOperator"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-xl border px-3 py-2.5">
                          <FormLabel className="mb-0">همراه با اپراتور</FormLabel>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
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
                      {(f) => <Input inputMode="numeric" {...f} />}
                    </Field>
                  </>
                ) : null}

                <FormField
                  control={form.control}
                  name="coverageProvinceIds"
                  render={() => (
                    <FormItem>
                      <FormControl>
                        <SearchMultiSelect
                          label="محدوده پوشش"
                          allowCustom={false}
                          maxItems={40}
                          options={coverageOptions}
                          value={coverageValue}
                          disabled={pending || provincesLoading}
                          onChange={(ids) => {
                            if (ids.includes(COVERAGE_NATIONWIDE_ID)) {
                              form.setValue("coverageNationwide", true, {
                                shouldValidate: true,
                              });
                              form.setValue("coverageProvinceIds", [], {
                                shouldValidate: true,
                              });
                              return;
                            }
                            form.setValue("coverageNationwide", false, {
                              shouldValidate: true,
                            });
                            form.setValue(
                              "coverageProvinceIds",
                              ids.map(Number).filter((n) => Number.isFinite(n)),
                              { shouldValidate: true },
                            );
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Field
                  name="defaultServiceRadiusKm"
                  label="شعاع خدمت (کیلومتر)"
                  control={form.control}
                >
                  {(f) => (
                    <Input
                      inputMode="numeric"
                      placeholder={ph.coverageRadius}
                      {...f}
                    />
                  )}
                </Field>
              </>
            ) : null}

            {currentStep.id === "contacts" ? (
              <>
                <p className="text-[12px] leading-6 text-muted-foreground">
                  آدرس دقیق و موقعیت روی نقشه الزامی است.
                </p>
                <Field name="addressLine" label={<Req>آدرس دقیق</Req>} control={form.control}>
                  {(f) => (
                    <Input placeholder={ph.addressLine} className="rounded-xl" {...f} />
                  )}
                </Field>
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
                            if (!coords) return;
                            form.setValue("latitude", coords.latitude, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            form.setValue("longitude", coords.longitude, {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : null}

            {currentStep.id === "media" ? (
              <>
                <p className="text-[12px] text-muted-foreground">
                  لوگو و گالری اختیاری‌اند.
                </p>
                <LogoImagePicker
                  value={logoFile}
                  existingUrl={logoUrl}
                  onChange={setLogoFile}
                  onClearExisting={() => setLogoUrl(null)}
                  disabled={pending}
                  label="لوگو / تصویر پروفایل"
                />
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

            {currentStep.id === "review" ? (
              <>
                <h2 className="text-[15px] font-bold">بازبینی و ارسال</h2>
                <Review label="نام" value={form.getValues("displayName")} />
                <Review label="دسته" value={config.labelFa} />
                <Review
                  label="آدرس"
                  value={form.getValues("addressLine")?.trim() || "—"}
                />
                <Review
                  label="نقشه"
                  value={
                    latitude != null && longitude != null
                      ? "ثبت شده"
                      : "ثبت نشده"
                  }
                />
                <FormField
                  control={form.control}
                  name="termsAccepted"
                  render={({ field }) => (
                    <FormItem className="flex items-start gap-3 rounded-xl border px-3 py-3">
                      <FormControl>
                        <input
                          type="checkbox"
                          className="mt-1 size-4"
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      </FormControl>
                      <FormLabel className="text-[12px] font-normal leading-5">
                        قوانین عضویت خدمات‌دهنده را می‌پذیرم.
                      </FormLabel>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : null}

            <div className="sticky bottom-0 z-10 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur">
              <Button
                type="submit"
                className="h-11 w-full rounded-xl font-bold"
                disabled={!canProceed}
              >
                {pending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : stepIndex < SERVICE_PROVIDER_APPLY_STEPS.length - 1 ? (
                  "ادامه"
                ) : (
                  "ارسال درخواست"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

type Ctrl = ReturnType<
  typeof useForm<ServiceProviderApplyFormValues>
>["control"];

const Field = ({
  name,
  label,
  control,
  children,
}: {
  name: keyof ServiceProviderApplyFormValues;
  label: ReactNode;
  control: Ctrl;
  children: (field: Record<string, unknown>) => ReactNode;
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>{children(field as Record<string, unknown>)}</FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

const Review = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-3 rounded-xl bg-muted/40 px-3 py-2.5 text-sm">
    <span className="text-[12px] text-muted-foreground">{label}</span>
    <span className="font-semibold">{value}</span>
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
