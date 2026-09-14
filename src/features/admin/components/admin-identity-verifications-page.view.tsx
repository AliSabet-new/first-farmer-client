"use client";

import { useEffect, useMemo, useState } from "react";
import { Image } from "@/components/app-image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Check, ExternalLink, FileText, Loader2, Shield, BadgeCheck, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { AdminApprovalBadge } from "@/features/admin/components/admin-status-badges";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE } from "@/features/admin/utils/admin-format.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import {
  labelSupplierRole,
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
  id: number;
  businessId: number;
  userId: number;
  kind?: SupplierTrustVerificationKind;
  targetLevel: number;
  targetLabel?: string | null;
  status: SupplierTrustVerificationStatus;
  rejectReason?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  businessName?: string | null;
  trustLevel?: number | null;
  userPhone?: string | null;
  userFirstName?: string | null;
  userLastName?: string | null;
  userName?: string | null;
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
  facilityNotes: "توضیح محل فعالیت",
  productionType: "نوع تولید",
  farmSizeHa: "سطح زیر کشت",
  productionCapacity: "ظرفیت تولید",
  harvestSeasons: "فصل برداشت",
  contractProduction: "امکان تولید قراردادی",
  minOrder: "حداقل مقدار سفارش",
  settlementMethod: "روش تسویه",
  supplyCapacity: "ظرفیت تأمین",
  longTermContract: "امکان قرارداد بلندمدت",
  coldCapacityTons: "ظرفیت نگهداری",
  coldStorageType: "نوع سردخانه",
  hallCount: "تعداد سالن",
  preCooling: "امکان پیش‌سرد",
  loadingCapability: "امکان بارگیری",
  sortingCapacity: "ظرفیت سورت",
  sortingLines: "تعداد خطوط سورت",
  packagingServices: "خدمات بسته‌بندی",
  packagingType: "نوع بسته‌بندی",
  activityDomain: "حوزه فعالیت",
  targetCountries: "کشورهای هدف",
  canContract: "امکان عقد قرارداد",
  commerceServices: "خدمات بازرگانی",
  minSaleQty: "حداقل مقدار فروش",
  saleCapacity: "ظرفیت فروش",
  deliveryMethod: "نحوه تحویل",
  creditSale: "امکان فروش اعتباری",
  marketName: "نام میدان",
  stallNumber: "شماره غرفه",
  dailyPurchase: "امکان خرید روزانه",
  wholesaleSale: "امکان فروش عمده",
  brokerageArea: "حوزه فعالیت",
  regions: "مناطق فعالیت",
  minDealQty: "حداقل مقدار معامله",
  plantType: "نوع کارخانه",
  plantCapacity: "ظرفیت فرآوری",
  servicesOffered: "خدمات قابل ارائه",
  exportCapacity: "ظرفیت صادرات",
  exportStandards: "استانداردهای صادراتی",
  activityDescription: "شرح فعالیت",
  specialNotes: "توضیحات تکمیلی",
  notes: "توضیحات",
};

const formatFieldValue = (value: unknown): string => {
  if (value == null || value === "") return "—";
  if (Array.isArray(value)) {
    const items = value.map((item) => String(item).trim()).filter(Boolean);
    return items.length > 0 ? items.join("، ") : "—";
  }
  if (typeof value === "object") return "—";
  return String(value);
};

