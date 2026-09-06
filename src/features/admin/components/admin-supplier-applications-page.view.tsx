"use client";

import { useEffect, useMemo, useState } from "react";
import { Image } from "@/components/app-image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Building2, Check, ExternalLink, FileText, Loader2, PencilLine, Plus, X } from "lucide-react";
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
import { AdminSupplierMediaPreview } from "@/features/admin/components/admin-supplier-media-preview.view";
import { AdminProvisionSupplierForm } from "@/features/admin/components/admin-provision-supplier-form.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE } from "@/features/admin/utils/admin-format.utils";
import {
  BUSINESS_KIND_LABELS,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import type {
  SupplierApplication,
  SupplierDocument,
} from "@/features/businesses/types";
import {
  SUPPLIER_APPLICATION_STATUS_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import {
  SUPPLIER_COOPERATION_TYPE_LABELS,
  SUPPLIER_PAYMENT_TERM_LABELS,
  ALL_SUPPLIER_TRANSACTION_TYPE_LABELS,
  parseActivityScopes,
  splitActivityScopes,
  labelSupplierRole,
} from "@/features/suppliers/apply/supplier-apply.constants";
import {
  SUPPLIER_CORRECTION_SECTIONS,
  buildSupplierCorrectionReason,
} from "@/features/suppliers/apply/supplier-correction.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { asStringList } from "@/lib/as-string-list";
import { cn } from "@/lib/utils";

const labelRoles = (roles: string[]) =>
  roles.map(labelSupplierRole).join("، ");

const labelTransactionTypes = (values: string[]) =>
  parseActivityScopes(values)
    .filter((value) => value in ALL_SUPPLIER_TRANSACTION_TYPE_LABELS)
    .map((value) => ALL_SUPPLIER_TRANSACTION_TYPE_LABELS[value] ?? value)
    .join("، ");

const labelCooperationTypes = (values: string[]) =>
  parseActivityScopes(values)
    .filter((value) => value in SUPPLIER_COOPERATION_TYPE_LABELS)
    .map((value) => SUPPLIER_COOPERATION_TYPE_LABELS[value] ?? value)
    .join("، ");

const labelPaymentTerms = (values: string[]) =>
  parseActivityScopes(values)
    .filter((value) => value in SUPPLIER_PAYMENT_TERM_LABELS)
    .map((value) => SUPPLIER_PAYMENT_TERM_LABELS[value] ?? value)
    .join("، ");

const asKindPayload = (value: unknown): Record<string, unknown> | null => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }
  return null;
};

const resolveScopeGroups = (detail?: SupplierApplication | null) => {
  const payload = asKindPayload(detail?.kindPayload);
  const split = splitActivityScopes(
    parseActivityScopes([
      ...asStringList(detail?.transactionTypes ?? payload?.transactionTypes),
      ...asStringList(detail?.cooperationTypes ?? payload?.cooperationTypes),
      ...asStringList(detail?.paymentTerms ?? payload?.paymentTerms),
      ...asStringList(detail?.activityScopes),
    ]),
  );

  return split;
};

