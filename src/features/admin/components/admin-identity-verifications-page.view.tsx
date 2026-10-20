"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Image } from "@/components/app-image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import {
  BadgeCheck,
  Building2,
  Check,
  ExternalLink,
  FileText,
  Loader2,
  Shield,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { AdminApprovalBadge } from "@/features/admin/components/admin-status-badges";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  ADMIN_SEARCH_DEBOUNCE_MS,
  PAGE_SIZE,
  toPersianDate,
} from "@/features/admin/utils/admin-format.utils";
import {
  buildCategorySlugLabelMap,
  formatCatalogSlugLabel,
  formatCatalogSlugLabels,
} from "@/features/businesses/utils/catalog-slug-label.utils";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import {
  labelSupplierRole,
  PRODUCT_ACTIVITY_CATEGORY_LABELS,
  SPECIALTY_DOCUMENT_TYPES,
  SUPPLIER_COOPERATION_TYPE_LABELS,
  SUPPLIER_PAYMENT_TERM_LABELS,
} from "@/features/suppliers/apply/supplier-apply.constants";
import {
  SUPPLIER_TRUST_STATUS_LABELS,
  TRUST_KIND_LABELS,
  TRUST_LEVEL,
  TRUST_LEVEL_LABELS,
  type SupplierTrustVerification,
  type SupplierTrustVerificationKind,
  type SupplierTrustVerificationStatus,
  type TrustDocument,
} from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

type AdminTrustListItem = {
  id: number | null;
  businessId: number;
  userId?: number | null;
  platformOwned?: boolean;
  kind?: SupplierTrustVerificationKind | null;
  targetLevel?: number | null;
  targetLabel?: string | null;
  status?: SupplierTrustVerificationStatus | null;
  rejectReason?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  businessName?: string | null;
  trustLevel?: number | null;
  userPhone?: string | null;
  userFirstName?: string | null;
  userLastName?: string | null;
  userName?: string | null;
  nationalId?: string | null;
};

