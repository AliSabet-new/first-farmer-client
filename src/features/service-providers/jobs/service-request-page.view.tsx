"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  parseAsFloat,
  parseAsInteger,
  parseAsString,
  useQueryState,
} from "nuqs";
import {
  CalendarRange,
  Check,
  FileText,
  Loader2,
  MapPin,
  Ruler,
  Wallet,
} from "lucide-react";
import { useForm } from "react-hook-form";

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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { SupplyDeliveryLocationField } from "@/features/marketplace/components/supply-delivery-location-field.view";
import {
  useCreateServiceJob,
  useServiceJobDetail,
} from "@/features/service-providers/api/use-service-jobs.api";
import { useServiceProviderById } from "@/features/service-providers/api/use-service-providers.api";
import {
  greenhouseSpecialtySentence,
  readGreenhouseCrops,
} from "@/features/service-providers/browse/service-specialty-display";
import { ServiceAvailabilityCalendar } from "@/features/service-providers/components/service-availability-calendar.view";
import { ServiceRequestTargetProfile } from "@/features/service-providers/components/service-request-target-profile.view";
import { GreenhouseRequestTypeSheet } from "@/features/service-providers/greenhouse/greenhouse-request-type-sheet.view";
import {
  applyGreenhouseFormNeed,
  GreenhouseRequestFormView,
} from "@/features/service-providers/jobs/greenhouse-request-form.view";
import {
  compareYmd,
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
  SERVICE_PRICING_BASIS_LABELS,
  type ServiceJobRequest,
  type ServicePricingBasis,
} from "@/features/service-providers/types";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { getJalaliToday } from "@/lib/persian-date.utils";
import { cn } from "@/lib/utils";

const ProductMapPicker = dynamic(
  () =>
    import("@/features/products/create/components/product-map-picker.view").then(
      (mod) => mod.ProductMapPicker,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[220px] w-full rounded-xl" />,
  },
);

const RequiredMark = () => (
  <span className="text-destructive" aria-hidden>
    *
  </span>
);