const STATUS_OPTIONS = [
  { value: "", label: "همه" },
  ...Object.entries(SUPPLIER_APPLICATION_STATUS_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

const PAGE_COPY: Record<BusinessKind, { title: string; description: string; empty: string }> = {
  PRODUCT: {
    title: "عضویت تأمین‌کننده محصول",
    description: "بررسی و تأیید درخواست عضویت تأمین عمده محصول",
    empty: "درخواست عضویت محصولی با این فیلتر نیست.",
  },
  INPUTS: {
    title: "عضویت تأمین‌کننده نهاده",
    description: "بررسی و تأیید درخواست عضویت تأمین نهاده",
    empty: "درخواست عضویت نهاده‌ای با این فیلتر نیست.",
  },
  EQUIPMENT: {
    title: "عضویت تأمین‌کننده تجهیزات",
    description: "بررسی و تأیید درخواست عضویت تأمین تجهیزات و ماشین‌آلات",
    empty: "درخواست عضویت تجهیزاتی با این فیلتر نیست.",
  },
};

type AdminSupplierApplicationsPageProps = {
  kind: BusinessKind;
};

export const AdminSupplierApplicationsPage = ({
  kind,
}: AdminSupplierApplicationsPageProps) => {
  const queryClient = useQueryClient();
  const { openEdit, openCreate, mode, recordId, close } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const [rejectReason, setRejectReason] = useState("");
  const [correctionSections, setCorrectionSections] = useState<string[]>([]);
  const copy = PAGE_COPY[kind];

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter, kind]);

  useEffect(() => {
    setRejectReason("");
    setCorrectionSections([]);
  }, [recordId]);

  const listQuery = useQuery({
    queryKey: [
      "admin",
      "supplier-applications",
      kind,
      pageIndex,
      debouncedSearch,
      statusFilter,
    ],
    queryFn: async () => {
      const response = await adminApi.list<SupplierApplication>("business-applications", {
        page: pageIndex,
        limit: PAGE_SIZE,
        status: statusFilter || undefined,
        kind,
        search: debouncedSearch || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "supplier-applications", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<SupplierApplication>("business-applications", recordId!);
      return response.data;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (body: {
      status: "APPROVED" | "REJECTED" | "CHANGES_REQUESTED";
      rejectReason?: string;
    }) => {
      return adminApi.post<SupplierApplication, { action: string; reason?: string }>(
        `business-applications/${recordId}/review`,
        {
          action:
            body.status === "APPROVED"
              ? "APPROVE"
              : body.status === "REJECTED"
                ? "REJECT"
                : "CHANGES_REQUESTED",
          reason: body.rejectReason,
        },
      );
    },
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.status === "APPROVED"
          ? "درخواست تأیید و کسب‌وکار ایجاد شد"
          : variables.status === "CHANGES_REQUESTED"
            ? "درخواست اصلاح برای متقاضی ارسال شد"
            : "درخواست رد شد",
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", "supplier-applications"] });
      close();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const toggleCorrectionSection = (id: string) => {
    setCorrectionSections((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const submitReview = (status: "APPROVED" | "REJECTED" | "CHANGES_REQUESTED") => {
    if (status === "APPROVED") {
      reviewMutation.mutate({ status: "APPROVED" });
      return;
    }

    const note = rejectReason.trim();
    if (status === "CHANGES_REQUESTED") {
      if (correctionSections.length === 0) {
        toast.error("حداقل یک بخش نیازمند اصلاح را انتخاب کنید");
        return;
      }
      if (note.length < 3) {
        toast.error("توضیح اصلاحات را برای متقاضی بنویسید");
        return;
      }
      reviewMutation.mutate({
        status,
        rejectReason: buildSupplierCorrectionReason(correctionSections, note),
      });
      return;
    }

    if (note.length < 3) {
      toast.error("دلیل رد درخواست را بنویسید");
      return;
    }
    reviewMutation.mutate({ status, rejectReason: note });
  };

  const columns = useMemo<ColumnDef<SupplierApplication>[]>(
    () => [
      { accessorKey: "id", header: "شناسه" },
      { accessorKey: "displayName", header: "متقاضی" },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminApprovalBadge status={row.original.status} />,
      },
      { accessorKey: "contactPhone", header: "تماس" },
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
  const kindPayload = asKindPayload(detail?.kindPayload);
  const interestTags = asStringList(
    detail?.interestTags ?? kindPayload?.interestTags,
  );
  const supplierRoles = asStringList(
    detail?.supplierRoles ?? kindPayload?.roles,
  );
  const documents = Array.isArray(detail?.documents) ? detail.documents : [];

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title={copy.title}
        description={copy.description}
        action={
          <Button type="button" onClick={openCreate}>
            <Plus className="size-4" />
            ثبت با شماره
          </Button>
        }
      />

      <div className="max-w-sm">
        <AdminSelectField
          label="فیلتر وضعیت"
          value={statusFilter || null}
          onChange={(value) => setStatusFilter(value ?? "")}
          options={STATUS_OPTIONS}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو در نام یا تماس",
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
            icon: Building2,
            title: "درخواستی یافت نشد",
            description: copy.empty,
          },
        }}
      />

      <AdminDetailSheet
        title={
          mode === "create"
            ? `ثبت ${BUSINESS_KIND_LABELS[kind]}`
            : `جزئیات — ${BUSINESS_KIND_LABELS[kind]}`
        }
        className={mode === "create" ? "sm:max-w-3xl" : undefined}
        description={
          mode === "create"
            ? "همان جزئیات درخواست کاربر: معرفی، فعالیت، شبکه‌های اجتماعی، لوگو، گالری و ویدیو"
            : detail?.displayName
        }
        isLoading={mode === "edit" && detailQuery.isLoading}
        footer={
          mode === "edit" && detail?.status === "PENDING" ? (
            <div className="space-y-3" dir="rtl">
              <div>
                <p className="mb-2 text-[12px] font-semibold text-foreground">
                  بخش‌های نیازمند اصلاح
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUPPLIER_CORRECTION_SECTIONS.map((section) => {
                    const selected = correctionSections.includes(section.id);
                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => toggleCorrectionSection(section.id)}
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 transition",
                          selected
                            ? "bg-orange-500/10 text-orange-800 ring-orange-500/25"
                            : "bg-muted/40 text-muted-foreground ring-border hover:bg-muted",
                        )}
                      >
                        {section.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <Textarea
                placeholder="توضیح اصلاحات برای متقاضی، یا دلیل رد کامل درخواست…"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
              />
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
                تأیید و ایجاد کسب‌وکار
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="border-orange-200 bg-orange-50 text-orange-900 hover:bg-orange-100 hover:text-orange-950"
                  onClick={() => submitReview("CHANGES_REQUESTED")}
                  disabled={reviewMutation.isPending}
                >
                  <PencilLine className="size-4" />
                  نیاز به اصلاح
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => submitReview("REJECTED")}
                  disabled={reviewMutation.isPending}
                >
                  <X className="size-4" />
                  رد کامل
                </Button>
              </div>
            </div>
          ) : null
        }
      >
        {mode === "create" ? (
          <AdminProvisionSupplierForm
            kind={kind}
            onSuccess={async () => {
              await queryClient.invalidateQueries({ queryKey: ["admin", "supplier-applications"] });
              close();
            }}
          />
        ) : detail ? (
          <div className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">وضعیت</span>
              <AdminApprovalBadge status={detail.status} />
            </div>
            <InfoRow label="متقاضی" value={detail.displayName} />
            <InfoRow
              label="نوع خدمت"
              value={
                detail.kind === "SERVICE"
                  ? "خدمات‌دهنده"
                  : BUSINESS_KIND_LABELS[
                      (detail.kind ?? kind) as BusinessKind
                    ]
              }
            />
            <InfoRow label="تماس" value={detail.contactPhone} />
            {detail.contactEmail ? <InfoRow label="ایمیل" value={detail.contactEmail} /> : null}
            <InfoRow
              label="موقعیت"
              value={[detail.cityName, detail.provinceName].filter(Boolean).join("، ") || "—"}
            />
            {detail.addressLine ? <InfoRow label="آدرس" value={detail.addressLine} /> : null}
            {detail.description ? <p className="text-muted-foreground">{detail.description}</p> : null}
            {detail.coverageNotes ? <InfoRow label="پوشش" value={detail.coverageNotes} /> : null}
            {detail.coverageNotes ? <InfoRow label="پوشش" value={detail.coverageNotes} /> : null}
            {supplierRoles.length > 0 ? (
              <InfoRow label="زمینه فعالیت" value={labelRoles(supplierRoles)} />
            ) : null}
            {(() => {
              const scopes = resolveScopeGroups(detail);
              return (
                <>
                  {scopes.transactionTypes.length > 0 ? (
                    <InfoRow
                      label="نوع معامله"
                      value={labelTransactionTypes(scopes.transactionTypes)}
                    />
                  ) : null}
                  {scopes.cooperationTypes.length > 0 ? (
                    <InfoRow
                      label="نوع همکاری"
                      value={labelCooperationTypes(scopes.cooperationTypes)}
                    />
                  ) : null}
                  {scopes.paymentTerms.length > 0 ? (
                    <InfoRow
                      label="شرایط پرداخت"
                      value={labelPaymentTerms(scopes.paymentTerms)}
                    />
                  ) : null}
                </>
              );
            })()}
            {detail.whatsappPhone ? <InfoRow label="واتساپ" value={detail.whatsappPhone} /> : null}
            {(detail.yearsOfExperience ?? kindPayload?.yearsOfExperience) != null ? (
              <InfoRow
                label="سابقه"
                value={`${detail.yearsOfExperience ?? kindPayload?.yearsOfExperience} سال`}
              />
            ) : null}
            {detail.websiteUrl ? <InfoRow label="وب‌سایت" value={detail.websiteUrl} /> : null}
            {detail.instagramUrl ? <InfoRow label="اینستاگرام" value={detail.instagramUrl} /> : null}
            {detail.telegramUrl ? <InfoRow label="تلگرام" value={detail.telegramUrl} /> : null}
            {interestTags.length > 0 ? (
              <div className="space-y-2">
                <p className="text-muted-foreground">محصولات تخصصی قابل تامین</p>
                <div className="flex flex-wrap gap-1.5">
                  {interestTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-500/15"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
            {detail.businessProfileId ? (
              <InfoRow label="کسب‌وکار" value={`#${detail.businessProfileId}`} />
            ) : null}
            {detail.rejectReason ? (
              <div className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2.5 text-[12px] text-orange-950">
                <p className="font-semibold">یادداشت قبلی ادمین</p>
                <p className="mt-1 whitespace-pre-wrap opacity-90">{detail.rejectReason}</p>
              </div>
            ) : null}

            <AdminSupplierMediaPreview
              logoPath={detail.media?.logoUrl ?? detail.logoPath}
              coverPath={detail.media?.coverUrl ?? detail.coverPath}
              gallery={detail.media?.gallery}
              galleryPaths={detail.galleryPaths}
              video={detail.media?.video ?? detail.video}
              title="رسانه درخواست"
            />

            {documents.length > 0 ? (
              <div>
                <p className="mb-2 font-medium">مدارک ({documents.length})</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {documents.map((doc) => (
                    <DocumentPreview key={doc.path} doc={doc} />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </AdminDetailSheet>
    </section>
  );
};

const DocumentPreview = ({ doc }: { doc: SupplierDocument }) => {
  const url = resolveStorageUrl(doc.url || doc.path);
  const name = doc.originalName || doc.path.split("/").pop() || "مدرک";
  const isImage = Boolean(doc.mimeType?.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(name));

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