const STATUS_OPTIONS = [
  { value: "", label: "همه وضعیت‌ها" },
  ...Object.entries(SUPPLIER_TRUST_STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

const KIND_OPTIONS = [
  { value: "", label: "همه انواع" },
  ...Object.entries(TRUST_KIND_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

const RESOURCE = "supplier-trust-verifications";

const FIELD_LABELS: Record<string, string> = {
  about: "معرفی کسب‌وکار",
  mainProducts: "محصولات اصلی",
  yearsOfExperience: "سابقه فعالیت",
  facilityNotes: "امکانات و زیرساخت",
  productionType: "نوع تولید",
  farmSizeHa: "سطح زیر کشت",
  productionCapacity: "ظرفیت تولید",
  harvestSeasons: "فصل برداشت",
  contractProduction: "امکان تولید قراردادی",
  minOrder: "حداقل مقدار سفارش",
  settlementMethod: "روش تسویه",
  supplyCapacity: "ظرفیت تأمین",
  longTermContract: "امکان قرارداد بلندمدت",
  minSaleQty: "حداقل مقدار فروش",
  creditSale: "امکان فروش اعتباری",
  cooperationTerms: "شرایط همکاری",
  companyRegistration: "شماره ثبت شرکت",
  commerceCard: "کارت بازرگانی",
  mainTradeLines: "خطوط اصلی بازرگانی",
  distributionCoverage: "محدوده توزیع",
  brokerageArea: "حوزه واسطه‌گری",
  commissionTerms: "شرایط کارمزد",
  partnerNetwork: "شبکه طرف‌حساب‌ها",
  coldCapacityTons: "ظرفیت نگهداری",
  coldStorageType: "نوع سردخانه",
  hallCount: "تعداد سالن",
  preCooling: "امکان پیش‌سرد",
  loadingCapability: "امکان بارگیری",
  sortingCapacity: "ظرفیت سورت",
  sortingLines: "تعداد خطوط سورت",
  packagingServices: "خدمات بسته‌بندی",
  packagingType: "نوع بسته‌بندی",
  marketName: "نام میدان",
  stallNumber: "شماره غرفه",
  workingHours: "ساعات فعالیت",
  targetCountries: "کشورهای هدف",
  exportCapacity: "ظرفیت صادرات",
  canContract: "امکان عقد قرارداد",
  exportStandards: "استانداردهای صادراتی",
  sourceCountries: "کشورهای مبدأ",
  importProducts: "محصولات وارداتی",
  productTypes: "انواع محصولات قابل عرضه",
  brands: "برندها",
  supplyCoverage: "محدوده تأمین",
  plantCapacity: "ظرفیت کارخانه",
  productLines: "خطوط تولید",
  plantCertifications: "مجوزها و استانداردها",
  labServices: "خدمات آزمایشگاه",
  labAccreditation: "اعتبارنامه‌ها",
  activityYears: "سابقه فعالیت",
  approxCapacity: "ظرفیت تقریبی تأمین",
  equipmentLines: "خطوط / انواع تولید",
  ownBrands: "برندهای تولیدی",
  factoryCapacity: "ظرفیت تولید",
  plantLocation: "محل کارخانه / کارگاه",
  certifications: "استانداردها و گواهی‌ها",
  importedEquipment: "تجهیزات وارداتی",
  importCapacity: "ظرفیت واردات",
  equipmentTypes: "انواع تجهیزات",
  authorizedBrands: "برندهای مجاز",
  dealerNetwork: "شبکه نمایندگی",
  warehouseCapacity: "ظرفیت انبار",
  storeCoverage: "محل فروش / شعبه",
  afterSalesSupport: "خدمات پس از فروش",
  representedBrands: "برندهای تحت نمایندگی",
  agencyTerritory: "حوزه نمایندگی",
  supportServices: "خدمات همراه نمایندگی",
  memberCount: "تعداد اعضا",
  equipmentServices: "خدمات / تجهیزات تعاونی",
  coverageArea: "محدوده خدمت‌رسانی",
  sharedFleetNotes: "ناوگان یا امکانات مشترک",
  installationTypes: "انواع نصب و راه‌اندازی",
  installationCoverage: "محدوده اجرای پروژه",
  crewSize: "اندازه تیم اجرایی",
  projectCapacity: "ظرفیت پروژه‌ها",
  warrantyTerms: "شرایط گارانتی نصب",
  rentalEquipment: "تجهیزات قابل اجاره",
  fleetSize: "تعداد دستگاه در ناوگان",
  rentalCoverage: "محدوده اجاره",
  operatorIncluded: "اجاره با اپراتور",
  rentalTerms: "شرایط و نرخ تقریبی",
  repairSpecialties: "تخصص‌های تعمیر",
  brandsServiced: "برندهای تحت سرویس",
  serviceCoverage: "محدوده خدمات",
  workshopCapacity: "ظرفیت کارگاه",
  mobileService: "خدمات سیار در مزرعه",
  activityDescription: "شرح فعالیت",
  equipmentFocus: "حوزه تمرکز",
  specialNotes: "توضیحات تکمیلی",
  notes: "توضیحات",
  nationalId: "کد ملی",
  fatherName: "نام پدر",
  referralCode: "کد معرف",
};

const VALUE_LABELS: Record<string, string> = {
  YES: "بله",
  NO: "خیر",
  yes: "بله",
  no: "خیر",
  true: "بله",
  false: "خیر",
  بله: "بله",
  خیر: "خیر",
  ...SUPPLIER_COOPERATION_TYPE_LABELS,
  ...SUPPLIER_PAYMENT_TERM_LABELS,
  ...PRODUCT_ACTIVITY_CATEGORY_LABELS,
};

const DOCUMENT_KIND_LABELS: Record<string, string> = {
  ...Object.fromEntries(
    SPECIALTY_DOCUMENT_TYPES.map((item) => [item.key, item.label]),
  ),
  BUSINESS_LICENSE: "جواز کسب",
  TRADE_LICENSE: "کارت بازرگانی",
  COMMERCE_CARD: "کارت بازرگانی",
  OWNERSHIP_PROOF: "پروانه بهره‌برداری",
  OPERATING_PERMIT: "پروانه بهره‌برداری",
  COLD_STORAGE_LICENSE: "مجوز سردخانه",
  EXPORT_LICENSE: "مجوز صادرات",
  HEALTH_CERT: "گواهی بهداشت",
  NATIONAL_ID: "کارت ملی",
  LICENSE: "مجوز فعالیت",
  INSURANCE: "بیمه‌نامه",
  OTHER: "سایر مدارک",
  OTHER_DOC: "سایر مدارک",
};

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "اینستاگرام",
  telegram: "تلگرام",
  website: "وب‌سایت",
  whatsapp: "واتساپ",
  linkedin: "لینکدین",
};

const STACK_KIND_LABELS: Record<string, string> = {
  PRODUCT: "تأمین‌کننده محصول",
  INPUTS: "تأمین‌کننده نهاده",
  EQUIPMENT: "تأمین‌کننده تجهیزات",
  SERVICE: "خدمات‌دهنده",
};

const CATALOG_VALUE_KEYS = new Set([
  "mainProducts",
  "productTypes",
  "importProducts",
  "equipmentFocus",
  "equipmentTypes",
  "equipmentLines",
  "rentalEquipment",
  "labServices",
]);

type CatalogLabelLookup = Map<string, string> | Record<string, string>;

const fieldLabel = (key: string) => FIELD_LABELS[key] ?? "سایر";

const formatScalarValue = (
  value: unknown,
  key?: string,
  labels?: CatalogLabelLookup,
): string => {
  if (value == null || value === "") return "—";
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (typeof value === "number") {
    const unit =
      key === "farmSizeHa"
        ? " هکتار"
        : key === "coldCapacityTons"
          ? " تن"
          : key === "yearsOfExperience" || key === "activityYears"
            ? " سال"
            : "";
    return `${value.toLocaleString("fa-IR")}${unit}`;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return "—";
    if (VALUE_LABELS[trimmed]) return VALUE_LABELS[trimmed];
    if (key && CATALOG_VALUE_KEYS.has(key)) {
      return formatCatalogSlugLabel(trimmed, labels) ?? trimmed;
    }
    return trimmed;
  }
  return "—";
};

const formatFieldValue = (
  value: unknown,
  key?: string,
  labels?: CatalogLabelLookup,
): string => {
  if (Array.isArray(value)) {
    if (key && CATALOG_VALUE_KEYS.has(key)) {
      const formatted = formatCatalogSlugLabels(value, { limit: 40, labels });
      return formatted.length > 0 ? formatted.join("، ") : "—";
    }
    const items = value
      .map((item) => formatScalarValue(item, key, labels))
      .filter((item) => item !== "—");
    return items.length > 0 ? items.join("، ") : "—";
  }
  return formatScalarValue(value, key, labels);
};

const SectionCard = ({
  title,
  description,
  icon,
  children,
  className,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <section
    className={cn(
      "overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
      className,
    )}
  >
    <div className="flex items-start gap-2.5 border-b border-border/70 bg-muted/30 px-3.5 py-3">
      {icon ? (
        <div className="mt-0.5 text-muted-foreground">{icon}</div>
      ) : null}
      <div className="min-w-0">
        <h3 className="text-[13px] font-bold text-foreground">{title}</h3>
        {description ? (
          <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
    </div>
    <div className="space-y-2.5 px-3.5 py-3">{children}</div>
  </section>
);

const SpecialtyPayloadView = ({
  payload,
  catalogLabels,
}: {
  payload: Record<string, unknown>;
  catalogLabels?: CatalogLabelLookup;
}) => {
  const specialtyProfile =
    payload.specialtyProfile && typeof payload.specialtyProfile === "object"
      ? (payload.specialtyProfile as {
          shared?: Record<string, unknown>;
          byRole?: Record<string, Record<string, unknown>>;
        })
      : null;
  const identity =
    payload.identity && typeof payload.identity === "object"
      ? (payload.identity as Record<string, unknown>)
      : null;
  const offeredServices = Array.isArray(payload.offeredServices)
    ? payload.offeredServices.filter(
        (item): item is string => typeof item === "string",
      )
    : [];
  const social =
    payload.social && typeof payload.social === "object"
      ? (payload.social as Record<string, unknown>)
      : null;
  const note =
    typeof payload.note === "string" && payload.note.trim()
      ? payload.note.trim()
      : null;
  const stackKind =
    typeof payload.stackKind === "string" ? payload.stackKind : null;

  const sharedEntries = Object.entries(specialtyProfile?.shared ?? {}).filter(
    ([key, value]) => formatFieldValue(value, key, catalogLabels) !== "—",
  );
  const roleEntries = Object.entries(specialtyProfile?.byRole ?? {});

  return (
    <div className="space-y-3">
      {stackKind || note ? (
        <SectionCard
          title="اطلاعات درخواست"
          icon={<FileText className="size-4" />}
        >
          {stackKind ? (
            <InfoRow
              label="حوزه کسب‌وکار"
              value={STACK_KIND_LABELS[stackKind] ?? "سایر"}
            />
          ) : null}
          {note ? <InfoRow label="یادداشت تأمین‌کننده" value={note} /> : null}
        </SectionCard>
      ) : null}

      {identity ? (
        <SectionCard
          title="احراز هویت ارسالی"
          description="اطلاعاتی که تأمین‌کننده در فرم تأیید وارد کرده است"
          icon={<UserRound className="size-4" />}
        >
          <InfoRow
            label="کد ملی"
            value={formatFieldValue(identity.nationalId, "nationalId")}
            mono
          />
          <InfoRow
            label="نام پدر"
            value={formatFieldValue(identity.fatherName, "fatherName")}
          />
          {identity.referralCode ? (
            <InfoRow
              label="کد معرف"
              value={formatFieldValue(identity.referralCode, "referralCode")}
              mono
            />
          ) : null}
        </SectionCard>
      ) : null}

      {sharedEntries.length > 0 ? (
        <SectionCard
          title="اطلاعات کلی پروفایل"
          icon={<Building2 className="size-4" />}
        >
          {sharedEntries.map(([key, value]) => (
            <InfoRow
              key={key}
              label={fieldLabel(key)}
              value={formatFieldValue(value, key, catalogLabels)}
            />
          ))}
        </SectionCard>
      ) : null}

      {roleEntries.map(([role, fields]) => {
        const entries = Object.entries(fields ?? {}).filter(
          ([key, value]) => formatFieldValue(value, key, catalogLabels) !== "—",
        );
        if (entries.length === 0) return null;
        return (
          <SectionCard
            key={role}
            title={`اطلاعات تخصصی ${labelSupplierRole(role)}`}
            icon={<BadgeCheck className="size-4" />}
          >
            {entries.map(([key, value]) => (
              <InfoRow
                key={key}
                label={fieldLabel(key)}
                value={formatFieldValue(value, key, catalogLabels)}
              />
            ))}
          </SectionCard>
        );
      })}

      {offeredServices.length > 0 ? (
        <SectionCard title="خدمات" icon={<FileText className="size-4" />}>
          <InfoRow
            label="خدمات ارائه‌شده"
            value={formatCatalogSlugLabels(offeredServices, {
              limit: 30,
              labels: catalogLabels,
            }).join("، ") || offeredServices.join("، ")}
          />
        </SectionCard>
      ) : null}

      {social ? (
        <SectionCard title="شبکه‌های اجتماعی" icon={<ExternalLink className="size-4" />}>
          {Object.entries(social)
            .filter(([, value]) => formatFieldValue(value) !== "—")
            .map(([key, value]) => (
              <InfoRow
                key={key}
                label={SOCIAL_LABELS[key] ?? "لینک"}
                value={formatFieldValue(value)}
                mono
              />
            ))}
        </SectionCard>
      ) : null}
    </div>
  );
};

export const AdminSupplierTrustPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, mode, recordId, close } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [kindFilter, setKindFilter] = useState("");
  const [directBusiness, setDirectBusiness] = useState<AdminTrustListItem | null>(null);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectReasonError, setRejectReasonError] = useState<string | null>(
    null,
  );
  const [shahkarResult, setShahkarResult] = useState<{
    matched: boolean;
    nationalId: string;
    mobile: string;
    checkedAt: string;
    label: string;
  } | null>(null);

  const { data: productCategoryTree = [] } = useProductCategories(
    "OWNER_PRODUCT",
  );
  const catalogLabels = useMemo(
    () => buildCategorySlugLabelMap(productCategoryTree),
    [productCategoryTree],
  );

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter, kindFilter]);

  const listQuery = useQuery({
    queryKey: [
      "admin",
      RESOURCE,
      pageIndex,
      debouncedSearch,
      statusFilter,
      kindFilter,
    ],
    queryFn: async () => {
      const response = await adminApi.list<AdminTrustListItem>(RESOURCE, {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
        kind: statusFilter ? kindFilter || undefined : undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", RESOURCE, "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<SupplierTrustVerification>(
        RESOURCE,
        recordId!,
      );
      return response.data;
    },
  });

  useEffect(() => {
    setRejectReason("");
    setRejectReasonError(null);
    setShahkarResult(null);
  }, [recordId]);

  const reviewMutation = useMutation({
    mutationFn: async (body: {
      status: "APPROVED" | "REJECTED" | "CHANGES_REQUESTED";
      rejectReason?: string;
    }) => {
      return adminApi.update<SupplierTrustVerification, typeof body>(
        RESOURCE,
        recordId!,
        body,
      );
    },
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.status === "APPROVED"
          ? "درخواست اعتبار تأیید شد"
          : variables.status === "CHANGES_REQUESTED"
            ? "درخواست اصلاح برای تأمین‌کننده ارسال شد"
            : "درخواست رد شد",
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE] });
      close();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const shahkarMutation = useMutation({
    mutationFn: async () => {
      const response = await adminApi.post<
        {
          matched: boolean;
          nationalId: string;
          mobile: string;
          checkedAt: string;
          label: string;
        },
        Record<string, never>
      >(`${RESOURCE}/${recordId}/shahkar-check`, {});
      return response.data;
    },
    onSuccess: (data) => {
      setShahkarResult(data);
      if (data.matched) toast.success(data.label);
      else toast.error(data.label);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const submitReview = (
    status: "APPROVED" | "REJECTED" | "CHANGES_REQUESTED",
  ) => {
    if (status === "APPROVED") {
      reviewMutation.mutate({ status: "APPROVED" });
      return;
    }
    const note = rejectReason.trim();
    if (note.length < 3) {
      const message =
        status === "CHANGES_REQUESTED"
          ? "توضیح اصلاحات را برای تأمین‌کننده بنویسید (حداقل ۳ کاراکتر)"
          : "دلیل رد درخواست را برای تأمین‌کننده بنویسید (حداقل ۳ کاراکتر)";
      setRejectReasonError(message);
      toast.error(message);
      return;
    }
    setRejectReasonError(null);
    reviewMutation.mutate({ status, rejectReason: note });
  };

  const setLevelMutation = useMutation({
    mutationFn: async (input: { businessId: number; trustLevel: number }) => {
      return adminApi.patch<
        { id: number; trustLevel: number },
        { trustLevel: number }
      >(`${RESOURCE}/business/${input.businessId}/level`, {
        trustLevel: input.trustLevel,
      });
    },
    onSuccess: async (_data, variables) => {
      toast.success(
        `سطح اعتبار به «${TRUST_LEVEL_LABELS[variables.trustLevel] ?? variables.trustLevel}» تغییر کرد`,
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE] });
      setDirectBusiness((current) =>
        current && current.businessId === variables.businessId
          ? { ...current, trustLevel: variables.trustLevel }
          : current,
      );
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const columns = useMemo<ColumnDef<AdminTrustListItem>[]>(
    () => [
      {
        accessorKey: "id",
        header: "شناسه",
        cell: ({ row }) => row.original.id ?? "—",
      },
      {
        id: "business",
        header: "کسب‌وکار",
        cell: ({ row }) =>
          row.original.businessName || `کسب‌وکار #${row.original.businessId}`,
      },
      {
        id: "user",
        header: "مالک",
        cell: ({ row }) =>
          row.original.platformOwned
            ? "تحت مدیریت پلتفرم"
            : row.original.userName ||
              [row.original.userFirstName, row.original.userLastName]
                .filter(Boolean)
                .join(" ") ||
              (row.original.userId ? `کاربر #${row.original.userId}` : "—"),
      },
      {
        accessorKey: "kind",
        header: "نوع",
        cell: ({ row }) =>
          row.original.kind ? TRUST_KIND_LABELS[row.original.kind] : "—",
      },
      {
        accessorKey: "targetLevel",
        header: "سطح هدف",
        cell: ({ row }) =>
          row.original.targetLevel == null
            ? "—"
            : row.original.targetLabel ||
              TRUST_LEVEL_LABELS[row.original.targetLevel] ||
              `سطح ${row.original.targetLevel}`,
      },
      {
        id: "trustLevel",
        header: "نشان",
        cell: ({ row }) => {
          const level = row.original.trustLevel ?? TRUST_LEVEL.BASE;
          return TRUST_LEVEL_LABELS[level] ?? `سطح ${level}`;
        },
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => {
          if (row.original.status) return <AdminApprovalBadge status={row.original.status} />;
          const level = row.original.trustLevel ?? TRUST_LEVEL.BASE;
          if (level >= TRUST_LEVEL.VERIFIED) {
            return <span className="font-medium text-emerald-800">تأیید شده توسط ادمین</span>;
          }
          return <span className="text-muted-foreground">بدون درخواست</span>;
        },
      },
      {
        id: "rejectReason",
        header: "توضیح ادمین",
        cell: ({ row }) => {
          const reason = row.original.rejectReason?.trim();
          if (!reason) return "—";
          if (reason.length <= 48) return reason;
          return `${reason.slice(0, 48)}…`;
        },
      },
      { accessorKey: "userPhone", header: "تماس" },
      {
        accessorKey: "createdAt",
        header: "تاریخ",
        cell: ({ row }) =>
          row.original.createdAt
            ? toPersianDate(row.original.createdAt)
            : "—",
      },
    ],
    [],
  );

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;
  const detail = detailQuery.data;
  const documents = Array.isArray(detail?.documents) ? detail.documents : [];
  const payload =
    detail?.payload && typeof detail.payload === "object"
      ? (detail.payload as Record<string, unknown>)
      : null;
  const currentLevel = detail?.currentTrustLevel ?? 1;
  const ownerName =
    detail?.userName ||
    [detail?.userFirstName, detail?.userLastName].filter(Boolean).join(" ") ||
    (detail ? `کاربر #${detail.userId}` : "—");
  const levelActions = [
    {
      level: TRUST_LEVEL.BASE,
      label: "بدون نشان",
      hint: "حذف نشان اعتماد",
      className: "border-border text-foreground hover:bg-muted",
    },
    {
      level: TRUST_LEVEL.VERIFIED,
      label: "نشان سبز",
      hint: "تأیید هویت / مدارک",
      className: "border-emerald-300 text-emerald-900 hover:bg-emerald-50",
    },
    {
      level: TRUST_LEVEL.FEATURED,
      label: "نشان طلایی",
      hint: "اولویت نمایش در فهرست",
      className: "border-amber-300 text-amber-900 hover:bg-amber-50",
    },
  ] as const;

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="اعتبارسنجی تأمین‌کنندگان"
        description="در «همه وضعیت‌ها» همه تأمین‌کننده‌ها، حتی بدون درخواست و بدون نشان، دیده می‌شوند. نشان را می‌توان از همین‌جا داد، از جمله برای فروشگاه‌های تحت مدیریت پلتفرم."
      />

      <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
        <AdminSelectField
          label="فیلتر وضعیت"
          value={statusFilter || null}
          onChange={(value) => setStatusFilter(value ?? "")}
          options={STATUS_OPTIONS}
        />
        <AdminSelectField
          label="نوع درخواست"
          value={statusFilter ? kindFilter || null : null}
          onChange={(value) => setKindFilter(value ?? "")}
          options={KIND_OPTIONS}
          disabled={!statusFilter}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو در نام کسب‌وکار یا تماس",
            mode: "server",
            value: search,
            onChange: setSearch,
          },
          pagination: {
            mode: "server",
            pageSize: PAGE_SIZE,
            pageIndex,
            pageCount: pagination?.totalPages ?? 0,
            totalItems: pagination?.total ?? 0,
            hasNextPage: pagination?.hasNextPage ?? false,
            hasPreviousPage: pagination?.hasPreviousPage ?? false,
            onPageChange: setPageIndex,
          },
          onRowClick: (row) => {
            if (typeof row.id === "number") {
              setDirectBusiness(null);
              openEdit(row.id);
              return;
            }
            close();
            setDirectBusiness(row);
          },
          emptyState: {
            icon: Shield,
            title: statusFilter ? "درخواستی یافت نشد" : "تأمین‌کننده‌ای یافت نشد",
            description: statusFilter
              ? "درخواست اعتباری با این فیلتر نیست."
              : "تأمین‌کننده‌ای با این جستجو نیست.",
          },
        }}
      />

      <AdminDetailSheet
        title="بررسی درخواست اعتبار"
        description={
          detail?.businessName ??
          (detail ? `کسب‌وکار #${detail.businessId}` : undefined)
        }
        isLoading={detailQuery.isLoading}
        className="sm:max-w-2xl"
      >
        {detail ? (
          <div className="space-y-3 text-sm">
            <SectionCard
              title="خلاصه درخواست"
              icon={<Building2 className="size-4" />}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">وضعیت</span>
                <AdminApprovalBadge status={detail.status} />
              </div>
              <InfoRow
                label="نوع درخواست"
                value={
                  detail.kind ? TRUST_KIND_LABELS[detail.kind] : "—"
                }
              />
              <InfoRow
                label="کسب‌وکار"
                value={
                  detail.businessName || `کسب‌وکار #${detail.businessId}`
                }
              />
              <InfoRow label="مالک" value={ownerName} />
              <InfoRow
                label="تماس"
                value={detail.userPhone || "—"}
                mono
              />
              <InfoRow
                label="سطح فعلی"
                value={
                  TRUST_LEVEL_LABELS[currentLevel] ?? `سطح ${currentLevel}`
                }
              />
              <InfoRow
                label="سطح هدف"
                value={
                  detail.targetLabel ||
                  TRUST_LEVEL_LABELS[detail.targetLevel] ||
                  `سطح ${detail.targetLevel}`
                }
              />
              <InfoRow
                label="تاریخ ثبت"
                value={
                  detail.createdAt ? toPersianDate(detail.createdAt) : "—"
                }
              />
              {detail.reviewedAt ? (
                <InfoRow
                  label="تاریخ بررسی"
                  value={toPersianDate(detail.reviewedAt)}
                />
              ) : null}
            </SectionCard>

            <SectionCard
              title="استعلام شاهکار"
              description="تطابق کد ملی با شماره موبایل حساب کاربری از طریق زحل"
              icon={<ShieldCheck className="size-4" />}
            >
              <InfoRow
                label="کد ملی"
                value={detail.nationalId || "—"}
                mono
              />
              <InfoRow
                label="موبایل"
                value={detail.userPhone || "—"}
                mono
              />
              <div className="pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="w-full"
                  disabled={
                    shahkarMutation.isPending ||
                    !detail.nationalId ||
                    !detail.userPhone
                  }
                  onClick={() => shahkarMutation.mutate()}
                >
                  {shahkarMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                  بررسی تطابق کد ملی و موبایل
                </Button>
              </div>
              {!detail.nationalId || !detail.userPhone ? (
                <p className="text-[12px] text-amber-800">
                  برای استعلام، هم کد ملی و هم شماره موبایل لازم است.
                </p>
              ) : null}
              {shahkarResult ? (
                <div
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-[13px] leading-6",
                    shahkarResult.matched
                      ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                      : "border-rose-200 bg-rose-50 text-rose-950",
                  )}
                >
                  <p className="flex items-center gap-1.5 font-semibold">
                    {shahkarResult.matched ? (
                      <Check className="size-4" />
                    ) : (
                      <X className="size-4" />
                    )}
                    {shahkarResult.matched
                      ? "مطابقت دارد"
                      : "مطابقت ندارد"}
                  </p>
                  <p className="mt-1 text-[12px] opacity-90">
                    {shahkarResult.label}
                  </p>
                  <p
                    className="mt-1 font-mono text-[11px] opacity-80"
                    dir="ltr"
                  >
                    {shahkarResult.nationalId} · {shahkarResult.mobile}
                  </p>
                </div>
              ) : null}
            </SectionCard>

            {payload ? (
              <SpecialtyPayloadView
                payload={payload}
                catalogLabels={catalogLabels}
              />
            ) : null}

            {detail.rejectReason &&
            (detail.status === "REJECTED" ||
              detail.status === "CHANGES_REQUESTED") ? (
              <div
                className={cn(
                  "rounded-2xl border px-3.5 py-3 text-[13px] leading-6",
                  detail.status === "REJECTED"
                    ? "border-rose-200 bg-rose-50 text-rose-950"
                    : "border-orange-200 bg-orange-50 text-orange-950",
                )}
              >
                <p className="mb-1 text-[11px] font-bold">
                  {detail.status === "REJECTED"
                    ? "دلیل رد (نمایش به تأمین‌کننده)"
                    : "توضیح اصلاحات (نمایش به تأمین‌کننده)"}
                </p>
                <p className="whitespace-pre-wrap">{detail.rejectReason}</p>
              </div>
            ) : detail.rejectReason ? (
              <SectionCard title="آخرین توضیح ادمین">
                <p className="whitespace-pre-wrap text-[13px] leading-6">
                  {detail.rejectReason}
                </p>
              </SectionCard>
            ) : null}

            <SectionCard
              title={`مدارک (${documents.length.toLocaleString("fa-IR")})`}
              description="مدارک بارگذاری‌شده برای بررسی ادمین"
              icon={<FileText className="size-4" />}
            >
              {documents.length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {documents.map((doc) => (
                    <DocumentPreview key={doc.path} doc={doc} />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-3 text-[13px] leading-6 text-sky-950">
                  <p className="font-medium">بدون مدرک فعالیت</p>
                  <p className="mt-1 text-[12px] text-sky-900/80">
                    این درخواست فقط با کد ملی ارسال شده است. هویت و اطلاعات
                    تخصصی را بررسی کنید.
                  </p>
                </div>
              )}
            </SectionCard>

            <SectionCard
              title="تنظیم سطح اعتبار"
              description="نشان سبز = تأیید هویت. نشان طلایی = اولویت نمایش در فهرست (فقط ادمین)."
              icon={<BadgeCheck className="size-4" />}
            >
              <div className="grid gap-2 sm:grid-cols-3">
                {levelActions.map((action) => {
                  const isCurrent = currentLevel === action.level;
                  return (
                    <Button
                      key={action.level}
                      type="button"
                      variant="outline"
                      className={cn(
                        "h-auto justify-start gap-2 px-3 py-2.5 text-right",
                        action.className,
                        isCurrent && "ring-2 ring-offset-1 ring-primary/30",
                      )}
                      disabled={setLevelMutation.isPending || isCurrent}
                      onClick={() =>
                        setLevelMutation.mutate({
                          businessId: detail.businessId,
                          trustLevel: action.level,
                        })
                      }
                    >
                      {setLevelMutation.isPending ? (
                        <Loader2 className="size-4 shrink-0 animate-spin" />
                      ) : (
                        <BadgeCheck className="size-4 shrink-0" />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-semibold">
                          {action.label}
                        </span>
                        <span className="block text-[10px] opacity-80">
                          {isCurrent ? "سطح فعلی" : action.hint}
                        </span>
                      </span>
                    </Button>
                  );
                })}
              </div>
            </SectionCard>

            {detail.status === "PENDING" ? (
              <SectionCard
                title="اقدام بررسی"
                description="در صورت رد یا درخواست اصلاح، توضیح برای تأمین‌کننده الزامی است."
                icon={<Check className="size-4" />}
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="supplier-trust-reject-reason"
                    className="text-[13px] font-semibold text-foreground"
                  >
                    دلیل رد / توضیح اصلاحات{" "}
                    <span className="text-destructive">*</span>
                  </label>
                  <Textarea
                    id="supplier-trust-reject-reason"
                    placeholder="مثلاً: تصویر کارت ملی ناخوانا است — لطفاً با نور کافی دوباره بارگذاری کنید."
                    value={rejectReason}
                    onChange={(e) => {
                      setRejectReason(e.target.value);
                      if (rejectReasonError) setRejectReasonError(null);
                    }}
                    rows={3}
                    className={cn(
                      rejectReasonError &&
                        "border-destructive focus-visible:ring-destructive/30",
                    )}
                  />
                  {rejectReasonError ? (
                    <p className="text-[12px] text-destructive">
                      {rejectReasonError}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-2 pt-1">
                  <Button
                    className="w-full"
                    onClick={() => submitReview("APPROVED")}
                    disabled={reviewMutation.isPending}
                  >
                    {reviewMutation.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Check className="size-4" />
                    )}
                    تأیید و ارتقا به{" "}
                    {TRUST_LEVEL_LABELS[detail.targetLevel] ??
                      `سطح ${detail.targetLevel.toLocaleString("fa-IR")}`}
                  </Button>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => submitReview("CHANGES_REQUESTED")}
                      disabled={reviewMutation.isPending}
                    >
                      درخواست اصلاح
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={() => submitReview("REJECTED")}
                      disabled={reviewMutation.isPending}
                    >
                      <X className="size-4" />
                      رد
                    </Button>
                  </div>
                </div>
              </SectionCard>
            ) : null}
          </div>
        ) : null}
      </AdminDetailSheet>

      <Sheet
        open={directBusiness != null}
        onOpenChange={(open) => {
          if (!open) setDirectBusiness(null);
        }}
      >
        <SheetContent side="left" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
          <SheetHeader className="border-b px-6 py-5 text-right">
            <SheetTitle className="text-lg">تنظیم نشان بدون درخواست</SheetTitle>
            <SheetDescription>
              {directBusiness?.businessName ||
                (directBusiness ? `کسب‌وکار #${directBusiness.businessId}` : "")}
            </SheetDescription>
          </SheetHeader>
          {directBusiness ? (
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 text-sm">
              <SectionCard title="این تأمین‌کننده" icon={<Building2 className="size-4" />}>
                <InfoRow
                  label="مالک"
                  value={
                    directBusiness.platformOwned
                      ? "تحت مدیریت پلتفرم"
                      : directBusiness.userName || "—"
                  }
                />
                <InfoRow label="تماس" value={directBusiness.userPhone || "—"} mono />
                <InfoRow
                  label="سطح فعلی"
                  value={
                    TRUST_LEVEL_LABELS[directBusiness.trustLevel ?? TRUST_LEVEL.BASE] ??
                    `سطح ${directBusiness.trustLevel ?? TRUST_LEVEL.BASE}`
                  }
                />
                <p className="text-[12px] leading-5 text-muted-foreground">
                  درخواست اعتباری ثبت نشده است. نشان را از اینجا بدهید.
                </p>
              </SectionCard>
              <SectionCard
                title="تنظیم سطح اعتبار"
                description="برای فروشگاه‌های ساخته‌شده توسط ادمین هم همین دکمه‌ها نشان را فعال می‌کنند."
                icon={<BadgeCheck className="size-4" />}
              >
                <div className="grid gap-2">
                  {levelActions.map((action) => {
                    const isCurrent = (directBusiness.trustLevel ?? TRUST_LEVEL.BASE) === action.level;
                    return (
                      <Button
                        key={action.level}
                        type="button"
                        variant="outline"
                        className={cn(
                          "h-auto justify-start gap-2 px-3 py-2.5 text-right",
                          action.className,
                          isCurrent && "ring-2 ring-offset-1 ring-primary/30",
                        )}
                        disabled={setLevelMutation.isPending || isCurrent}
                        onClick={() =>
                          setLevelMutation.mutate({
                            businessId: directBusiness.businessId,
                            trustLevel: action.level,
                          })
                        }
                      >
                        {setLevelMutation.isPending ? (
                          <Loader2 className="size-4 shrink-0 animate-spin" />
                        ) : (
                          <BadgeCheck className="size-4 shrink-0" />
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-semibold">{action.label}</span>
                          <span className="block text-[10px] opacity-80">
                            {isCurrent ? "سطح فعلی" : action.hint}
                          </span>
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </SectionCard>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </section>
  );
};

/** @deprecated use AdminSupplierTrustPage */
export const AdminIdentityVerificationsPage = AdminSupplierTrustPage;

const DocumentPreview = ({ doc }: { doc: TrustDocument }) => {
  const url = resolveStorageUrl(doc.url || doc.path);
  const name = doc.originalName || doc.path.split("/").pop() || "مدرک";
  const kindLabel = doc.kind
    ? DOCUMENT_KIND_LABELS[doc.kind] ?? "سایر مدارک"
    : null;
  const isImage = Boolean(
    doc.mimeType?.startsWith("image/") ||
      /\.(png|jpe?g|webp|gif)$/i.test(name),
  );

  return (
    <a
      href={url ?? undefined}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2 rounded-xl border border-border bg-muted/30 p-2 transition hover:border-primary/30"
    >
      <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-background">
        {isImage && url ? (
          <Image src={url} alt="" fill unoptimized className="object-cover" />
        ) : (
          <FileText className="size-5 text-muted-foreground" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium">{name}</p>
        {kindLabel ? (
          <p className="mt-0.5 text-[10px] text-muted-foreground">{kindLabel}</p>
        ) : null}
        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
          <ExternalLink className="size-3" />
          باز کردن
        </p>
      </div>
    </a>
  );
};

const InfoRow = ({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) => (
  <div className="flex items-start justify-between gap-3">
    <span className="shrink-0 text-[12px] text-muted-foreground">{label}</span>
    <span
      className={cn(
        "max-w-[65%] text-left text-[13px] font-medium leading-6",
        mono && "font-mono text-[12px]",
      )}
      dir={mono ? "ltr" : undefined}
    >
      {value}
    </span>
  </div>
);
