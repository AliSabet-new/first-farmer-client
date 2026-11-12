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
import { parseAsInteger, parseAsStringEnum, useQueryState } from "nuqs";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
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
import {
  pairedGeoFields,
  useCreateSupplierApplication,
} from "@/features/businesses/api/use-create-supplier-application.api";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import { useMySupplierApplication } from "@/features/businesses/api/use-my-supplier-application.api";
import { useUpdateSupplierApplication } from "@/features/businesses/api/use-update-supplier-application.api";
import {
  asNumberList,
  asPositiveInt,
  asStringList,
} from "@/lib/as-string-list";
import {
  galleryKeptPaths,
  galleryNewFiles,
  ImageGalleryPicker,
  type GalleryItem,
} from "@/features/businesses/components/image-gallery-picker.view";
import type { ListingVideo } from "@/features/video/api/video.types";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import {
  BUSINESS_KIND_LABELS,
  isBusinessKind,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import { useProfile } from "@/features/profile/api/use-profile.api";
import {
  useProductCategories,
  type ProductCategoryNode,
} from "@/features/products/create/api/use-product-categories.api";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import { LogoImagePicker } from "@/features/businesses/components/logo-image-picker.view";
import { useShahkarCheck } from "@/features/identity/api/use-shahkar-check.api";
import { ShahkarCheckingOverlay } from "@/features/identity/components/shahkar-checking-overlay.view";
import { nationalIdLiveMessage } from "@/lib/iran-national-id";
import { navigateReplaceTo } from "@/lib/navigation-history";
import { useListingFormWizardStep } from "@/features/listings/create/use-listing-form-wizard";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import {
  createSupplierApplySchema,
  SUPPLIER_APPLY_STEP_FIELDS,
  SUPPLIER_APPLY_STEPS,
  isSupplierApplyStepReady,
  type SupplierApplyFormValues,
} from "@/features/suppliers/apply/api/create-supplier-application.schema";
import {
  EQUIPMENT_ACTIVITY_CATEGORIES,
  EQUIPMENT_ACTIVITY_CATEGORY_GROUPS,
  EQUIPMENT_ACTIVITY_CATEGORY_LABELS,
  EQUIPMENT_SUPPLIER_ROLE_GROUPS,
  EQUIPMENT_SUPPLIER_ROLE_LABELS,
  INPUTS_ACTIVITY_CATEGORIES,
  INPUTS_ACTIVITY_CATEGORY_LABELS,
  INPUTS_SUPPLIER_ROLE_GROUPS,
  INPUTS_SUPPLIER_ROLE_LABELS,
  PRODUCT_ACTIVITY_CATEGORIES,
  PRODUCT_ACTIVITY_CATEGORY_LABELS,
  PRODUCT_SUPPLIER_ROLE_GROUPS,
  PRODUCT_SUPPLIER_ROLE_LABELS,
  SUPPLIER_APPLY_SPECIALTY_BRAND_COPY,
  SUPPLIER_COOPERATION_TYPE_LABELS,
  SUPPLIER_COOPERATION_TYPES,
  SUPPLIER_PAYMENT_TERM_LABELS,
  SUPPLIER_PAYMENT_TERMS,
  labelSupplierRole,
  normalizeSupplierRole,
} from "@/features/suppliers/apply/supplier-apply.constants";
import { parseSupplierCorrectionReason } from "@/features/suppliers/apply/supplier-correction.utils";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { cn } from "@/lib/utils";

const collectLeafCategories = (
  nodes: ProductCategoryNode[],
): ProductCategoryNode[] => {
  const leaves: ProductCategoryNode[] = [];
  const walk = (list: ProductCategoryNode[]) => {
    for (const node of list) {
      if (!node.children?.length) {
        leaves.push(node);
        continue;
      }
      walk(node.children);
    }
  };
  walk(nodes);
  return leaves;
};

const normalizeCategorySelections = (
  values: string[],
  categories: Array<{ slug: string; name: string }>,
) => {
  if (values.length === 0 || categories.length === 0) return values;
  const slugSet = new Set(categories.map((category) => category.slug));
  const slugByName = new Map(
    categories.map((category) => [category.name, category.slug]),
  );
  return values.map((item) => {
    if (slugSet.has(item)) return item;
    return slugByName.get(item) ?? item;
  });
};

const KIND_VALUES = ["PRODUCT", "INPUTS", "EQUIPMENT"] as const;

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

export const SupplierApplyPageView = ({
  kind: kindProp,
}: {
  kind?: BusinessKind;
} = {}) => {
  const router = useRouter();
  const [kindParam] = useQueryState(
    "kind",
    parseAsStringEnum([...KIND_VALUES]).withDefault("PRODUCT"),
  );
  const [legacyCategory] = useQueryState(
    "category",
    parseAsStringEnum(["SUPPLIER", "DRONE", "COMBINE"]),
  );
  const applicationKind: BusinessKind = kindProp
    ? kindProp
    : isBusinessKind(kindParam)
      ? kindParam
      : legacyCategory === "SUPPLIER"
        ? "PRODUCT"
        : "PRODUCT";
  const [applicationIdParam] = useQueryState("applicationId", parseAsInteger);
  const applicationId =
    applicationIdParam && applicationIdParam > 0 ? applicationIdParam : null;

  const { data: profile } = useProfile();
  const { data: hub } = useMyBusinessHub(true);
  const { data: existing, isLoading: existingLoading } =
    useMySupplierApplication(true, applicationKind, applicationId);
  const { mutate: createApplication, isPending: isCreating } =
    useCreateSupplierApplication();
  const { mutate: updateApplication, isPending: isUpdating } =
    useUpdateSupplierApplication();
  const isPending = isCreating || isUpdating;
  const approvedChild =
    applicationKind === "INPUTS"
      ? hub?.inputs?.status === "ACTIVE"
        ? hub.inputs
        : null
      : applicationKind === "EQUIPMENT"
        ? hub?.equipment?.status === "ACTIVE"
          ? hub.equipment
          : null
        : hub?.product?.status === "ACTIVE"
          ? hub.product
          : null;

  const exitApply = useCallback(() => {
    navigateReplaceTo(router, "/profile");
  }, [router]);

  const { stepIndex, currentStep, goToPreviousStep, goToNextStep } =
    useListingFormWizardStep(SUPPLIER_APPLY_STEPS, {
      onExit: exitApply,
    });

  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [prefilled, setPrefilled] = useState(false);
  const [shellPrefilled, setShellPrefilled] = useState(false);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [videoPublicId, setVideoPublicId] = useState<string | null>(null);
  const [initialVideo, setInitialVideo] = useState<ListingVideo | null>(null);
  const [videoBusy, setVideoBusy] = useState(false);

  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const {
    data: productCategoryTree = [],
    isLoading: productCategoriesLoading,
  } = useProductCategories("OWNER_PRODUCT", {
    enabled: applicationKind === "PRODUCT",
  });

  const productRootCategories = productCategoryTree;
  const productLeafCategories = useMemo(
    () => collectLeafCategories(productCategoryTree),
    [productCategoryTree],
  );

  const productCategorySlugs = useMemo(
    () => new Set(productRootCategories.map((category) => category.slug)),
    [productRootCategories],
  );

  const resolver = useMemo(
    () =>
      zodResolver(
        createSupplierApplySchema(applicationKind, { productCategorySlugs }),
      ) as Resolver<SupplierApplyFormValues>,
    [applicationKind, productCategorySlugs],
  );

  const form = useForm<SupplierApplyFormValues>({
    resolver,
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
      addressLine: "",
      latitude: undefined,
      longitude: undefined,
      supplierRoles: [],
      activityCategories: [],
      transactionTypes: [],
      cooperationTypes: [],
      paymentTerms: [],
      interestTags: [],
      specialtyProduct: "",
      coverageProvinceIds: [],
      coverageNationwide: false,
      coverageExport: false,
      yearsOfExperience: "",
      nationalId: "",
      referralCode: "",
      termsAccepted: true,
    },
    mode: "onChange",
  });

  const shahkarCheck = useShahkarCheck();
  const watchedValues = form.watch();
  const hasLogo = Boolean(logoFile || existingLogoUrl);
  const canProceed =
    isSupplierApplyStepReady(currentStep.id, watchedValues, applicationKind) &&
    !videoBusy &&
    !shahkarCheck.isPending &&
    ((currentStep.id !== "media" && currentStep.id !== "review") || hasLogo);

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const latitude = form.watch("latitude");
  const longitude = form.watch("longitude");
  const { data: cities = [], isLoading: citiesLoading } = useCities(
    provinceId || null,
  );

  const productOptions = useMemo(
    () =>
      productLeafCategories.map((category) => ({
        id: category.slug,
        label: category.name,
      })),
    [productLeafCategories],
  );

  const interestTagLabelById = useMemo(() => {
    const labels = new Map<string, string>();
    for (const option of productOptions) {
      labels.set(option.id, option.label);
    }
    return labels;
  }, [productOptions]);

  const roleGroups = useMemo(() => {
    const groups =
      applicationKind === "INPUTS"
        ? INPUTS_SUPPLIER_ROLE_GROUPS
        : applicationKind === "EQUIPMENT"
          ? EQUIPMENT_SUPPLIER_ROLE_GROUPS
          : PRODUCT_SUPPLIER_ROLE_GROUPS;
    const labels =
      applicationKind === "INPUTS"
        ? INPUTS_SUPPLIER_ROLE_LABELS
        : applicationKind === "EQUIPMENT"
          ? EQUIPMENT_SUPPLIER_ROLE_LABELS
          : PRODUCT_SUPPLIER_ROLE_LABELS;
    return groups.map((group) => ({
      title: group.title,
      options: group.roles.map((role) => ({
        id: role,
        label: labels[role as keyof typeof labels],
      })),
    }));
  }, [applicationKind]);

  const activityCategoryOptions = useMemo(() => {
    if (applicationKind === "INPUTS") {
      return INPUTS_ACTIVITY_CATEGORIES.map((id) => ({
        id,
        label: INPUTS_ACTIVITY_CATEGORY_LABELS[id],
      }));
    }

    if (applicationKind === "EQUIPMENT") {
      return EQUIPMENT_ACTIVITY_CATEGORY_GROUPS.flatMap((group) =>
        group.categories.map((id) => ({
          id,
          label: EQUIPMENT_ACTIVITY_CATEGORY_LABELS[id],
          group: group.title,
        })),
      );
    }

    const fixed = PRODUCT_ACTIVITY_CATEGORIES.map((id) => ({
      id,
      label: PRODUCT_ACTIVITY_CATEGORY_LABELS[id],
    }));
    const fixedIds = new Set<string>(fixed.map((item) => item.id));
    const fixedLabels = new Set(fixed.map((item) => item.label));
    const fromCatalog = productRootCategories
      .filter(
        (category) =>
          !fixedIds.has(category.slug) && !fixedLabels.has(category.name),
      )
      .map((category) => ({
        id: category.slug,
        label: category.name,
      }));

    return [...fixed, ...fromCatalog];
  }, [applicationKind, productRootCategories]);

  const activityCategoryLabelById = useMemo(() => {
    const labels = new Map<string, string>();
    for (const option of activityCategoryOptions) {
      labels.set(option.id, option.label);
    }
    return labels;
  }, [activityCategoryOptions]);

  const cooperationTypeOptions = useMemo(
    () =>
      SUPPLIER_COOPERATION_TYPES.map((id) => ({
        id,
        label: SUPPLIER_COOPERATION_TYPE_LABELS[id],
      })),
    [],
  );

  const paymentTermOptions = useMemo(
    () =>
      SUPPLIER_PAYMENT_TERMS.map((id) => ({
        id,
        label: SUPPLIER_PAYMENT_TERM_LABELS[id],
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
    form.setValue(
      "coverageNationwide",
      selected.includes(COVERAGE_NATIONWIDE),
      {
        shouldValidate: true,
      },
    );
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
    if (parent.websiteUrl) form.setValue("websiteUrl", parent.websiteUrl);
    if (parent.instagramUrl) form.setValue("instagramUrl", parent.instagramUrl);
    if (parent.telegramUrl) form.setValue("telegramUrl", parent.telegramUrl);
    if (parent.whatsappPhone)
      form.setValue("whatsappPhone", parent.whatsappPhone);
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
    if (!existing || prefilled) return;
    if (
      existing.status !== "REJECTED" &&
      existing.status !== "CHANGES_REQUESTED" &&
      existing.status !== "DRAFT"
    )
      return;

    const existingId = asPositiveInt(existing.id);
    if (applicationId && existingId !== applicationId) return;

    const payload = existing.kindPayload;
    const roleLabels =
      applicationKind === "INPUTS"
        ? INPUTS_SUPPLIER_ROLE_LABELS
        : applicationKind === "EQUIPMENT"
          ? EQUIPMENT_SUPPLIER_ROLE_LABELS
          : PRODUCT_SUPPLIER_ROLE_LABELS;
    const roleSet = new Set(Object.keys(roleLabels));
    const supplierRoles = Array.from(
      new Set(
        asStringList(payload?.roles ?? existing.supplierRoles)
          .map(normalizeSupplierRole)
          .filter((role) => roleSet.has(role)),
      ),
    ).slice(0, 2);

    form.reset({
      displayName: existing.displayName ?? "",
      description: existing.description ?? "",
      contactPhone: existing.contactPhone,
      websiteUrl: existing.websiteUrl ?? "",
      instagramUrl: existing.instagramUrl ?? "",
      telegramUrl: existing.telegramUrl ?? "",
      whatsappPhone: existing.whatsappPhone ?? "",
      provinceId: asPositiveInt(existing.provinceId),
      cityId: asPositiveInt(existing.cityId),
      addressLine: existing.address ?? existing.addressLine ?? "",
      latitude:
        existing.latitude != null ? Number(existing.latitude) : undefined,
      longitude:
        existing.longitude != null ? Number(existing.longitude) : undefined,
      supplierRoles,
      activityCategories: asStringList(payload?.activityCategories),
      transactionTypes: [],
      cooperationTypes: asStringList(
        payload?.cooperationTypes ?? existing.cooperationTypes,
      ),
      paymentTerms: asStringList(payload?.paymentTerms),
      interestTags: asStringList(
        payload?.interestTags ?? existing.interestTags,
      ),
      specialtyProduct:
        applicationKind === "INPUTS" || applicationKind === "EQUIPMENT"
          ? (asStringList(payload?.interestTags ?? existing.interestTags)[0] ??
            "")
          : "",
      coverageProvinceIds: asNumberList(
        payload?.coverageProvinceIds ?? existing.coverageProvinceIds,
      ),
      coverageNationwide: Boolean(
        payload?.coverageNationwide ?? existing.coverageNationwide,
      ),
      coverageExport: Boolean(
        payload?.coverageExport ?? existing.coverageExport,
      ),
      yearsOfExperience:
        (payload?.yearsOfExperience ?? existing.yearsOfExperience) != null
          ? String(payload?.yearsOfExperience ?? existing.yearsOfExperience)
          : "",
      nationalId: payload?.identity?.nationalId ?? "",
      referralCode: payload?.identity?.referralCode ?? "",
      termsAccepted: true,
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
    const existingVideo = existing.video?.publicId
      ? ({
          publicId: existing.video.publicId,
          title: existing.video.title ?? null,
          status: existing.video.status ?? "ready",
          playerUrl: existing.video.playerUrl ?? null,
          hlsUrl: existing.video.hlsUrl ?? null,
          mp4Url: existing.video.mp4Url ?? null,
          thumbnailUrl: existing.video.thumbnailUrl ?? null,
          durationSec: existing.video.durationSec ?? null,
        } as ListingVideo)
      : null;
    setInitialVideo(existingVideo);
    setVideoPublicId(existing.videoPublicId ?? existingVideo?.publicId ?? null);
    setExistingLogoUrl(
      resolveStorageUrl(existing.logoPath) ?? existing.logoPath ?? null,
    );

    setEditMode(true);
    setPrefilled(true);
  }, [applicationId, applicationKind, existing, form, prefilled]);

  useEffect(() => {
    if (!prefilled || applicationKind !== "PRODUCT") return;

    if (productLeafCategories.length > 0) {
      const current = form.getValues("interestTags");
      const normalized = normalizeCategorySelections(
        current,
        productLeafCategories,
      );
      if (normalized.join("|") !== current.join("|")) {
        form.setValue("interestTags", normalized, { shouldValidate: true });
      }
    }
  }, [applicationKind, form, prefilled, productLeafCategories]);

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
    const fields = SUPPLIER_APPLY_STEP_FIELDS[currentStep.id];
    return form.trigger(fields);
  };

  const goNext = async () => {
    if (!canProceed) return;
    await goToNextStep(async () => {
      const fieldsOk = await validateCurrentStep();
      if (!fieldsOk) return false;
      if (currentStep.id !== "identity") return true;
      try {
        await shahkarCheck.mutateAsync(form.getValues("nationalId").trim());
        return true;
      } catch {
        return false;
      }
    });
  };

  const goBack = () => {
    goToPreviousStep();
  };

  const buildPayload = (values: SupplierApplyFormValues) => {
    const geo = pairedGeoFields(values.latitude, values.longitude);
    return {
      kind: applicationKind,
      displayName: values.displayName,
      description: values.description || undefined,
      contactPhone: values.contactPhone,
      websiteUrl: values.websiteUrl || undefined,
      instagramUrl: values.instagramUrl || undefined,
      telegramUrl: values.telegramUrl || undefined,
      whatsappPhone: values.whatsappPhone || undefined,
      cityId: values.cityId,
      address: values.addressLine || undefined,
      ...geo,
      kindPayload: {
        schemaVersion: 1 as const,
        roles: values.supplierRoles,
        activityCategories: values.activityCategories,
        transactionTypes: values.transactionTypes ?? [],
        cooperationTypes: values.cooperationTypes,
        paymentTerms: values.paymentTerms,
        coverageProvinceIds: values.coverageProvinceIds,
        coverageNationwide: values.coverageNationwide,
        coverageExport: values.coverageExport,
        yearsOfExperience: values.yearsOfExperience
          ? Number(values.yearsOfExperience)
          : null,
        interestTags:
          applicationKind === "PRODUCT"
            ? values.interestTags
            : values.specialtyProduct?.trim()
              ? [values.specialtyProduct.trim()]
              : [],
        identity: {
          nationalId: values.nationalId.trim(),
          referralCode: values.referralCode?.trim() || null,
        },
      },
      termsAccepted: values.termsAccepted,
      logo: logoFile,
      gallery: galleryNewFiles(galleryItems),
      videoPublicId: videoPublicId || undefined,
      keptGalleryPaths: galleryKeptPaths(galleryItems),
    };
  };

  const submitValues = (values: SupplierApplyFormValues) => {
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

  if (approvedChild) {
    return (
      <StatusScreen
        onBack={exitApply}
        title="تأیید شد"
        subtitle="کسب‌وکار فعال است"
      >
        <div className="mx-4 mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
          <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-emerald-900">
            درخواست تأیید شد
          </h2>
          <p className="mt-2 text-sm text-emerald-800">
            کسب‌وکار شما برای {BUSINESS_KIND_LABELS[applicationKind]} فعال است.
          </p>
          <Button asChild className="mt-4 w-full">
            <Link href="/profile">مشاهده پروفایل کسب‌وکار</Link>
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
        subtitle="کسب‌وکار فعال است"
      >
        <div className="mx-4 mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
          <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-emerald-900">
            درخواست تأیید شد
          </h2>
          <p className="mt-2 text-sm text-emerald-800">
            کسب‌وکار شما فعال است. از داشبورد کسب‌وکار درخواست‌های ورودی را
            ببینید.
          </p>
          <Button asChild className="mt-4 w-full">
            <Link href="/profile">پروفایل کسب‌وکار</Link>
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
        title={`ثبت‌نام ${BUSINESS_KIND_LABELS[applicationKind]}`}
        subtitle={`مرحله ${(stepIndex + 1).toLocaleString("fa-IR")} از ${SUPPLIER_APPLY_STEPS.length.toLocaleString("fa-IR")} · ${currentStep.label}`}
        onBack={goBack}
      />

      <div className={MOBILE_FIXED_HEADER_PT}>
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
                  شما در حال ثبت درخواست فعالیت به‌عنوان{" "}
                  {BUSINESS_KIND_LABELS[applicationKind]} در اول کشاورز هستید.
                  پس از بررسی کارشناسان، درخواست تأیید یا رد می‌شود.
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
                        <Input
                          placeholder={
                            applicationKind === "PRODUCT"
                              ? "نام شخص، شرکت یا مجموعه‌ای که با آن فعالیت می‌کنید"
                              : "نام فروشگاه، شرکت یا نامی که با آن فعالیت می‌کنید"
                          }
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
                          placeholder="معرفی کسب‌و‌کار ( توانمندی‌ها و مزیت‌های رقابتی )"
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
                          markerLabel="کسب‌وکار"
                          hideHeader
                          onChange={(coords) => {
                            if (!coords) return;
                            form.setValue("latitude", coords.latitude, {
                              shouldDirty: true,
                            });
                            form.setValue("longitude", coords.longitude, {
                              shouldDirty: true,
                            });
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {form.formState.errors.provinceId ||
                form.formState.errors.cityId ? (
                  <p className="text-[12px] text-destructive">
                    {form.formState.errors.cityId?.message ||
                      form.formState.errors.provinceId?.message}
                  </p>
                ) : null}
                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        <RequiredFieldLabel>
                          شماره تماس متقاضی
                        </RequiredFieldLabel>
                      </FormLabel>
                      <FormControl>
                        <Input dir="ltr" {...field} />
                      </FormControl>
                      <p className="text-[11px] text-muted-foreground">
                        از اطلاعات حساب کاربری قابل ویرایش است
                      </p>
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
                          label="نوع فعالیت"
                          required
                          placeholder="انتخاب نوع فعالیت"
                          hint="حداکثر ۲ مورد"
                          groups={roleGroups}
                          value={field.value}
                          onChange={field.onChange}
                          disabled={isPending}
                          maxItems={2}
                          resolveLabel={labelSupplierRole}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="activityCategories"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <ChipSearchMultiSelect
                          label="حوزه فعالیت"
                          required
                          placeholder="انتخاب حوزه فعالیت"
                          options={activityCategoryOptions}
                          value={field.value}
                          onChange={field.onChange}
                          disabled={
                            isPending ||
                            (applicationKind === "PRODUCT" &&
                              productCategoriesLoading)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cooperationTypes"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <ChipSearchMultiSelect
                          label="نوع همکاری با خریداران"
                          required
                          placeholder="انتخاب نوع همکاری"
                          options={cooperationTypeOptions}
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
                  name="paymentTerms"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <ChipSearchMultiSelect
                          label="شرایط پرداخت"
                          required
                          placeholder="انتخاب شرایط پرداخت"
                          options={paymentTermOptions}
                          value={field.value}
                          onChange={field.onChange}
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {applicationKind === "PRODUCT" ? (
                  <FormField
                    control={form.control}
                    name="interestTags"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <SearchMultiSelect
                            label="محصولات تخصصی قابل تامین"
                            hint="اختیاری — فقط دسته‌های نهایی محصولات"
                            placeholder="انتخاب محصولات"
                            searchPlaceholder="جستجوی محصول..."
                            options={productOptions}
                            value={field.value}
                            onChange={field.onChange}
                            allowCustom={false}
                            disabled={isPending || productCategoriesLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : applicationKind === "INPUTS" ||
                  applicationKind === "EQUIPMENT" ? (
                  <FormField
                    control={form.control}
                    name="specialtyProduct"
                    render={({ field }) => {
                      const copy =
                        SUPPLIER_APPLY_SPECIALTY_BRAND_COPY[applicationKind];
                      return (
                        <FormItem>
                          <FormLabel>{copy.label}</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              disabled={isPending}
                              placeholder={copy.placeholder}
                              maxLength={80}
                            />
                          </FormControl>
                          <p className="text-[11px] text-muted-foreground">
                            {copy.hint}
                          </p>
                          <FormMessage />
                        </FormItem>
                      );
                    }}
                  />
                ) : null}

                <FormField
                  control={form.control}
                  name="coverageProvinceIds"
                  render={() => (
                    <FormItem>
                      <FormControl>
                        <SearchMultiSelect
                          label="محدوده فعالیت"
                          required
                          placeholder="انتخاب محدوده فعالیت"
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
              </div>
            ) : null}

            {currentStep.id === "contacts" ? (
              <div className="space-y-4">
                <p className="text-[12px] text-muted-foreground">
                  همه موارد این مرحله اختیاری هستند.
                </p>
                <FormField
                  control={form.control}
                  name="instagramUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>اینستاگرام</FormLabel>
                      <FormControl>
                        <Input
                          dir="ltr"
                          placeholder="@business"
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
                      <FormLabel>تلگرام</FormLabel>
                      <FormControl>
                        <Input
                          dir="ltr"
                          placeholder="@business"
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
                  name="whatsappPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>واتساپ (اگر متفاوت است)</FormLabel>
                      <FormControl>
                        <Input
                          dir="ltr"
                          placeholder="09..."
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
                      <FormLabel>وب‌سایت</FormLabel>
                      <FormControl>
                        <Input
                          dir="ltr"
                          placeholder="https://"
                          className="rounded-xl"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ) : null}

            {currentStep.id === "media" ? (
              <div className="space-y-5 pb-4">
                <p className="text-[12px] leading-6 text-muted-foreground">
                  تصویر پروفایل الزامی است — همان عکسی که مخاطب در صفحه شما
                  می‌بیند، مثل عکس پروفایل در شبکه‌های اجتماعی. لوگو، عکس
                  فروشگاه یا تصویر خودتان قابل قبول است. گالری و ویدیو
                  اختیاری‌اند.
                </p>
                <LogoImagePicker
                  value={logoFile}
                  existingUrl={existingLogoUrl}
                  onChange={setLogoFile}
                  onClearExisting={() => setExistingLogoUrl(null)}
                  disabled={isPending}
                  label="تصویر پروفایل کسب‌وکار *"
                  hint="الزامی. در لیست تأمین‌کنندگان، صفحه پروفایل و گفتگو نمایش داده می‌شود. مربع و واضح باشد؛ حداکثر ۸ مگابایت."
                />
                {!hasLogo ? (
                  <p className="text-[12px] text-destructive">
                    تصویر پروفایل الزامی است
                  </p>
                ) : null}
                <ImageGalleryPicker
                  title="گالری تصاویر"
                  description="عکس از انبار، محصول یا محل فعالیت — حداکثر ۱۲ تصویر"
                  items={galleryItems}
                  onChange={setGalleryItems}
                  maxCount={12}
                  disabled={isPending}
                />
                <div className="space-y-2">
                  <p className="text-[13px] font-medium">ویدیوی معرفی</p>
                  <ListingVideoUploader
                    channel="general"
                    title={form.getValues("displayName") || "معرفی تأمین‌کننده"}
                    size="compact"
                    disabled={isPending}
                    initialVideo={initialVideo}
                    onPublicIdChange={setVideoPublicId}
                    onBusyChange={setVideoBusy}
                  />
                </div>
              </div>
            ) : null}

            {currentStep.id === "identity" ? (
              <div className="space-y-5 pb-4">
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
                <FormField
                  control={form.control}
                  name="nationalId"
                  render={({ field }) => {
                    const live = nationalIdLiveMessage(field.value);
                    return (
                      <FormItem>
                        <FormLabel>کد ملی</FormLabel>
                        <FormControl>
                          <Input
                            dir="ltr"
                            inputMode="numeric"
                            maxLength={10}
                            placeholder="۱۰ رقم"
                            className="rounded-xl"
                            value={field.value}
                            disabled={isPending || shahkarCheck.isPending}
                            onBlur={field.onBlur}
                            onChange={(event) =>
                              field.onChange(
                                event.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 10),
                              )
                            }
                          />
                        </FormControl>
                        {live ? (
                          <p className="text-[12px] text-destructive">{live}</p>
                        ) : field.value.length === 10 ? (
                          <p className="text-[12px] text-emerald-700">
                            کد ملی معتبر است
                          </p>
                        ) : (
                          <FormMessage />
                        )}
                      </FormItem>
                    );
                  }}
                />
                <FormField
                  control={form.control}
                  name="referralCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>کد معرف (اختیاری)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="اگر معرفی شده‌اید"
                          className="rounded-xl"
                          disabled={isPending}
                          {...field}
                          value={field.value ?? ""}
                        />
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
                  <ReviewRow
                    label="نام کسب‌وکار"
                    value={form.getValues("displayName")}
                  />
                  <ReviewRow label="محل فعالیت" value={locationLabel ?? "—"} />
                  <ReviewRow
                    label="موقعیت نقشه"
                    value={
                      latitude != null && longitude != null
                        ? "ثبت شده"
                        : "ثبت نشده"
                    }
                  />
                  <ReviewRow
                    label="زمینه فعالیت"
                    value={
                      form
                        .getValues("supplierRoles")
                        .map(labelSupplierRole)
                        .filter(Boolean)
                        .join("، ") || "—"
                    }
                  />
                  <ReviewRow
                    label="حوزه فعالیت"
                    value={
                      form
                        .getValues("activityCategories")
                        .map((item) =>
                          applicationKind === "INPUTS"
                            ? (INPUTS_ACTIVITY_CATEGORY_LABELS[
                                item as keyof typeof INPUTS_ACTIVITY_CATEGORY_LABELS
                              ] ?? item)
                            : applicationKind === "EQUIPMENT"
                              ? (EQUIPMENT_ACTIVITY_CATEGORY_LABELS[
                                  item as keyof typeof EQUIPMENT_ACTIVITY_CATEGORY_LABELS
                                ] ?? item)
                              : (PRODUCT_ACTIVITY_CATEGORY_LABELS[
                                  item as keyof typeof PRODUCT_ACTIVITY_CATEGORY_LABELS
                                ] ??
                                activityCategoryLabelById.get(item) ??
                                item),
                        )
                        .join("، ") || "—"
                    }
                  />
                  <ReviewRow
                    label="نوع همکاری با خریداران"
                    value={
                      form
                        .getValues("cooperationTypes")
                        .map(
                          (item) =>
                            SUPPLIER_COOPERATION_TYPE_LABELS[item] ?? item,
                        )
                        .join("، ") || "—"
                    }
                  />
                  <ReviewRow
                    label="شرایط پرداخت"
                    value={
                      form
                        .getValues("paymentTerms")
                        .map(
                          (item) => SUPPLIER_PAYMENT_TERM_LABELS[item] ?? item,
                        )
                        .join("، ") || "—"
                    }
                  />
                  <ReviewRow
                    label={
                      applicationKind === "PRODUCT"
                        ? "محصولات تخصصی قابل تامین"
                        : SUPPLIER_APPLY_SPECIALTY_BRAND_COPY[applicationKind]
                            .reviewLabel
                    }
                    value={
                      applicationKind === "PRODUCT"
                        ? form
                            .getValues("interestTags")
                            .map(
                              (item) => interestTagLabelById.get(item) ?? item,
                            )
                            .join("، ") || "—"
                        : form.getValues("specialtyProduct")?.trim() || "—"
                    }
                  />
                  <ReviewRow
                    label="رسانه"
                    value={
                      [
                        logoFile || existingLogoUrl ? "تصویر پروفایل" : null,
                        galleryItems.length
                          ? `${galleryItems.length} تصویر گالری`
                          : null,
                        videoPublicId ? "ویدیو" : null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "بدون رسانه"
                    }
                  />
                  <ReviewRow
                    label="پوشش"
                    value={
                      [
                        form.getValues("coverageNationwide")
                          ? "سراسر ایران"
                          : null,
                        form.getValues("coverageExport") ? "صادرات" : null,
                        ...form
                          .getValues("coverageProvinceIds")
                          .map((id) => provinces.find((p) => p.id === id)?.name)
                          .filter(Boolean),
                      ]
                        .filter(Boolean)
                        .join("، ") || "—"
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
                  <ReviewRow
                    label="کد ملی"
                    value={form.getValues("nationalId") || "—"}
                  />
                  {form.getValues("referralCode")?.trim() ? (
                    <ReviewRow
                      label="کد معرف"
                      value={form.getValues("referralCode") ?? ""}
                    />
                  ) : null}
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
                {stepIndex < SUPPLIER_APPLY_STEPS.length - 1 ? (
                  <Button
                    type="button"
                    className={cn(
                      "w-full",
                      !canProceed &&
                        "bg-muted text-muted-foreground hover:bg-muted hover:text-muted-foreground disabled:opacity-100",
                    )}
                    disabled={!canProceed || shahkarCheck.isPending}
                    onClick={() => void goNext()}
                  >
                    {shahkarCheck.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : null}
                    {shahkarCheck.isPending ? "در حال استعلام…" : "ادامه"}
                    {shahkarCheck.isPending ? null : (
                      <ArrowLeft className="size-4" />
                    )}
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
      <ShahkarCheckingOverlay open={shahkarCheck.isPending} />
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
