"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { parseAsString, useQueryState } from "nuqs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { Flag } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminDetailInfo } from "@/features/admin/components/admin-detail-info.view";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import {
  AdminSelectField,
  REPORT_ENTITY_TYPE_OPTIONS,
  REPORT_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminRowActions } from "@/features/admin/components/admin-row-actions";
import { AdminEntityBadge } from "@/features/admin/components/admin-status-badges";
import { ConfirmDeleteDialog } from "@/features/admin/components/confirm-delete-dialog";
import { ReportForm } from "@/features/admin/components/forms/report-form.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  APPROVAL_STATUS_LABELS,
  CONTENT_STATUS_LABELS,
  ENTITY_STATUS_LABELS,
  REPORT_ENTITY_TYPE_LABELS,
  REPORT_STATUS_LABELS,
} from "@/features/admin/utils/admin-labels.utils";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";

type ReportEntityLink = {
  href?: string | null;
  label?: string | null;
};

type ReportEntitySummary = {
  title?: string | null;
  status?: string | null;
  subtitle?: string | null;
  href?: string | null;
  adminHref?: string | null;
  links?: ReportEntityLink[] | null;
  missing?: boolean;
};

type ReportPersonSummary = {
  userId: number;
  name?: string | null;
  phone?: string | null;
  role?: string | null;
  href?: string | null;
};

const truncate = (value: string, max = 72) =>
  value.length > max ? `${value.slice(0, max)}…` : value;

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const localizeEntityStatus = (status: string | null | undefined) => {
  if (!status) return "—";
  return (
    ENTITY_STATUS_LABELS[status] ??
    APPROVAL_STATUS_LABELS[status] ??
    CONTENT_STATUS_LABELS[status] ??
    REPORT_STATUS_LABELS[status] ??
    status
  );
};

const buildEntityHref = (entityType: string, entityId: number) => {
  if (entityType === "CLASSIFIED") {
    return [{ href: `/ads/${entityId}`, label: "مشاهده آگهی" }];
  }
  if (entityType === "OWNER_PRODUCT") {
    return [{ href: `/products/${entityId}`, label: "مشاهده محصول" }];
  }
  if (entityType === "LISTING") {
    return [
      { href: `/ads/${entityId}`, label: "مشاهده آگهی (احتمالی)" },
      { href: `/products/${entityId}`, label: "مشاهده محصول (احتمالی)" },
    ];
  }
  if (entityType === "USER") {
    return [{ href: `/users/${entityId}`, label: "مشاهده کاربر" }];
  }
  if (entityType === "ARTICLE") {
    return [{ href: `/blog/${entityId}`, label: "مشاهده مقاله" }];
  }
  if (entityType === "BUSINESS") {
    return [{ href: `/admin/businesses?detail=${entityId}`, label: "تأمین‌کنندگان (ادمین)" }];
  }
  if (entityType === "SERVICE_PROFILE") {
    return [{ href: `/admin/service-profiles?detail=${entityId}`, label: "خدمات‌دهندگان (ادمین)" }];
  }
  if (entityType === "PRODUCT_SUPPLY_REQUEST") {
    return [
      { href: `/profile/requests/${entityId}`, label: "مشاهده درخواست" },
      { href: `/admin/marketplace-requests?detail=${entityId}`, label: "درخواست‌های تأمین (ادمین)" },
    ];
  }
  if (entityType === "INPUTS_SUPPLY_REQUEST") {
    return [
      { href: `/profile/requests/${entityId}?stack=INPUTS`, label: "مشاهده درخواست" },
      {
        href: `/admin/inputs-marketplace-requests?detail=${entityId}`,
        label: "درخواست‌های نهاده (ادمین)",
      },
    ];
  }
  if (entityType === "EQUIPMENT_SUPPLY_REQUEST") {
    return [
      { href: `/profile/requests/${entityId}?stack=EQUIPMENT`, label: "مشاهده درخواست" },
      {
        href: `/admin/equipment-marketplace-requests?detail=${entityId}`,
        label: "درخواست‌های تجهیزات (ادمین)",
      },
    ];
  }
  if (entityType === "SERVICE_REQUEST") {
    return [
      { href: `/services/jobs/${entityId}`, label: "مشاهده درخواست خدمت" },
      { href: `/admin/service-requests?detail=${entityId}`, label: "درخواست‌های خدمت (ادمین)" },
    ];
  }
  return null;
};

