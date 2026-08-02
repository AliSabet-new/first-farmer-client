"use client";

import { Image } from "@/components/app-image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { parseAsInteger, parseAsStringEnum, useQueryState } from "nuqs";
import { ArrowLeft, ArrowRight, ChevronRight, ImagePlus, Loader2, MapPin, X } from "lucide-react";
import { useForm } from "react-hook-form";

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
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import { useCreateEquipmentOffering } from "@/features/equipment/api/use-equipment.api";
import { EquipmentKindIcon } from "@/features/equipment/components/equipment-badges";
import {
  EQUIPMENT_KIND_LABELS,
  EQUIPMENT_MODE_LABELS,
  OPERATION_TYPE_LABELS,
  PRICING_BASIS_LABELS,
  type DroneOperationType,
  type EquipmentKind,
  type EquipmentMode,
  type EquipmentPricingBasis,
} from "@/features/equipment/types";
import { equipmentListPath } from "@/features/equipment/equipment-routes";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useComingSoonRouteGuard } from "@/features/services/hooks/use-coming-soon-service-disabled";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import { cn } from "@/lib/utils";

type FormValues = {
  equipmentKind: EquipmentKind;
  title: string;
  description: string;
  modes: EquipmentMode[];
  provinceId: number;
  cityId: number;
  latitude?: number;
  longitude?: number;
  serviceRadiusKm: string;
  pricingBasis: EquipmentPricingBasis;
  priceRate: string;
  includesOperator: boolean;
  brand: string;
  model: string;
  manufactureYear: string;
  droneFlightHours: string;
  payloadKg: string;
  tankCapacityL: string;
  coverageHectaresPerHour: string;
  operationTypes: DroneOperationType[];
  certificationNotes: string;
  operatingHours: string;
  horsepower: string;
  headerWidthM: string;
  supportedCropsText: string;
  grainCapacityKg: string;
};

