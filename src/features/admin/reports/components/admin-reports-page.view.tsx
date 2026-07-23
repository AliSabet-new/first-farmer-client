"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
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
  REPORT_ENTITY_TYPE_LABELS,
  REPORT_STATUS_LABELS,
} from "@/features/admin/utils/admin-labels.utils";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";

const truncate = (value: string, max = 72) =>
  value.length > max ? `${value.slice(0, max)}…` : value;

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
    return [{ href: `/articles/${entityId}`, label: "مشاهده مقاله" }];
  }
  return null;
};

export const AdminReportsPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, mode, recordId, close } = useAdminUrlSheet();

  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [entityTypeFilter, setEntityTypeFilter] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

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
          return (
            <span className="text-xs">
              <span className="font-medium">{typeLabel}</span>{" "}
              <span dir="ltr" className="font-mono text-muted-foreground">
                #{id}
              </span>
            </span>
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
  const entityLinks = Number.isFinite(entityId) && entityId > 0 ? buildEntityHref(entityType, entityId) : null;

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
                {
                  label: "گزارش‌دهنده",
                  value:
                    String(report.reporterName ?? "").trim() ||
                    String(report.reporterPhone ?? "").trim() ||
                    (report.reporterUserId != null ? `کاربر #${report.reporterUserId}` : "—"),
                },
                {
                  label: "تلفن گزارش‌دهنده",
                  value: report.reporterPhone != null ? String(report.reporterPhone) : "—",
                },
                { label: "تاریخ ثبت", value: toPersianDate(report.createdAt as string) },
              ]}
            />

            {entityLinks ? (
              <div className="flex flex-wrap gap-2">
                {entityLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    className="rounded-lg border px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ) : null}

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