export const AdminReportsPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, mode, recordId, close } = useAdminUrlSheet();

  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useQueryState(
    "status",
    parseAsString.withDefault("").withOptions({ clearOnDefault: true }),
  );
  const [entityTypeFilter, setEntityTypeFilter] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, statusFilter, entityTypeFilter]);

  const listQuery = useQuery({
    queryKey: ["admin", "reports", pageIndex, debouncedSearch, statusFilter, entityTypeFilter],
    queryFn: async () => {
      const response = await adminApi.list<Record<string, unknown>>("reports", {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
        entityType: entityTypeFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "reports", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<Record<string, unknown>>("reports", recordId!);
      return response.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (recordId == null) throw new Error("شناسه گزارش مشخص نیست.");
      return adminApi.update("reports", recordId, payload);
    },
    onSuccess: async () => {
      toast.success("وضعیت گزارش به‌روزرسانی شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "reports"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (recordId == null) throw new Error("شناسه گزارش مشخص نیست.");
      return adminApi.remove("reports", recordId);
    },
    onSuccess: async () => {
      setDeleteOpen(false);
      close();
      toast.success("گزارش حذف شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "reports"] });
    },
  });

  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () => [
      {
        accessorKey: "id",
        header: "شناسه",
        cell: ({ row }) => row.original.id ?? "—",
      },
      {
        accessorKey: "entityType",
        header: "نوع",
        cell: ({ row }) =>
          REPORT_ENTITY_TYPE_LABELS[String(row.original.entityType ?? "")] ??
          String(row.original.entityType ?? "—"),
      },
      {
        accessorKey: "entityId",
        header: "موجودیت",
        cell: ({ row }) => {
          const type = String(row.original.entityType ?? "");
          const id = String(row.original.entityId ?? "—");
          const typeLabel = REPORT_ENTITY_TYPE_LABELS[type] ?? type;
          const title = String(row.original.entityTitle ?? "").trim();
          const missing = row.original.entityMissing === true;
          return (
            <div className="min-w-0 space-y-0.5">
              <div className="truncate text-xs font-medium">
                {missing ? "یافت نشد" : title || typeLabel}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {typeLabel}{" "}
                <span dir="ltr" className="font-mono">
                  #{id}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "description",
        header: "شرح گزارش",
        cell: ({ row }) => truncate(String(row.original.description ?? "—")),
      },
      {
        accessorKey: "reporterName",
        header: "گزارش‌دهنده",
        cell: ({ row }) => {
          const name = String(row.original.reporterName ?? "").trim();
          const phone = String(row.original.reporterPhone ?? "").trim();
          if (name) return name;
          if (phone) return phone;
          return row.original.reporterUserId != null ? `کاربر #${row.original.reporterUserId}` : "—";
        },
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminEntityBadge status={String(row.original.status ?? "")} />,
      },
      {
        accessorKey: "createdAt",
        header: "تاریخ",
        cell: ({ row }) => toPersianDate(row.original.createdAt as string),
      },
      {
        id: "actions",
        header: "عملیات",
        cell: ({ row }) => {
          const id = typeof row.original.id === "number" ? row.original.id : null;
          return (
            <AdminRowActions
              onEdit={id != null ? () => openEdit(id) : undefined}
              onDelete={
                id != null
                  ? () => {
                      openEdit(id);
                      setDeleteOpen(true);
                    }
                  : undefined
              }
            />
          );
        },
      },
    ],
    [openEdit],
  );

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;
  const report = detailQuery.data;
  const entityType = String(report?.entityType ?? "");
  const entityId = Number(report?.entityId ?? 0);
  const entitySummary = (asRecord(report?.reportedEntity) ??
    asRecord(report?.entity)) as ReportEntitySummary | null;
  const reportedPerson = asRecord(report?.reportedPerson) as ReportPersonSummary | null;
  const fallbackLinks =
    Number.isFinite(entityId) && entityId > 0 ? buildEntityHref(entityType, entityId) : null;
  const summaryLinks = Array.isArray(entitySummary?.links)
    ? entitySummary.links
        .map((link) => {
          const href = String(link?.href ?? "").trim();
          const label = String(link?.label ?? "").trim();
          if (!href || !label) return null;
          return { href, label };
        })
        .filter((link): link is { href: string; label: string } => Boolean(link))
    : [];
  const entityLinks =
    summaryLinks.length > 0
      ? summaryLinks
      : [
          ...(entitySummary?.href
            ? [{ href: String(entitySummary.href), label: "مشاهده موجودیت" }]
            : []),
          ...(entitySummary?.adminHref
            ? [{ href: String(entitySummary.adminHref), label: "صفحه ادمین" }]
            : []),
          ...(!entitySummary?.href && !entitySummary?.adminHref && fallbackLinks
            ? fallbackLinks
            : []),
        ];

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="مدیریت گزارش‌ها"
        description="بررسی گزارش‌های تخلف کاربران و تعیین وضعیت پیگیری"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <AdminSelectField
          label="فیلتر وضعیت"
          value={statusFilter || null}
          onChange={(value) => setStatusFilter(value ?? "")}
          options={[{ value: "", label: "همه" }, ...REPORT_STATUS_OPTIONS]}
        />
        <AdminSelectField
          label="فیلتر نوع موجودیت"
          value={entityTypeFilter || null}
          onChange={(value) => setEntityTypeFilter(value ?? "")}
          options={[{ value: "", label: "همه" }, ...REPORT_ENTITY_TYPE_OPTIONS]}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو در شرح گزارش",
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
            icon: Flag,
            title: "گزارشی یافت نشد",
            description: "هنوز گزارشی ثبت نشده یا فیلترها نتیجه‌ای ندارند.",
          },
        }}
      />

      <AdminDetailSheet
        title={report ? `گزارش #${report.id}` : "جزئیات گزارش"}
        description="مشاهده جزئیات و به‌روزرسانی وضعیت"
        isLoading={detailQuery.isLoading}
        footer={
          report ? (
            <ReportForm
              record={report}
              isPending={updateMutation.isPending}
              onSave={(body) => updateMutation.mutate(body)}
            />
          ) : undefined
        }
      >
        {report ? (
          <div className="space-y-5">
            <AdminDetailInfo
              items={[
                { label: "شناسه", value: String(report.id ?? "—") },
                {
                  label: "وضعیت",
                  value:
                    REPORT_STATUS_LABELS[String(report.status ?? "")] ?? String(report.status ?? "—"),
                },
                {
                  label: "نوع موجودیت",
                  value:
                    REPORT_ENTITY_TYPE_LABELS[String(report.entityType ?? "")] ??
                    String(report.entityType ?? "—"),
                },
                {
                  label: "شناسه موجودیت",
                  value: (
                    <span dir="ltr" className="font-mono text-xs">
                      #{String(report.entityId ?? "—")}
                    </span>
                  ),
                },
                { label: "تاریخ ثبت", value: toPersianDate(report.createdAt as string) },
              ]}
            />

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">موجودیت گزارش‌شده</h3>
              {entitySummary?.missing ? (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                  این مورد دیگر در سیستم یافت نشد (حذف‌شده یا نامعتبر).
                </p>
              ) : (
                <AdminDetailInfo
                  items={[
                    {
                      label: "عنوان",
                      value: String(entitySummary?.title ?? "").trim() || `مورد #${entityId || "—"}`,
                    },
                    {
                      label: "وضعیت موجودیت",
                      value: localizeEntityStatus(
                        entitySummary?.status ? String(entitySummary.status) : null,
                      ),
                    },
                    {
                      label: "جزئیات",
                      value: entitySummary?.subtitle ? String(entitySummary.subtitle) : "—",
                    },
                  ]}
                />
              )}
              {entityLinks.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {entityLinks.map((link) => (
                    <Link
                      key={`${link.href}-${link.label}`}
                      href={link.href}
                      target="_blank"
                      className="rounded-lg border px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">شخص گزارش‌شده</h3>
              {reportedPerson ? (
                <>
                  <AdminDetailInfo
                    items={[
                      {
                        label: "نقش",
                        value: reportedPerson.role ? String(reportedPerson.role) : "—",
                      },
                      {
                        label: "نام",
                        value:
                          String(reportedPerson.name ?? "").trim() ||
                          `کاربر #${reportedPerson.userId}`,
                      },
                      {
                        label: "تلفن",
                        value: reportedPerson.phone ? String(reportedPerson.phone) : "—",
                      },
                      {
                        label: "شناسه کاربر",
                        value: (
                          <span dir="ltr" className="font-mono text-xs">
                            #{reportedPerson.userId}
                          </span>
                        ),
                      },
                    ]}
                  />
                  {reportedPerson.href ? (
                    <Link
                      href={String(reportedPerson.href)}
                      target="_blank"
                      className="inline-flex rounded-lg border px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5"
                    >
                      مشاهده پروفایل
                    </Link>
                  ) : null}
                </>
              ) : (
                <p className="rounded-xl border bg-muted/20 px-3 py-2 text-sm text-muted-foreground">
                  شخص مرتبط با این گزارش مشخص نیست.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">گزارش‌دهنده</h3>
              <AdminDetailInfo
                items={[
                  {
                    label: "نام",
                    value:
                      String(report.reporterName ?? "").trim() ||
                      (report.reporterUserId != null ? `کاربر #${report.reporterUserId}` : "—"),
                  },
                  {
                    label: "تلفن",
                    value: report.reporterPhone != null ? String(report.reporterPhone) : "—",
                  },
                  {
                    label: "شناسه کاربر",
                    value:
                      report.reporterUserId != null ? (
                        <span dir="ltr" className="font-mono text-xs">
                          #{String(report.reporterUserId)}
                        </span>
                      ) : (
                        "—"
                      ),
                  },
                ]}
              />
              {report.reporterUserId != null ? (
                <Link
                  href={`/users/${report.reporterUserId}`}
                  target="_blank"
                  className="inline-flex rounded-lg border px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5"
                >
                  مشاهده گزارش‌دهنده
                </Link>
              ) : null}
            </div>

            <div className="rounded-xl border bg-muted/20 p-4">
              <h3 className="text-sm font-medium text-foreground">شرح گزارش</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                {String(report.description ?? "—")}
              </p>
            </div>
          </div>
        ) : null}
      </AdminDetailSheet>

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        isPending={deleteMutation.isPending}
        title="حذف گزارش"
        description="آیا از حذف این گزارش مطمئن هستید؟"
        onConfirm={() => deleteMutation.mutate()}
      />
    </section>
  );
};