const STEPS = [
  { id: "basics", label: "نوع و معرفی" },
  { id: "specs", label: "مشخصات و قیمت" },
  { id: "location", label: "موقعیت پایه" },
  { id: "images", label: "تصاویر" },
  { id: "review", label: "بازبینی و ثبت" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

export const EquipmentCreatePageView = () => {
  const blocked = useComingSoonRouteGuard("/equipment/new");
  const router = useRouter();
  const [businessIdParam] = useQueryState("businessId", parseAsInteger);
  const [kindParam] = useQueryState(
    "kind",
    parseAsStringEnum(["DRONE", "COMBINE"] as const),
  );
  const businessId = businessIdParam && businessIdParam > 0 ? businessIdParam : undefined;
  const { data: myBusinesses = [] } = useMyBusinesses(Boolean(businessId));
  const selectedBusiness = useMemo(
    () => myBusinesses.find((business) => business.id === businessId),
    [businessId, myBusinesses],
  );
  const allowedKinds = useMemo(() => {
    const caps = selectedBusiness?.equipmentCapabilities ?? [];
    return (["DRONE", "COMBINE"] as EquipmentKind[]).filter((kind) => caps.includes(kind));
  }, [selectedBusiness]);
  const defaultKind =
    (kindParam && allowedKinds.includes(kindParam) ? kindParam : null) ??
    allowedKinds[0] ??
    "DRONE";
  const leavePage = useNavigateBack(
    businessId ? `/profile/business/${businessId}` : equipmentListPath(defaultKind),
  );
  const createMutation = useCreateEquipmentOffering();
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const [locationOpen, setLocationOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [images, setImages] = useState<File[]>([]);
  const [imagesError, setImagesError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    mode: "onChange",
    defaultValues: {
      equipmentKind: defaultKind,
      title: "",
      description: "",
      modes: ["SERVICE"],
      provinceId: 0,
      cityId: 0,
      serviceRadiusKm: "50",
      pricingBasis: "PER_HECTARE",
      priceRate: "",
      includesOperator: true,
      brand: "",
      model: "",
      manufactureYear: "",
      droneFlightHours: "",
      payloadKg: "",
      tankCapacityL: "",
      coverageHectaresPerHour: "",
      operationTypes: ["SPRAYING"],
      certificationNotes: "",
      operatingHours: "",
      horsepower: "",
      headerWidthM: "",
      supportedCropsText: "",
      grainCapacityKg: "",
    },
  });

  const currentStep = STEPS[stepIndex];
  const kind = form.watch("equipmentKind");
  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const modes = form.watch("modes");
  const operationTypes = form.watch("operationTypes");
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId || null);

  useEffect(() => {
    if (!allowedKinds.length) return;
    if (!allowedKinds.includes(form.getValues("equipmentKind"))) {
      form.setValue("equipmentKind", allowedKinds[0]);
    }
  }, [allowedKinds, form]);

  const provinceLabel = provinces.find((p) => p.id === provinceId)?.name;
  const cityLabel = cities.find((c) => c.id === cityId)?.name;
  const locationLabel =
    provinceLabel && cityLabel ? `${provinceLabel}، ${cityLabel}` : (provinceLabel ?? null);

  const previewUrls = useMemo(() => images.map((file) => URL.createObjectURL(file)), [images]);

  const toggleMode = (mode: EquipmentMode) => {
    const next = modes.includes(mode) ? modes.filter((item) => item !== mode) : [...modes, mode];
    form.setValue("modes", next.length ? next : ["SERVICE"]);
  };

  const toggleOperation = (op: DroneOperationType) => {
    const next = operationTypes.includes(op)
      ? operationTypes.filter((item) => item !== op)
      : [...operationTypes, op];
    form.setValue("operationTypes", next);
  };

  const addImages = (files: FileList | null) => {
    if (!files?.length) return;
    setImages((current) => [...current, ...Array.from(files)].slice(0, 10));
    setImagesError(null);
  };

  const removeImage = (index: number) => {
    setImages((current) => current.filter((_, i) => i !== index));
  };

  const validateStep = async (stepId: StepId) => {
    if (stepId === "basics") {
      return form.trigger(["title"]);
    }
    if (stepId === "specs") {
      return form.trigger(["priceRate"]);
    }
    if (stepId === "location") {
      let valid = true;
      if (!form.getValues("provinceId") || !form.getValues("cityId")) {
        form.setError("cityId", { message: "انتخاب استان و شهر الزامی است" });
        valid = false;
      } else {
        form.clearErrors("cityId");
      }
      if (form.getValues("latitude") == null || form.getValues("longitude") == null) {
        form.setError("latitude", { message: "موقعیت پایه ماشین روی نقشه الزامی است" });
        valid = false;
      } else {
        form.clearErrors("latitude");
      }
      return valid;
    }
    if (stepId === "images") {
      if (!images.length) {
        setImagesError("حداقل یک تصویر از ماشین بارگذاری کنید");
        return false;
      }
      setImagesError(null);
      return true;
    }
    return true;
  };

  const goNext = async () => {
    const valid = await validateStep(currentStep.id);
    if (!valid) return;
    setStepIndex((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const goBack = () => setStepIndex((current) => Math.max(current - 1, 0));

  const onSubmit = form.handleSubmit((values) => {
    const fd = new FormData();
    if (businessId) fd.append("businessId", String(businessId));
    fd.append("equipmentKind", values.equipmentKind);
    fd.append("title", values.title.trim());
    if (values.description.trim()) fd.append("description", values.description.trim());
    fd.append("modes", JSON.stringify(values.modes));
    fd.append("latitude", String(values.latitude));
    fd.append("longitude", String(values.longitude));
    fd.append("provinceId", String(values.provinceId));
    fd.append("cityId", String(values.cityId));
    if (values.serviceRadiusKm) fd.append("serviceRadiusKm", values.serviceRadiusKm);
    fd.append("pricingBasis", values.pricingBasis);
    fd.append("priceRate", values.priceRate);
    fd.append("includesOperator", String(values.includesOperator));
    fd.append("isAvailable", "true");
    if (values.brand) fd.append("brand", values.brand);
    if (values.model) fd.append("model", values.model);
    if (values.manufactureYear) fd.append("manufactureYear", values.manufactureYear);
    if (values.certificationNotes) fd.append("certificationNotes", values.certificationNotes);

    if (values.equipmentKind === "DRONE") {
      fd.append("operationTypes", JSON.stringify(values.operationTypes));
      if (values.droneFlightHours) fd.append("droneFlightHours", values.droneFlightHours);
      if (values.payloadKg) fd.append("payloadKg", values.payloadKg);
      if (values.tankCapacityL) fd.append("tankCapacityL", values.tankCapacityL);
      if (values.coverageHectaresPerHour) {
        fd.append("coverageHectaresPerHour", values.coverageHectaresPerHour);
      }
    } else {
      if (values.operatingHours) fd.append("operatingHours", values.operatingHours);
      if (values.horsepower) fd.append("horsepower", values.horsepower);
      if (values.headerWidthM) fd.append("headerWidthM", values.headerWidthM);
      if (values.grainCapacityKg) fd.append("grainCapacityKg", values.grainCapacityKg);
      const crops = values.supportedCropsText
        .split(/[،,]/)
        .map((item) => item.trim())
        .filter(Boolean);
      fd.append("supportedCrops", JSON.stringify(crops));
    }

    images.forEach((file) => fd.append("images", file));

    createMutation.mutate(fd, {
      onSuccess: () => {
        router.push(businessId ? `/profile/business/${businessId}` : equipmentListPath(values.equipmentKind));
      },
    });
  });

  if (blocked) return null;

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => (stepIndex > 0 ? goBack() : leavePage())}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-bold">ثبت پهپاد / کمباین</h1>
            <p className="text-xs text-muted-foreground">{currentStep.label}</p>
          </div>
          <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
            {(stepIndex + 1).toLocaleString("fa-IR")} از {STEPS.length.toLocaleString("fa-IR")}
          </span>
        </div>
        <div className="flex gap-1 px-4 pb-3">
          {STEPS.map((step, index) => (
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
        <form onSubmit={onSubmit} className="pb-28">
          <div className="space-y-4 px-4 py-5">
            {currentStep.id === "basics" ? (
              <>
                <div>
                  <p className="mb-2 text-sm font-medium">نوع ماشین</p>
                  {!businessId || allowedKinds.length === 0 ? (
                    <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-700">
                      برای ثبت ماشین باید از داشبورد کسب‌وکار تأییدشده پهپاد یا کمباین وارد شوید.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {allowedKinds.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => form.setValue("equipmentKind", value)}
                          className={cn(
                            "flex flex-col items-center gap-2 rounded-2xl border px-3 py-4 text-sm font-medium transition",
                            kind === value
                              ? "border-primary bg-primary/5 text-primary"
                              : "border-border text-muted-foreground",
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-11 items-center justify-center rounded-full text-white",
                              value === "DRONE" ? "bg-sky-600" : "bg-amber-600",
                            )}
                          >
                            <EquipmentKindIcon kind={value} className="size-6" />
                          </span>
                          {EQUIPMENT_KIND_LABELS[value]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <FormField
                  control={form.control}
                  name="title"
                  rules={{
                    required: "عنوان الزامی است",
                    minLength: { value: 3, message: "حداقل ۳ کاراکتر" },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>عنوان</FormLabel>
                      <FormControl>
                        <Input placeholder="مثلاً پهپاد سم‌پاش DJI Agras T40" {...field} />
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
                      <FormLabel>توضیحات (اختیاری)</FormLabel>
                      <FormControl>
                        <Textarea rows={4} placeholder="شرایط کار، سابقه دستگاه و..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div>
                  <p className="mb-2 text-sm font-medium">حالت ارائه</p>
                  <div className="flex gap-2">
                    {(["SERVICE", "RENTAL"] as EquipmentMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => toggleMode(mode)}
                        className={cn(
                          "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                          modes.includes(mode)
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border text-muted-foreground",
                        )}
                      >
                        {EQUIPMENT_MODE_LABELS[mode]}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : null}

            {currentStep.id === "specs" ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="brand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>برند</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="model"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>مدل</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="manufactureYear"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>سال ساخت</FormLabel>
                        <FormControl>
                          <Input type="number" inputMode="numeric" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priceRate"
                    rules={{ required: "نرخ الزامی است" }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>نرخ (تومان)</FormLabel>
                        <FormControl>
                          <Input type="number" inputMode="numeric" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="pricingBasis"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>مبنای قیمت</FormLabel>
                      <div className="flex flex-wrap gap-2">
                        {(Object.keys(PRICING_BASIS_LABELS) as EquipmentPricingBasis[]).map(
                          (basis) => (
                            <button
                              key={basis}
                              type="button"
                              onClick={() => field.onChange(basis)}
                              className={cn(
                                "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                                field.value === basis
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border text-muted-foreground",
                              )}
                            >
                              {PRICING_BASIS_LABELS[basis]}
                            </button>
                          ),
                        )}
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="includesOperator"
                  render={({ field }) => (
                    <FormItem>
                      <label className="flex items-center justify-between rounded-xl border border-border px-4 py-3">
                        <span className="text-sm font-medium">شامل اپراتور / راننده</span>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                          className="size-4 accent-primary"
                        />
                      </label>
                    </FormItem>
                  )}
                />

                {kind === "DRONE" ? (
                  <div className="space-y-3 rounded-2xl border border-border bg-muted/20 p-4">
                    <p className="text-sm font-bold">جزئیات پهپاد</p>
                    <div>
                      <p className="mb-2 text-xs font-medium text-muted-foreground">نوع عملیات</p>
                      <div className="flex flex-wrap gap-2">
                        {(Object.keys(OPERATION_TYPE_LABELS) as DroneOperationType[]).map((op) => (
                          <button
                            key={op}
                            type="button"
                            onClick={() => toggleOperation(op)}
                            className={cn(
                              "rounded-full border px-3 py-1 text-xs transition",
                              operationTypes.includes(op)
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border text-muted-foreground",
                            )}
                          >
                            {OPERATION_TYPE_LABELS[op]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <LabeledInput label="ساعات پرواز" type="number" {...form.register("droneFlightHours")} />
                      <LabeledInput label="ظرفیت بار (کیلو)" type="number" {...form.register("payloadKg")} />
                      <LabeledInput label="مخزن (لیتر)" type="number" {...form.register("tankCapacityL")} />
                      <LabeledInput
                        label="پوشش (هکتار/ساعت)"
                        type="number"
                        {...form.register("coverageHectaresPerHour")}
                      />
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-medium text-muted-foreground">مجوز / گواهی</p>
                      <Textarea rows={2} {...form.register("certificationNotes")} />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 rounded-2xl border border-border bg-muted/20 p-4">
                    <p className="text-sm font-bold">جزئیات کمباین</p>
                    <div className="grid grid-cols-2 gap-3">
                      <LabeledInput label="ساعات کارکرد" type="number" {...form.register("operatingHours")} />
                      <LabeledInput label="اسب بخار" type="number" {...form.register("horsepower")} />
                      <LabeledInput label="عرض هد (متر)" type="number" {...form.register("headerWidthM")} />
                      <LabeledInput label="ظرفیت دانه (کیلو)" type="number" {...form.register("grainCapacityKg")} />
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-medium text-muted-foreground">
                        محصولات قابل برداشت
                      </p>
                      <Input placeholder="مثلاً گندم" {...form.register("supportedCropsText")} />
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-medium text-muted-foreground">مجوز / بیمه</p>
                      <Textarea rows={2} {...form.register("certificationNotes")} />
                    </div>
                  </div>
                )}
              </>
            ) : null}

            {currentStep.id === "location" ? (
              <>
                <MobileSearchPickerRow
                  label="استان و شهر"
                  value={locationLabel}
                  placeholder="انتخاب استان و شهر"
                  icon={<MapPin className="h-5 w-5" />}
                  isLoading={provincesLoading}
                  onClick={() => setLocationOpen(true)}
                />
                {form.formState.errors.cityId?.message ? (
                  <p className="text-xs font-medium text-destructive">
                    {form.formState.errors.cityId.message}
                  </p>
                ) : null}

                <ProductMapPicker
                  latitude={form.watch("latitude")}
                  longitude={form.watch("longitude")}
                  onChange={(coords) => {
                    form.setValue("latitude", coords?.latitude);
                    form.setValue("longitude", coords?.longitude);
                    if (coords) form.clearErrors("latitude");
                  }}
                  markerLabel="پایه ماشین"
                  required
                  error={form.formState.errors.latitude?.message}
                />

                <FormField
                  control={form.control}
                  name="serviceRadiusKm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>شعاع سرویس‌دهی (کیلومتر)</FormLabel>
                      <FormControl>
                        <Input type="number" inputMode="numeric" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : null}

            {currentStep.id === "images" ? (
              <div className="space-y-3">
                <label
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-5 py-10 text-center transition",
                    imagesError ? "border-destructive/50 bg-destructive/5" : "border-border bg-muted/20",
                  )}
                >
                  <ImagePlus className="size-8 text-muted-foreground/60" />
                  <span className="text-[13px] font-medium">افزودن تصویر ماشین</span>
                  <span className="text-[11px] text-muted-foreground">حداکثر ۱۰ تصویر</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(event) => {
                      addImages(event.target.files);
                      event.target.value = "";
                    }}
                  />
                </label>
                {imagesError ? (
                  <p className="text-xs font-medium text-destructive">{imagesError}</p>
                ) : null}
                {previewUrls.length ? (
                  <div className="grid grid-cols-3 gap-2">
                    {previewUrls.map((url, index) => (
                      <div key={url} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                        <Image src={url} alt="" fill unoptimized className="object-cover" sizes="140px" />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute left-1 top-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white"
                          aria-label="حذف تصویر"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {currentStep.id === "review" ? (
              <div className="space-y-3 rounded-2xl border border-border bg-card p-4 text-sm">
                <ReviewRow label="نوع" value={EQUIPMENT_KIND_LABELS[kind]} />
                <ReviewRow label="عنوان" value={form.getValues("title") || "—"} />
                <ReviewRow
                  label="حالت ارائه"
                  value={modes.map((mode) => EQUIPMENT_MODE_LABELS[mode]).join("، ")}
                />
                <ReviewRow
                  label="نرخ"
                  value={`${form.getValues("priceRate") || "—"} / ${PRICING_BASIS_LABELS[form.getValues("pricingBasis")]}`}
                />
                <ReviewRow label="موقعیت" value={locationLabel ?? "—"} />
                <ReviewRow label="تصاویر" value={`${images.length} تصویر`} />
              </div>
            ) : null}
          </div>

          <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
            <div className="mx-auto flex max-w-md gap-2">
              {stepIndex < STEPS.length - 1 ? (
                <Button type="button" className="flex-1" onClick={goNext}>
                  مرحله بعد
                  <ArrowLeft className="size-4" />
                </Button>
              ) : (
                <Button type="submit" className="flex-1" disabled={createMutation.isPending}>
                  {createMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                  ثبت ماشین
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
        open={locationOpen}
        onOpenChange={setLocationOpen}
        provinces={provinces}
        cities={cities}
        provinceId={provinceId || null}
        cityId={cityId || null}
        provincesLoading={provincesLoading}
        citiesLoading={citiesLoading}
        entityLabel="ماشین"
        onProvinceChange={(id) => {
          form.setValue("provinceId", id ?? 0);
          form.setValue("cityId", 0);
        }}
        onCityChange={(id) => {
          form.setValue("cityId", id ?? 0);
          if (id) form.clearErrors("cityId");
        }}
      />
    </div>
  );
};

const LabeledInput = ({
  label,
  ...props
}: { label: string } & React.ComponentProps<typeof Input>) => (
  <div>
    <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>
    <Input {...props} />
  </div>
);

const ReviewRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-start justify-between gap-3">
    <span className="text-muted-foreground">{label}</span>
    <span className="text-left font-medium">{value}</span>
  </div>
);
