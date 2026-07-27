"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { MessageSquareQuote } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminDetailInfo } from "@/features/admin/components/admin-detail-info.view";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import {
  AdminSelectField,
  APPROVAL_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminRowActions } from "@/features/admin/components/admin-row-actions";
import { AdminApprovalBadge } from "@/features/admin/components/admin-status-badges";
import { ConfirmDeleteDialog } from "@/features/admin/components/confirm-delete-dialog";
import { ReviewForm } from "@/features/admin/components/forms/review-form.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import { APPROVAL_STATUS_LABELS } from "@/features/admin/utils/admin-labels.utils";
import {
  ADMIN_SEARCH_DEBOUNCE_MS,
  PAGE_SIZE,
  toPersianDate,
} from "@/features/admin/utils/admin-format.utils";

const ENTITY_TYPE_OPTIONS = [
  { value: "OWNER_PRODUCT", label: "محصول" },
  { value: "CLASSIFIED", label: "آگهی" },
] as const;

const ENTITY_TYPE_LABELS: Record<string, string> = {
  OWNER_PRODUCT: "محصول",
  CLASSIFIED: "آگهی",
};

const truncate = (value: string, max = 72) =>
  value.length > max ? `${value.slice(0, max)}…` : value;

export const AdminReviewsPage = () => {
  const queryClient = useQueryClient();
  const { openEdit, mode, recordId, close } = useAdminUrlSheet();

  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("PENDING");
  const [entityTypeFilter, setEntityTypeFilter] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  const listQuery = useQuery({
    queryKey: [
      "admin",
      "reviews",
      pageIndex,
      debouncedSearch,
      approvalFilter,
      entityTypeFilter,
    ],
    queryFn: async () => {
      const response = await adminApi.list<Record<string, unknown>>("reviews", {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        approvalStatus: approvalFilter || undefined,
        entityType: entityTypeFilter || undefined,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "reviews", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<Record<string, unknown>>(
        "reviews",
        recordId!,
      );
      return response.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (recordId == null) throw new Error("شناسه نظر مشخص نیست.");
      return adminApi.update("reviews", recordId, payload);
    },
    onSuccess: async (_data, variables) => {
      const status = String(variables.approvalStatus ?? "");
      toast.success(
        status === "APPROVED"
          ? "نظر تأیید شد و در صفحه آگهی/محصول نمایش داده می‌شود."
          : status === "REJECTED"
            ? "نظر رد شد."
            : "وضعیت نظر به‌روزرسانی شد.",
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", "reviews"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (recordId == null) throw new Error("شناسه نظر مشخص نیست.");
      return adminApi.remove("reviews", recordId);
    },
    onSuccess: async () => {
      setDeleteOpen(false);
      close();
      toast.success("نظر حذف شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "reviews"] });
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
          ENTITY_TYPE_LABELS[String(row.original.entityType ?? "")] ??
          String(row.original.entityType ?? "—"),
      },
      {
        accessorKey: "entityTitle",
        header: "آگهی / محصول",
        cell: ({ row }) =>
          truncate(
            String(
              row.original.entityTitle ?? `#${row.original.entityId ?? "—"}`,
            ),
          ),
      },
      {
        accessorKey: "body",
        header: "متن نظر",
        cell: ({ row }) => truncate(String(row.original.body ?? "—")),
      },
      {
        accessorKey: "score",
        header: "امتیاز",
        cell: ({ row }) =>
          row.original.score != null
            ? `${Number(row.original.score).toLocaleString("fa-IR")}★`
            : "—",
      },
      {
        accessorKey: "authorName",
        header: "کاربر",
        cell: ({ row }) => {
          const name = String(row.original.authorName ?? "").trim();
          const phone = String(row.original.authorPhone ?? "").trim();
          if (name) return name;
          if (phone) return phone;
          return row.original.userId != null
            ? `کاربر #${row.original.userId}`
            : "—";
        },
      },
      {
        accessorKey: "approvalStatus",
        header: "وضعیت",
        cell: ({ row }) => (
          <AdminApprovalBadge
            status={String(row.original.approvalStatus ?? "")}
          />
        ),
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
          const id =
            typeof row.original.id === "number" ? row.original.id : null;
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
  const review = detailQuery.data;
  const publicHref =
    typeof review?.publicHref === "string" ? review.publicHref : null;

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="مدیریت نظرات"
        description="نظرات کاربران روی آگهی‌ها و محصولات را بررسی و تأیید کنید"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <AdminSelectField
          label="فیلتر وضعیت"
          value={approvalFilter || null}
          onChange={(value) => {
            setPageIndex(0);
            setApprovalFilter(value ?? "");
          }}
          options={[{ value: "", label: "همه" }, ...APPROVAL_OPTIONS]}
        />
        <AdminSelectField
          label="فیلتر نوع"
          value={entityTypeFilter || null}
          onChange={(value) => {
            setPageIndex(0);
            setEntityTypeFilter(value ?? "");
          }}
          options={[{ value: "", label: "همه" }, ...ENTITY_TYPE_OPTIONS]}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو در متن نظر",
            mode: "server",
            value: search,
            onChange: (value) => {
              setPageIndex(0);
              setSearch(value);
            },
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
            icon: MessageSquareQuote,
            title: "نظری یافت نشد",
            description: "هنوز نظری ثبت نشده یا فیلترها نتیجه‌ای ندارند.",
          },
        }}
      />

      <AdminDetailSheet
        title={review ? `نظر #${review.id}` : "جزئیات نظر"}
        description="مشاهده و تأیید / رد نظر کاربر"
        isLoading={detailQuery.isLoading}
        footer={
          review ? (
            <ReviewForm
              record={review}
              isPending={updateMutation.isPending}
              onSave={(body) => updateMutation.mutate(body)}
            />
          ) : undefined
        }
      >
        {review ? (
          <div className="space-y-5">
            <AdminDetailInfo
              items={[
                { label: "شناسه", value: String(review.id ?? "—") },
                {
                  label: "وضعیت",
                  value:
                    APPROVAL_STATUS_LABELS[
                      String(review.approvalStatus ?? "")
                    ] ?? String(review.approvalStatus ?? "—"),
                },
                {
                  label: "نوع",
                  value:
                    ENTITY_TYPE_LABELS[String(review.entityType ?? "")] ??
                    String(review.entityType ?? "—"),
                },
                {
                  label: "آگهی / محصول",
                  value: String(
                    review.entityTitle ?? `#${review.entityId ?? "—"}`,
                  ),
                },
                {
                  label: "امتیاز",
                  value:
                    review.score != null
                      ? `${Number(review.score).toLocaleString("fa-IR")} از ۵`
                      : "—",
                },
                {
                  label: "کاربر",
                  value:
                    String(review.authorName ?? "").trim() ||
                    String(review.authorPhone ?? "").trim() ||
                    (review.userId != null ? `کاربر #${review.userId}` : "—"),
                },
                {
                  label: "تاریخ",
                  value: toPersianDate(review.createdAt as string),
                },
                {
                  label: "لینک عمومی",
                  value: publicHref ? (
                    <Link
                      href={publicHref}
                      className="text-primary underline"
                      target="_blank"
                    >
                      مشاهده صفحه
                    </Link>
                  ) : (
                    "—"
                  ),
                },
              ]}
            />
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="mb-1 text-xs font-medium text-muted-foreground">
                متن نظر
              </p>
              <p className="whitespace-pre-wrap text-sm leading-7 text-foreground">
                {String(review.body ?? "—")}
              </p>
            </div>
          </div>
        ) : null}
      </AdminDetailSheet>

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="حذف نظر"
        description="این نظر از لیست عمومی حذف می‌شود. ادامه می‌دهید؟"
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />
    </section>
  );
};