const SpecialtyPayloadView = ({ payload }: { payload: Record<string, unknown> }) => {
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
    ? payload.offeredServices.filter((item): item is string => typeof item === "string")
    : [];
  const social =
    payload.social && typeof payload.social === "object"
      ? (payload.social as Record<string, unknown>)
      : null;

  const sharedEntries = Object.entries(specialtyProfile?.shared ?? {}).filter(
    ([, value]) => formatFieldValue(value) !== "—",
  );
  const roleEntries = Object.entries(specialtyProfile?.byRole ?? {});

  return (
    <div className="space-y-4">
      {identity ? (
        <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-2">
          <p className="text-sm font-semibold">احراز هویت</p>
          <InfoRow label="کد ملی" value={formatFieldValue(identity.nationalId)} />
          <InfoRow label="نام پدر" value={formatFieldValue(identity.fatherName)} />
          {identity.referralCode ? (
            <InfoRow label="کد معرف" value={formatFieldValue(identity.referralCode)} />
          ) : null}
        </div>
      ) : null}

      {sharedEntries.length > 0 ? (
        <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-2">
          <p className="text-sm font-semibold">اطلاعات کلی</p>
          {sharedEntries.map(([key, value]) => (
            <InfoRow key={key} label={FIELD_LABELS[key] ?? key} value={formatFieldValue(value)} />
          ))}
        </div>
      ) : null}

      {roleEntries.map(([role, fields]) => {
        const entries = Object.entries(fields ?? {}).filter(
          ([, value]) => formatFieldValue(value) !== "—",
        );
        if (entries.length === 0) return null;
        return (
          <div key={role} className="rounded-xl border border-border bg-muted/20 p-3 space-y-2">
            <p className="text-sm font-semibold">
              اطلاعات تخصصی {labelSupplierRole(role)}
            </p>
            {entries.map(([key, value]) => (
              <InfoRow key={key} label={FIELD_LABELS[key] ?? key} value={formatFieldValue(value)} />
            ))}
          </div>
        );
      })}

      {offeredServices.length > 0 ? (
        <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-2">
          <p className="text-sm font-semibold">خدمات</p>
          <InfoRow label="خدمات ارائه‌شده" value={offeredServices.join("، ")} />
        </div>
      ) : null}

      {social ? (
        <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-2">
          <p className="text-sm font-semibold">شبکه‌های اجتماعی</p>
          {Object.entries(social)
            .filter(([, value]) => formatFieldValue(value) !== "—")
            .map(([key, value]) => (
              <InfoRow key={key} label={key} value={formatFieldValue(value)} />
            ))}
        </div>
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
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectReasonError, setRejectReasonError] = useState<string | null>(null);
  const [shahkarResult, setShahkarResult] = useState<{
    matched: boolean;
    nationalId: string;
    mobile: string;
    checkedAt: string;
    label: string;
  } | null>(null);

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter, kindFilter]);

  const listQuery = useQuery({
    queryKey: ["admin", RESOURCE, pageIndex, debouncedSearch, statusFilter, kindFilter],
    queryFn: async () => {
      const response = await adminApi.list<AdminTrustListItem>(RESOURCE, {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
        kind: kindFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", RESOURCE, "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<SupplierTrustVerification>(RESOURCE, recordId!);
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
      return adminApi.update<SupplierTrustVerification, typeof body>(RESOURCE, recordId!, body);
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
      if (data.matched) {
        toast.success(data.label);
      } else {
        toast.error(data.label);
      }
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
      return adminApi.patch<{ id: number; trustLevel: number }, { trustLevel: number }>(
        `${RESOURCE}/business/${input.businessId}/level`,
        { trustLevel: input.trustLevel },
      );
    },
    onSuccess: async (_data, variables) => {
      toast.success(
        `سطح اعتبار به «${TRUST_LEVEL_LABELS[variables.trustLevel] ?? variables.trustLevel}» تغییر کرد`,
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const columns = useMemo<ColumnDef<AdminTrustListItem>[]>(
    () => [
      { accessorKey: "id", header: "شناسه" },
      {
        id: "business",
        header: "کسب‌وکار",
        cell: ({ row }) => row.original.businessName || `کسب‌وکار #${row.original.businessId}`,
      },
      {
        id: "user",
        header: "مالک",
        cell: ({ row }) =>
          row.original.userName ||
          [row.original.userFirstName, row.original.userLastName].filter(Boolean).join(" ") ||
          `کاربر #${row.original.userId}`,
      },
      {
        accessorKey: "kind",
        header: "نوع",
        cell: ({ row }) => (row.original.kind ? TRUST_KIND_LABELS[row.original.kind] : "—"),
      },
      {
        accessorKey: "targetLevel",
        header: "سطح هدف",
        cell: ({ row }) =>
          row.original.targetLabel ||
          TRUST_LEVEL_LABELS[row.original.targetLevel] ||
          `سطح ${row.original.targetLevel}`,
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminApprovalBadge status={row.original.status} />,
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
            ? new Date(row.original.createdAt).toLocaleDateString("fa-IR")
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
  const levelActions = [
    {
      level: TRUST_LEVEL.BASE,
      label: "بدون نشان",
      className: "border-border text-foreground hover:bg-muted",
    },
    {
      level: TRUST_LEVEL.VERIFIED,
      label: "نشان سبز",
      className: "border-emerald-300 text-emerald-900 hover:bg-emerald-50",
    },
    {
      level: TRUST_LEVEL.FEATURED,
      label: "نشان طلایی",
      className: "border-amber-300 text-amber-900 hover:bg-amber-50",
    },
  ] as const;

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="اعتبارسنجی تأمین‌کنندگان"
        description="بررسی مدارک برای نشان سبز؛ نشان طلایی (اولویت نمایش در فهرست) فقط از همین پنل توسط ادمین اختصاص داده می‌شود."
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
          value={kindFilter || null}
          onChange={(value) => setKindFilter(value ?? "")}
          options={KIND_OPTIONS}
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
            if (typeof row.id === "number") openEdit(row.id);
          },
          emptyState: {
            icon: Shield,
            title: "درخواستی یافت نشد",
            description: "درخواست اعتباری با این فیلتر نیست.",
          },
        }}
      />

      <AdminDetailSheet
        title="جزئیات درخواست اعتبار"
        description={detail?.businessName ?? (detail ? `کسب‌وکار #${detail.businessId}` : undefined)}
        isLoading={detailQuery.isLoading}
      >
        {detail ? (
          <div className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">وضعیت</span>
              <AdminApprovalBadge status={detail.status} />
            </div>
            <InfoRow
              label="نوع"
              value={detail.kind ? TRUST_KIND_LABELS[detail.kind] : "—"}
            />
            <InfoRow label="کسب‌وکار" value={detail.businessName || `کسب‌وکار #${detail.businessId}`} />
            <InfoRow label="مالک" value={detail.userName || `کاربر #${detail.userId}`} />
            <InfoRow label="تماس" value={detail.userPhone || "—"} />
            {detail.nationalId ? <InfoRow label="کد ملی" value={detail.nationalId} /> : null}

            <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">استعلام شاهکار (زحل)</p>
                  <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
                    تطابق کد ملی ثبت‌شده با شماره موبایل حساب کاربری
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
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
                  بررسی تطابق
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
                    "rounded-lg border px-3 py-2.5 text-[13px] leading-6",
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
                    {shahkarResult.matched ? "مطابقت دارد (true)" : "مطابقت ندارد (false)"}
                  </p>
                  <p className="mt-1 text-[12px] opacity-90">{shahkarResult.label}</p>
                  <p className="mt-1 font-mono text-[11px] opacity-80" dir="ltr">
                    {shahkarResult.nationalId} · {shahkarResult.mobile}
                  </p>
                </div>
              ) : null}
            </div>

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

            {payload ? <SpecialtyPayloadView payload={payload} /> : null}

            {detail.rejectReason &&
            (detail.status === "REJECTED" ||
              detail.status === "CHANGES_REQUESTED") ? (
              <div
                className={cn(
                  "rounded-xl border px-3.5 py-3 text-[13px] leading-6",
                  detail.status === "REJECTED"
                    ? "border-rose-200 bg-rose-50 text-rose-950"
                    : "border-orange-200 bg-orange-50 text-orange-950",
                )}
              >
                <p className="mb-1 text-[11px] font-bold">
                  {detail.status === "REJECTED"
                    ? "دلیل رد (نمایش داده شده به تأمین‌کننده)"
                    : "توضیح اصلاحات (نمایش داده شده به تأمین‌کننده)"}
                </p>
                <p className="whitespace-pre-wrap">{detail.rejectReason}</p>
              </div>
            ) : detail.rejectReason ? (
              <InfoRow label="آخرین توضیح ادمین" value={detail.rejectReason} />
            ) : null}

            {documents.length > 0 ? (
              <div>
                <p className="mb-2 font-medium">مدارک ({documents.length.toLocaleString("fa-IR")})</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {documents.map((doc) => (
                    <DocumentPreview key={doc.path} doc={doc} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-3 text-[13px] leading-6 text-sky-950">
                <p className="font-medium">احراز فقط با کد ملی</p>
                <p className="mt-1 text-[12px] text-sky-900/80">
                  این درخواست بدون مدرک فعالیت ارسال شده است. برای تأیید، اطلاعات
                  هویتی و پروفایل تخصصی را بررسی کنید.
                </p>
              </div>
            )}

            {detail ? (
              <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
                <div>
                  <p className="text-sm font-semibold">تنظیم سطح اعتبار (ادمین)</p>
                  <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
                    نشان سبز = تأیید مدارک. نشان طلایی = اولویت بالاتر در فهرست
                    تأمین‌کنندگان (فعلاً فقط ادمین). سطح فعلی:{" "}
                    <span className="font-semibold text-foreground">
                      {TRUST_LEVEL_LABELS[currentLevel] ?? `سطح ${currentLevel}`}
                    </span>
                  </p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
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
                          <span className="block text-[13px] font-semibold">{action.label}</span>
                          <span className="block text-[10px] opacity-80">
                            {isCurrent ? "سطح فعلی" : action.level < currentLevel ? "بازگشت" : "ارتقا"}
                          </span>
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {detail.status === "PENDING" ? (
              <div className="space-y-3 border-t pt-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="supplier-trust-reject-reason"
                    className="text-[13px] font-semibold text-foreground"
                  >
                    دلیل رد / توضیح اصلاحات{" "}
                    <span className="text-destructive">*</span>
                  </label>
                  <p className="text-[11px] leading-5 text-muted-foreground">
                    این متن در پنل تأمین‌کننده، اعلان و صفحه تکمیل احراز هویت
                    نمایش داده می‌شود.
                  </p>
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
                    <p className="text-[12px] text-destructive">{rejectReasonError}</p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-2">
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
              </div>
            ) : null}
          </div>
        ) : null}
      </AdminDetailSheet>
    </section>
  );
};

/** @deprecated use AdminSupplierTrustPage */
export const AdminIdentityVerificationsPage = AdminSupplierTrustPage;

const DocumentPreview = ({ doc }: { doc: TrustDocument }) => {
  const url = resolveStorageUrl(doc.url || doc.path);
  const name = doc.originalName || doc.path.split("/").pop() || "مدرک";
  const isImage = Boolean(
    doc.mimeType?.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(name),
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
        {doc.kind ? (
          <p className="mt-0.5 text-[10px] text-muted-foreground">{doc.kind}</p>
        ) : null}
        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
          <ExternalLink className="size-3" />
          باز کردن
        </p>
      </div>
    </a>
  );
};

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-3">
    <span className="shrink-0 text-muted-foreground">{label}</span>
    <span className="text-left font-medium">{value}</span>
  </div>
);
