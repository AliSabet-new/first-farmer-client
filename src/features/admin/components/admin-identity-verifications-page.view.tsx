"use client";

import { useEffect, useMemo, useState } from "react";
import { Image } from "@/components/app-image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Check, ExternalLink, FileText, Loader2, Shield, X } from "lucide-react";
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
  SUPPLIER_TRUST_STATUS_LABELS,
  TRUST_KIND_LABELS,
  TRUST_LEVEL_LABELS,
  type SupplierTrustVerification,
  type SupplierTrustVerificationKind,
  type SupplierTrustVerificationStatus,
  type TrustDocument,
} from "@/features/trust/trust.types";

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

export const AdminSupplierTrustPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, mode, recordId, close } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [kindFilter, setKindFilter] = useState("");
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const [rejectReason, setRejectReason] = useState("");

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
        cell: ({ row }) =>
          row.original.kind
            ? TRUST_KIND_LABELS[row.original.kind]
            : "—",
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

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="اعتبارسنجی تأمین‌کنندگان"
        description="بررسی تکمیل پروفایل تخصصی (سبز)، احراز هویت پیشرفته (آبی) و ارزیابی منتخب (طلایی)"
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
            {detail.kind === "IDENTITY" || detail.nationalId ? (
              <InfoRow label="کد ملی" value={detail.nationalId || "—"} />
            ) : null}
            {detail.payload &&
            typeof detail.payload === "object" &&
            detail.payload.identity &&
            typeof detail.payload.identity === "object" ? (
              <>
                {"fatherName" in (detail.payload.identity as object) ? (
                  <InfoRow
                    label="نام پدر"
                    value={String((detail.payload.identity as { fatherName?: string }).fatherName || "—")}
                  />
                ) : null}
                {"referralCode" in (detail.payload.identity as object) &&
                (detail.payload.identity as { referralCode?: string | null }).referralCode ? (
                  <InfoRow
                    label="کد معرف"
                    value={String((detail.payload.identity as { referralCode?: string }).referralCode)}
                  />
                ) : null}
              </>
            ) : null}
            <InfoRow
              label="سطح فعلی"
              value={
                TRUST_LEVEL_LABELS[detail.currentTrustLevel ?? 1] ??
                `سطح ${detail.currentTrustLevel ?? 1}`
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
            {detail.payload && typeof detail.payload === "object" ? (
              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <p className="mb-2 font-medium">اطلاعات ارسالی</p>
                <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words text-[11px] leading-5 text-muted-foreground" dir="rtl">
                  {JSON.stringify(detail.payload, null, 2)}
                </pre>
              </div>
            ) : null}
            {detail.rejectReason ? (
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
            ) : null}

            {detail.status === "PENDING" ? (
              <div className="space-y-3 border-t pt-4">
                <Textarea
                  placeholder="دلیل رد یا توضیح اصلاحات"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={2}
                />
                <div className="flex flex-col gap-2">
                  <Button
                    className="w-full"
                    onClick={() => reviewMutation.mutate({ status: "APPROVED" })}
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
                      onClick={() =>
                        reviewMutation.mutate({
                          status: "CHANGES_REQUESTED",
                          rejectReason: rejectReason || "لطفاً اطلاعات را اصلاح کنید",
                        })
                      }
                      disabled={reviewMutation.isPending}
                    >
                      درخواست اصلاح
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={() =>
                        reviewMutation.mutate({
                          status: "REJECTED",
                          rejectReason: rejectReason || "درخواست رد شد",
                        })
                      }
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
    <span className="text-muted-foreground">{label}</span>
    <span className="text-left font-medium">{value}</span>
  </div>
);