type FormValues = {
  description: string;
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
  const [hasMounted, setHasMounted] = useState(false);
  const [submitted, setSubmitted] = useState<ServiceJobRequest | null>(null);
  const [rangeFrom, setRangeFrom] = useState<JalaliYmd | null>(null);
  const [rangeTo, setRangeTo] = useState<JalaliYmd | null>(null);
  const [windowError, setWindowError] = useState<string | null>(null);
  const greenhouseCalendarRef = useRef<HTMLDivElement | null>(null);
  const [showLabDeadline, setShowLabDeadline] = useState(false);
  const [labProvinceId, setLabProvinceId] = useState<number | undefined>();
  const [labCityId, setLabCityId] = useState<number | undefined>();
  const [labCityError, setLabCityError] = useState<string | null>(null);
  const [intentParam, setIntentParam] = useQueryState("intent", parseAsString);
  const [cropParam] = useQueryState("crop", parseAsString);
  const [varietyParam] = useQueryState("variety", parseAsString);
  const [qtyParam] = useQueryState("qty", parseAsString);
  const [unitParam] = useQueryState("unit", parseAsString);
  const [inventoryIdParam] = useQueryState("inventoryId", parseAsInteger);
  const [capacityIdParam] = useQueryState("capacityId", parseAsInteger);
  const [supplyParam, setSupplyParam] = useQueryState("supply", parseAsString);
  const [stockParam] = useQueryState("stock", parseAsString);
  const [ghNeedSheetOpen, setGhNeedSheetOpen] = useState(false);
  const [ghIntent, setGhIntent] = useState<
    "" | "BUY_INVENTORY" | "RESERVE_CAPACITY" | "RENT_SPACE" | "CUSTOM"
  >("");
  const [ghCrop, setGhCrop] = useState("");
  const [ghVariety, setGhVariety] = useState("");
  const [ghQty, setGhQty] = useState("");
  const [ghUnit, setGhUnit] = useState("PLANT");
  const [requestKind, setRequestKind] = useState<"SEEDLING" | "SEED">(
    "SEEDLING",
  );
  const stockOrder = stockParam === "1";
  const seedDelivery =
    !stockOrder && requestKind === "SEED" && ghIntent === "BUY_INVENTORY";
  const productionOrder = !stockOrder && ghIntent === "BUY_INVENTORY";
  const [ghFulfillment, setGhFulfillment] = useState<"PICKUP" | "DELIVERY">(
    "PICKUP",
  );
  const [ghPreferred, setGhPreferred] = useState({
    formalContract: false,
    invoice: false,
    healthCert: false,
    seedAuthenticity: false,
    writtenGuarantee: false,
  });
  const [ghError, setGhError] = useState<string | null>(null);

  const [serviceProfileIdParam] = useQueryState(
    "serviceProfileId",
    parseAsInteger,
  );
  const [businessIdParam] = useQueryState("businessId", parseAsInteger);
  const [offeringId] = useQueryState("offeringId", parseAsInteger);
  const [fromParam] = useQueryState("from", parseAsString);
  const [toParam] = useQueryState("to", parseAsString);
  const [latParam] = useQueryState("lat", parseAsFloat);
  const [lngParam] = useQueryState("lng", parseAsFloat);
  const [providerNameParam] = useQueryState("providerName", parseAsString);
  const [againId] = useQueryState("again", parseAsInteger);
  const priorJobQuery = useServiceJobDetail(
    againId ?? 0,
    againId != null && againId > 0,
  );
  const prefilledAgainRef = useRef(false);
  const isPrefillingAgain =
    againId != null &&
    againId > 0 &&
    priorJobQuery.isLoading &&
    !prefilledAgainRef.current;

  const serviceProfileId =
    (serviceProfileIdParam != null && serviceProfileIdParam > 0
      ? serviceProfileIdParam
      : null) ??
    (businessIdParam != null && businessIdParam > 0 ? businessIdParam : null);

  const hasTarget = serviceProfileId != null;
  const targetProvider = useServiceProviderById(
    category === "GREENHOUSE" ? serviceProfileId : null,
  );
  const specialtyCrops = readGreenhouseCrops(
    targetProvider.data?.specialtyPayload,
  );
  const specialtySentence = greenhouseSpecialtySentence(specialtyCrops);
  const ghSpecialtyRoot = targetProvider.data?.specialtyPayload ?? null;
  const ghSpecialtyNested =
    ghSpecialtyRoot &&
    typeof ghSpecialtyRoot.GREENHOUSE === "object" &&
    ghSpecialtyRoot.GREENHOUSE != null
      ? (ghSpecialtyRoot.GREENHOUSE as Record<string, unknown>)
      : ghSpecialtyRoot;
  const pickupAvailable =
    ghSpecialtyNested?.pickupAvailable == null
      ? true
      : Boolean(ghSpecialtyNested.pickupAvailable);
  const deliveryAvailable = Boolean(ghSpecialtyNested?.deliveryAvailable);
  const lockedProviderName = providerNameParam?.trim() || null;
  const greenhouseDisplayName =
    targetProvider.data?.displayName?.trim() ||
    targetProvider.data?.name?.trim() ||
    lockedProviderName ||
    null;
  const mapRequired = config.locationPolicy === "LIVE";
  const isLabOpen = config.locationPolicy === "NONE" && !hasTarget;
  const needsOpenCity = (isLabOpen || category === "GREENHOUSE") && !hasTarget;
  useEffect(() => {
    if (!intentParam) return;
    if (
      intentParam === "BUY_INVENTORY" ||
      intentParam === "RESERVE_CAPACITY" ||
      intentParam === "RENT_SPACE" ||
      intentParam === "CUSTOM"
    ) {
      setGhIntent(intentParam);
      if (intentParam === "RENT_SPACE") setGhUnit("M2");
    }
  }, [intentParam]);
  useEffect(() => {
    if (category !== "GREENHOUSE") return;
    if (ghIntent) {
      setGhNeedSheetOpen(false);
      return;
    }
    // No need in URL yet — force pick before an empty form.
    setGhNeedSheetOpen(true);
  }, [category, ghIntent]);
  useEffect(() => {
    if (stockParam !== "1") return;
    setGhIntent("BUY_INVENTORY");
    setRequestKind("SEEDLING");
  }, [stockParam]);
  useEffect(() => {
    if (inventoryIdParam == null || inventoryIdParam <= 0) return;
    if (intentParam) return;
    setGhIntent((prev) => prev || "BUY_INVENTORY");
  }, [inventoryIdParam, intentParam]);
  useEffect(() => {
    if (capacityIdParam == null || capacityIdParam <= 0) return;
    if (intentParam) return;
    setGhIntent((prev) => prev || "RESERVE_CAPACITY");
  }, [capacityIdParam, intentParam]);
  useEffect(() => {
    if (cropParam?.trim()) setGhCrop(cropParam.trim());
  }, [cropParam]);
  useEffect(() => {
    if (varietyParam?.trim()) setGhVariety(varietyParam.trim());
  }, [varietyParam]);
  useEffect(() => {
    if (qtyParam?.trim()) setGhQty(qtyParam.trim());
  }, [qtyParam]);
  useEffect(() => {
    if (!unitParam?.trim()) return;
    setGhUnit(unitParam.trim());
  }, [unitParam]);
  useEffect(() => {
    if (stockParam === "1") return;
    if (supplyParam !== "SEED_TO_SEEDLING") return;
    setGhIntent((prev) => prev || "BUY_INVENTORY");
    setRequestKind("SEED");
    setGhUnit("BAG");
  }, [stockParam, supplyParam]);
  useEffect(() => {
    if (!hasTarget) return;
    if (deliveryAvailable && !pickupAvailable) {
      setGhFulfillment("DELIVERY");
      return;
    }
    if (!deliveryAvailable && pickupAvailable) {
      setGhFulfillment("PICKUP");
    }
  }, [hasTarget, deliveryAvailable, pickupAvailable]);
  const needsScheduling = config.needsScheduling;
  const prefilledFromMap =
    latParam != null &&
    lngParam != null &&
    Number.isFinite(latParam) &&
    Number.isFinite(lngParam);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (!fromParam) return;
    const from = isoToJalaliYmd(fromParam);
    if (!from) return;
    const today = getJalaliToday();
    if (compareYmd(from, today) < 0) return;
    setRangeFrom(from);
    const to = toParam ? isoToJalaliYmd(toParam) : from;
    if (to && compareYmd(to, today) < 0) {
      setRangeTo(from);
      return;
    }
    setRangeTo(to);
  }, [fromParam, toParam]);

  const form = useForm<FormValues>({
    defaultValues: {
      description: "",
      jobAddress: "",
      areaHectare: "",
      budgetAmount: "",
      preferredPricingBasis: "",
      ...(prefilledFromMap ? { latitude: latParam, longitude: lngParam } : {}),
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (!prefilledFromMap) return;
    form.setValue("latitude", latParam, { shouldValidate: true });
    form.setValue("longitude", lngParam, { shouldValidate: true });
    form.clearErrors("latitude");
  }, [form, latParam, lngParam, prefilledFromMap]);

  useEffect(() => {
    if (prefilledAgainRef.current) return;
    if (againId == null || againId <= 0) return;
    const prior = priorJobQuery.data;
    if (!prior) return;
    prefilledAgainRef.current = true;

    form.reset({
      description: prior.description?.trim() || "",
      jobAddress: prior.jobAddress?.trim() || "",
      areaHectare:
        prior.areaHectare != null && Number(prior.areaHectare) > 0
          ? String(prior.areaHectare)
          : "",
      budgetAmount:
        prior.budgetAmount != null && Number(prior.budgetAmount) > 0
          ? String(prior.budgetAmount)
          : "",
      preferredPricingBasis:
        prior.preferredPricingBasis &&
        prior.preferredPricingBasis in SERVICE_PRICING_BASIS_LABELS
          ? (prior.preferredPricingBasis as ServicePricingBasis)
          : "",
      latitude:
        prior.jobLatitude != null && Number.isFinite(Number(prior.jobLatitude))
          ? Number(prior.jobLatitude)
          : undefined,
      longitude:
        prior.jobLongitude != null &&
        Number.isFinite(Number(prior.jobLongitude))
          ? Number(prior.jobLongitude)
          : undefined,
    });

    if (prior.cityId != null && prior.cityId > 0) {
      setLabCityId(prior.cityId);
    }
    if (prior.provinceId != null && prior.provinceId > 0) {
      setLabProvinceId(prior.provinceId);
    }

    const today = getJalaliToday();
    const from = prior.windowFrom ? isoToJalaliYmd(prior.windowFrom) : null;
    const to = prior.windowTo ? isoToJalaliYmd(prior.windowTo) : from;
    if (from && compareYmd(from, today) >= 0) {
      setRangeFrom(from);
      setRangeTo(to && compareYmd(to, today) >= 0 ? to : from);
    }
  }, [againId, form, priorJobQuery.data]);

  useEffect(() => {
    if (!hasMounted || profileLoading) return;
    if (isAuthenticated) return;
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    window.location.replace(
      withReturnQuery(
        "/auth/signin",
        serviceRequestPath(category, {
          targetServiceProfileId: serviceProfileId,
          targetOfferingId: offeringId,
          windowFrom: fromParam,
          windowTo: toParam,
          latitude: latParam,
          longitude: lngParam,
          providerName: lockedProviderName,
          againRequestId: againId,
          intent: intentParam,
          crop: cropParam,
          supply: supplyParam,
        }),
      ),
    );
  }, [
    againId,
    category,
    cropParam,
    fromParam,
    hasMounted,
    intentParam,
    supplyParam,
    isAuthenticated,
    latParam,
    lngParam,
    lockedProviderName,
    offeringId,
    profileLoading,
    serviceProfileId,
    toParam,
  ]);

  const onSubmit = form.handleSubmit((values) => {
    if (values.description.trim().length < 3) {
      form.setError("description", {
        message: "شرح کار را بنویسید (حداقل ۳ کاراکتر)",
      });
      return;
    }
    const preferredFrom = rangeFrom ?? rangeTo ?? null;
    const preferredTo = rangeTo ?? rangeFrom ?? null;

    if (preferredFrom || preferredTo) {
      if (!preferredFrom || !preferredTo) {
        setWindowError("زمان ترجیحی را انتخاب کنید");
        return;
      }
      const today = getJalaliToday();
      if (
        compareYmd(preferredFrom, today) < 0 ||
        compareYmd(preferredTo, today) < 0
      ) {
        setWindowError(
          "نمی‌توانید روز گذشته را انتخاب کنید — از امروز به بعد انتخاب کنید",
        );
        return;
      }
    }
    setWindowError(null);

    if (needsOpenCity && !labCityId) {
      setLabCityError(
        category === "GREENHOUSE"
          ? "شهر را انتخاب کنید"
          : "شهر محل نمونه‌گیری را انتخاب کنید",
      );
      return;
    }
    setLabCityError(null);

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

    const budgetRaw = values.budgetAmount?.trim() ?? "";
    const budgetAmount = budgetRaw ? Number(budgetRaw) : undefined;
    if (
      category === "COMBINE" &&
      budgetRaw &&
      !(budgetAmount != null && budgetAmount > 0)
    ) {
      form.setError("budgetAmount", {
        message: "بودجه باید بیشتر از صفر باشد",
      });
      return;
    }
    form.clearErrors("budgetAmount");
    if (category === "GREENHOUSE") {
      if (!ghIntent) {
        setGhError("ابتدا مشخص کنید چه چیزی نیاز دارید");
        return;
      }
      const quantity = Number(ghQty);
      if (
        ghIntent !== "CUSTOM" &&
        ghIntent !== "RENT_SPACE" &&
        !ghCrop.trim()
      ) {
        setGhError("گونه گیاه را وارد کنید");
        return;
      }
      if (ghIntent !== "CUSTOM" && !(quantity > 0)) {
        setGhError(
          ghIntent === "RENT_SPACE"
            ? "مساحت موردنیاز را وارد کنید"
            : seedDelivery
              ? "مقدار بذر را وارد کنید"
              : "تعداد را وارد کنید",
        );
        return;
      }
      if (productionOrder && (!preferredFrom || !preferredTo)) {
        setWindowError("تاریخ تحویل را انتخاب کنید");
        setGhError("تاریخ تحویل را انتخاب کنید");
        greenhouseCalendarRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return;
      }
      if (
        (ghIntent === "RESERVE_CAPACITY" || ghIntent === "RENT_SPACE") &&
        (!preferredFrom || !preferredTo)
      ) {
        setWindowError("بازه زمانی را انتخاب کنید");
        setGhError("بازه زمانی را انتخاب کنید");
        greenhouseCalendarRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return;
      }
      const description = values.description?.trim() ?? "";
      if (description.length < 3) {
        form.setError("description", {
          message: "توضیح کوتاهی بنویسید (حداقل ۳ کاراکتر)",
        });
        setGhError("توضیح کوتاهی بنویسید");
        return;
      }
      form.clearErrors("description");
      setGhError(null);
    }
    const preferredPricingBasis =
      category === "COMBINE" &&
      values.preferredPricingBasis &&
      values.preferredPricingBasis in SERVICE_PRICING_BASIS_LABELS
        ? values.preferredPricingBasis
        : undefined;

    createJob.mutate(
      {
        category,
        targetServiceProfileId: serviceProfileId ?? undefined,
        targetOfferingId: offeringId ?? undefined,
        description: values.description.trim(),
        jobLatitude: values.latitude,
        jobLongitude: values.longitude,
        jobAddress: values.jobAddress?.trim() || undefined,
        windowFrom:
          preferredFrom && preferredTo
            ? jalaliDayStartIso(preferredFrom)
            : undefined,
        windowTo:
          preferredFrom && preferredTo
            ? jalaliDayEndExclusiveIso(preferredTo)
            : undefined,
        windowFlexible: true,
        areaHectare: values.areaHectare
          ? Number(values.areaHectare)
          : undefined,
        budgetAmount,
        preferredPricingBasis,
        cityId: needsOpenCity ? labCityId : undefined,
        specialtyJson:
          category === "GREENHOUSE"
            ? {
                intent: ghIntent || "CUSTOM",
                crop:
                  ghIntent === "RENT_SPACE"
                    ? undefined
                    : ghCrop.trim() || undefined,
                variety:
                  ghIntent === "RENT_SPACE"
                    ? undefined
                    : ghVariety.trim() || undefined,
                quantity: ghQty ? Number(ghQty) : undefined,
                unit: ghIntent === "RENT_SPACE" ? "M2" : ghUnit,
                fulfillment:
                  ghIntent === "RENT_SPACE" ? undefined : ghFulfillment,
                supplyMode: seedDelivery ? "SEED_TO_SEEDLING" : undefined,
                orderMode: stockOrder
                  ? "STOCK"
                  : ghIntent === "BUY_INVENTORY"
                    ? "PRODUCTION"
                    : undefined,
                targetInventoryId:
                  inventoryIdParam != null && inventoryIdParam > 0
                    ? inventoryIdParam
                    : undefined,
                targetCapacityId:
                  capacityIdParam != null && capacityIdParam > 0
                    ? capacityIdParam
                    : undefined,
                preferredConditions: Object.entries(ghPreferred)
                  .filter(([key, on]) => {
                    if (!on) return false;
                    if (ghIntent !== "RENT_SPACE") return true;
                    return key === "formalContract" || key === "invoice";
                  })
                  .map(([key]) => key),
              }
            : undefined,
      },
      {
        onSuccess: (data) => {
          if (!data) return;
          setSubmitted(data);
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
        onError: (error: Error) => {
          const message = error.message || "";
          if (message.includes("تاریخ تحویل")) {
            setWindowError("تاریخ تحویل را انتخاب کنید");
            setGhError("تاریخ تحویل را انتخاب کنید");
            greenhouseCalendarRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          }
        },
      },
    );
  });

  if (!hasMounted || profileLoading || !isAuthenticated || isPrefillingAgain) {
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
            {submitted.status === "PENDING_ADMIN" ||
            submitted.approvalStatus === "PENDING"
              ? "درخواست برای بررسی ارسال شد"
              : "درخواست خدمت ثبت شد"}
          </h1>
          <p className="mt-2 text-[13px] leading-7 text-muted-foreground">
            {hasTarget
              ? lockedProviderName
                ? `فقط «${lockedProviderName}» این درخواست را می‌بیند و پیشنهاد قیمت می‌فرستد.`
                : category === "GREENHOUSE"
                  ? "گلخانه انتخاب‌شده به‌زودی پیشنهاد قیمت ارسال می‌کند."
                  : "خدمات‌دهنده انتخاب‌شده به‌زودی پیشنهاد قیمت ارسال می‌کند."
              : submitted.status === "PENDING_ADMIN" ||
                  submitted.approvalStatus === "PENDING"
                ? category === "GREENHOUSE"
                  ? "پس از تأیید تیم اول کشاورز، درخواست شما برای گلخانه‌ها نمایش داده می‌شود."
                  : "پس از تأیید تیم اول کشاورز، درخواست شما برای خدمات‌دهندگان این دسته نمایش داده می‌شود."
                : category === "GREENHOUSE"
                  ? "گلخانه‌ها درخواست شما را می‌بینند و پیشنهاد قیمت می‌فرستند."
                  : "ارائه‌دهندگان این دسته درخواست شما را می‌بینند و پیشنهاد می‌فرستند."}
          </p>

          <div className="mt-8 rounded-2xl border border-border/70 bg-card p-4 text-right text-[13px] shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">دسته</span>
              <span className="font-semibold">{config.shortLabelFa}</span>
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

  const greenhouseCalendar =
    category === "GREENHOUSE" &&
    Boolean(ghIntent) &&
    !stockOrder &&
    needsScheduling ? (
      <div ref={greenhouseCalendarRef} className="space-y-2">
        <ServiceAvailabilityCalendar
          mode="range-pick"
          slots={[]}
          outages={[]}
          hideLegend
          selectedFrom={rangeFrom}
          selectedTo={rangeTo}
          onRangeChange={(from, to) => {
            setRangeFrom(from);
            setRangeTo(to);
            setWindowError(null);
            if (ghError?.includes("تاریخ تحویل") || ghError?.includes("بازه زمانی")) {
              setGhError(null);
            }
          }}
        />
        {rangeFrom || rangeTo ? (
          <button
            type="button"
            className="text-[12px] font-semibold text-muted-foreground underline-offset-2 hover:underline"
            onClick={() => {
              setRangeFrom(null);
              setRangeTo(null);
              setWindowError(null);
            }}
          >
            حذف زمان ترجیحی
          </button>
        ) : null}
        {windowError ? (
          <p className="text-[12px] font-medium text-destructive">{windowError}</p>
        ) : null}
      </div>
    ) : null;

  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background pb-28"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={
          category === "GREENHOUSE"
            ? hasTarget
              ? greenhouseDisplayName
                ? `درخواست به ${greenhouseDisplayName}`
                : "درخواست به گلخانه"
              : `درخواست ${config.shortLabelFa}`
            : `درخواست ${config.shortLabelFa}`
        }
        subtitle={
          againId
            ? "جزئیات از درخواست قبلی پر شده — در صورت نیاز ویرایش کنید"
            : hasTarget
              ? "ارسال مستقیم به خدمات‌دهنده"
              : "پس از تأیید ادمین برای ارائه‌دهندگان منتشر می‌شود"
        }
        onBack={goBack}
      />

      <main className={cn("flex-1 px-4 py-4", MOBILE_FIXED_HEADER_PT)}>
        <Form {...form}>
          <form
            id="service-request-form"
            onSubmit={onSubmit}
            className="space-y-8"
          >
            {hasTarget &&
            serviceProfileId != null &&
            category !== "GREENHOUSE" ? (
              <ServiceRequestTargetProfile
                serviceProfileId={serviceProfileId}
                fallbackName={lockedProviderName}
              />
            ) : null}

            {category === "GREENHOUSE" ? (
              <GreenhouseRequestFormView
                hasTarget={hasTarget}
                specialtySentence={specialtySentence}
                stockOrder={stockOrder}
                intent={ghIntent}
                requestKind={requestKind}
                crop={ghCrop}
                onCropChange={setGhCrop}
                variety={ghVariety}
                onVarietyChange={setGhVariety}
                qty={ghQty}
                onQtyChange={setGhQty}
                unit={ghUnit}
                onUnitChange={setGhUnit}
                fulfillment={ghFulfillment}
                onFulfillmentChange={setGhFulfillment}
                pickupAvailable={pickupAvailable}
                deliveryAvailable={deliveryAvailable}
                cityId={labCityId}
                provinceId={labProvinceId}
                cityError={labCityError}
                onProvinceChange={setLabProvinceId}
                onCityChange={(nextCityId) => {
                  setLabCityId(nextCityId);
                  if (nextCityId) setLabCityError(null);
                }}
                preferred={ghPreferred}
                onPreferredChange={setGhPreferred}
                description={form.watch("description")}
                onDescriptionChange={(value) => {
                  form.setValue("description", value, { shouldDirty: true });
                  if (form.formState.errors.description) {
                    form.clearErrors("description");
                  }
                  if (ghError) setGhError(null);
                }}
                descriptionError={form.formState.errors.description?.message}
                error={ghError}
                showCalendar={Boolean(greenhouseCalendar)}
                calendar={greenhouseCalendar}
              />
            ) : (
              <section className="space-y-4">
                <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-foreground">
                  <FileText className="size-4 text-emerald-600" aria-hidden />
                  مشخصات درخواست
                </h3>

                <FormField
                  control={form.control}
                  name="description"
                  rules={{
                    required: "شرح کار الزامی است",
                    minLength: { value: 3, message: "حداقل ۳ کاراکتر" },
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[13px]">
                        {needsScheduling ? "شرح کار" : "چه آزمایشی نیاز دارید؟"}{" "}
                        <RequiredMark />
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          rows={4}
                          className="min-h-[6.5rem] resize-none rounded-xl text-[14px] leading-7"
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
                      <FormLabel className="flex items-center gap-1.5 text-[13px]">
                        <Ruler
                          className="size-3.5 text-slate-400"
                          aria-hidden
                        />
                        {needsScheduling ? "مساحت (هکتار)" : "تعداد نمونه"}
                        <span className="font-normal text-muted-foreground">
                          — اختیاری
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          inputMode="decimal"
                          className="h-11 rounded-xl"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {category === "COMBINE" ? (
                  <div className="space-y-2">
                    <FormLabel className="flex items-center gap-1.5 text-[13px]">
                      <Wallet className="size-3.5 text-slate-400" aria-hidden />
                      بودجه
                      <span className="font-normal text-muted-foreground">
                        — اختیاری
                      </span>
                    </FormLabel>
                    <div className="grid grid-cols-[1fr_auto] gap-2">
                      <FormField
                        control={form.control}
                        name="budgetAmount"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input
                                {...field}
                                type="number"
                                inputMode="decimal"
                                min={1}
                                placeholder="مبلغ (تومان)"
                                className="h-11 rounded-xl"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="preferredPricingBasis"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <select
                                value={field.value ?? ""}
                                onChange={(event) =>
                                  field.onChange(event.target.value)
                                }
                                className="h-11 min-w-[7.5rem] rounded-xl border border-input bg-background px-2.5 text-[12px] font-semibold"
                                aria-label="واحد بودجه"
                              >
                                <option value="">واحد</option>
                                {PRICING_OPTIONS.map((basis) => (
                                  <option key={basis} value={basis}>
                                    {SERVICE_PRICING_BASIS_LABELS[basis]}
                                  </option>
                                ))}
                              </select>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <p className="text-[12px] leading-6 text-muted-foreground">
                      اگر سقف قیمت دارید بنویسید تا پیشنهاد خدمات‌دهنده نزدیک آن
                      باشد.
                    </p>
                  </div>
                ) : null}
              </section>
            )}

            {category === "GREENHOUSE" ? null : needsScheduling ? (
              <section className="space-y-3">
                <div>
                  <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-foreground">
                    <CalendarRange
                      className="size-4 text-emerald-600"
                      aria-hidden
                    />
                    زمان ترجیحی
                    <span className="font-normal text-muted-foreground">
                      — اختیاری
                    </span>
                  </h3>
                  <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
                    اگر بازهٔ خاصی مدنظرتان است انتخاب کنید؛ خدمات‌دهنده زمان
                    قطعی را در پیشنهاد قیمت اعلام می‌کند.
                  </p>
                </div>
                <ServiceAvailabilityCalendar
                  mode="range-pick"
                  slots={[]}
                  outages={[]}
                  hideLegend
                  selectedFrom={rangeFrom}
                  selectedTo={rangeTo}
                  onRangeChange={(from, to) => {
                    setRangeFrom(from);
                    setRangeTo(to);
                    setWindowError(null);
                  }}
                />
                {rangeFrom || rangeTo ? (
                  <button
                    type="button"
                    className="text-[12px] font-semibold text-muted-foreground underline-offset-2 hover:underline"
                    onClick={() => {
                      setRangeFrom(null);
                      setRangeTo(null);
                      setWindowError(null);
                    }}
                  >
                    حذف زمان ترجیحی
                  </button>
                ) : null}
                {windowError ? (
                  <p className="text-[12px] text-destructive">{windowError}</p>
                ) : null}
              </section>
            ) : (
              <section className="space-y-3">
                {needsOpenCity ? (
                  <div className="space-y-2">
                    <SupplyDeliveryLocationField
                      label="شهر محل نمونه‌گیری"
                      placeholder="استان و شهر محل نمونه‌گیری را انتخاب کنید"
                      cityId={labCityId}
                      provinceId={labProvinceId}
                      invalid={Boolean(labCityError)}
                      onProvinceChange={setLabProvinceId}
                      onCityChange={(nextCityId) => {
                        setLabCityId(nextCityId);
                        if (nextCityId) setLabCityError(null);
                      }}
                    />
                    {labCityError ? (
                      <p className="text-[12px] text-destructive">
                        {labCityError}
                      </p>
                    ) : (
                      <p className="text-[12px] leading-6 text-muted-foreground">
                        آزمایشگاه‌های همان شهر یا استان این درخواست را می‌بینند.
                      </p>
                    )}
                  </div>
                ) : null}
                {!showLabDeadline ? (
                  <button
                    type="button"
                    onClick={() => setShowLabDeadline(true)}
                    className="text-[13px] font-semibold text-emerald-800 underline-offset-4 hover:underline"
                  >
                    + مهلت تقریبی (اختیاری)
                  </button>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-foreground">
                        <CalendarRange
                          className="size-4 text-emerald-600"
                          aria-hidden
                        />
                        مهلت تقریبی
                      </h3>
                      <button
                        type="button"
                        className="text-[12px] font-semibold text-muted-foreground"
                        onClick={() => {
                          setShowLabDeadline(false);
                          setRangeFrom(null);
                          setRangeTo(null);
                        }}
                      >
                        حذف
                      </button>
                    </div>
                    <ServiceAvailabilityCalendar
                      mode="range-pick"
                      slots={[]}
                      outages={[]}
                      hideLegend
                      selectedFrom={rangeFrom}
                      selectedTo={rangeTo}
                      onRangeChange={(from, to) => {
                        setRangeFrom(from);
                        setRangeTo(to);
                        setWindowError(null);
                      }}
                    />
                  </>
                )}
              </section>
            )}

            {mapRequired ? (
              <section className="space-y-3">
                <div>
                  <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-foreground">
                    <MapPin className="size-4 text-emerald-600" aria-hidden />
                    محل انجام کار <RequiredMark />
                  </h3>
                  <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
                    {prefilledFromMap
                      ? "موقعیت مزرعه از نقشه پر شده است — در صورت نیاز می‌توانید تغییر دهید."
                      : "محل کار / مزرعه را روی نقشه مشخص کنید."}
                  </p>
                </div>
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
                  hideHeader
                  error={form.formState.errors.latitude?.message}
                />
                <FormField
                  control={form.control}
                  name="jobAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[13px]">
                        آدرس دقیق
                        <span className="mr-1 font-normal text-muted-foreground">
                          — اختیاری
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input {...field} className="h-11 rounded-xl" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </section>
            ) : null}
          </form>
        </Form>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md border-t border-border bg-background/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
        <Button
          type="submit"
          form="service-request-form"
          className="h-auto w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          disabled={
            createJob.isPending || (category === "GREENHOUSE" && !ghIntent)
          }
        >
          {createJob.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            "ثبت درخواست"
          )}
        </Button>
      </div>

      {category === "GREENHOUSE" ? (
        <GreenhouseRequestTypeSheet
          open={ghNeedSheetOpen}
          onOpenChange={(open) => {
            if (!open && !ghIntent) return;
            setGhNeedSheetOpen(open);
          }}
          onPick={({ intent, supplyMode }) => {
            const need =
              intent === "RENT_SPACE"
                ? "rent_space"
                : intent === "RESERVE_CAPACITY"
                  ? "custom_production"
                  : "nursery";
            const applied = applyGreenhouseFormNeed(need);
            setGhIntent(applied.intent);
            setRequestKind(
              supplyMode === "SEED_TO_SEEDLING" ? "SEED" : applied.requestKind,
            );
            setGhUnit(supplyMode === "SEED_TO_SEEDLING" ? "BAG" : applied.unit);
            setGhError(null);
            void setIntentParam(applied.intent || null);
            void setSupplyParam(supplyMode || null);
            setGhNeedSheetOpen(false);
          }}
        />
      ) : null}
    </div>
  );
};
