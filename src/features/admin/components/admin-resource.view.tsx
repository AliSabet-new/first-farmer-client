"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { useDebounce } from "@/hooks/use-debounce";
import { apiForm } from "@/lib/api-client";
import { adminApi } from "@/features/admin/api/admin.api";
import { adminContentTagsQueryKey } from "@/features/admin/api/use-admin-content-tags.api";
import { AdminAddButton } from "@/features/admin/components/admin-add-button";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminRowActions } from "@/features/admin/components/admin-row-actions";
import { ConfirmDeleteDialog } from "@/features/admin/components/confirm-delete-dialog";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE } from "@/features/admin/utils/admin-format.utils";

type AdminResourceViewProps<T extends Record<string, unknown>> = {
  title: string;
  description: string;
  resourcePath: string;
  idField?: "id" | "publicId";
  columns: ColumnDef<T>[];
  detailTitle: string;
  createLabel?: string;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  canOpenDetail?: boolean;
  detailDescription?: string;
  listParams?: Record<string, string | number | boolean | undefined>;
  deleteParams?: Record<string, string | number | boolean | undefined>;
  filters?: React.ReactNode;
  renderDetailInfo?: (record: T) => React.ReactNode;
  toFormData?: (body: Record<string, unknown>) => FormData;
  renderForm: (args: {
    mode: "create" | "edit";
    record?: T;
    isPending: boolean;
    onSave: (body: Record<string, unknown>) => void;
  }) => React.ReactNode;
};

export const AdminResourceView = <T extends Record<string, unknown>>({
  title,
  description,
  resourcePath,
  idField = "id",
  columns,
  detailTitle,
  createLabel = "افزودن",
  canCreate = false,
  canEdit = true,
  canDelete = true,
  canOpenDetail = true,
  detailDescription,
  listParams = {},
  deleteParams = {},
  filters,
  renderDetailInfo,
  toFormData,
  renderForm,
}: AdminResourceViewProps<T>) => {
  const queryClient = useQueryClient();
  const { mode, recordId, openCreate, openEdit, close } = useAdminUrlSheet();

  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | string | null>(null);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  const queryKey = useMemo(
    () => ["admin", resourcePath, pageIndex, debouncedSearch, listParams] as const,
    [resourcePath, pageIndex, debouncedSearch, listParams],
  );

  const listQuery = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await adminApi.list<T>(resourcePath, {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        ...listParams,
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", resourcePath, "detail", recordId],
    enabled: canOpenDetail && mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<T>(resourcePath, recordId!);
      return response.data;
    },
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath] });
    if (resourcePath === "tags") {
      await queryClient.invalidateQueries({ queryKey: adminContentTagsQueryKey });
      await queryClient.invalidateQueries({ queryKey: ["blog", "tags"] });
    }
  };

  const createMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      if (toFormData) {
        return apiForm.post(`/admin/${resourcePath}`, { body: toFormData(body) });
      }
      const response = await adminApi.create<T, Record<string, unknown>>(
        resourcePath,
        body,
      );
      return response.data;
    },
    onSuccess: async () => {
      toast.success("رکورد جدید ایجاد شد.");
      close();
      await refresh();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "خطا در ایجاد رکورد");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      if (recordId == null) throw new Error("شناسه رکورد مشخص نیست.");
      if (toFormData) {
        return apiForm.patch(`/admin/${resourcePath}/${recordId}`, {
          body: toFormData(body),
        });
      }
      const response = await adminApi.update<T, Record<string, unknown>>(resourcePath, recordId, body);
      return response.data;
    },
    onSuccess: async () => {
      toast.success("رکورد با موفقیت به‌روزرسانی شد.");
      close();
      await refresh();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "خطا در به‌روزرسانی");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const targetId = deleteId ?? recordId;
      if (targetId == null) throw new Error("شناسه رکورد مشخص نیست.");
      await adminApi.remove(resourcePath, targetId, deleteParams);
    },
    onSuccess: async () => {
      toast.success("رکورد حذف شد.");
      setDeleteId(null);
      setDeleteOpen(false);
      close();
      await refresh();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "خطا در حذف رکورد");
    },
  });

  const handleSave = (body: Record<string, unknown>) => {
    if (mode === "create") {
      createMutation.mutate(body);
      return;
    }
    updateMutation.mutate(body);
  };

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;
  const detailRecord = detailQuery.data;
  const isPending = createMutation.isPending || updateMutation.isPending;
  const columnsWithActions = useMemo<ColumnDef<T>[]>(
    () => [
      ...columns,
      {
        id: "actions",
        header: "عملیات",
        cell: ({ row }) => {
          const rawId = row.original[idField];
          const itemId =
            typeof rawId === "number" || typeof rawId === "string" ? rawId : null;

          return (
            <AdminRowActions
              onEdit={
                canEdit && canOpenDetail && typeof itemId === "number"
                  ? () => openEdit(itemId)
                  : undefined
              }
              onDelete={
                canDelete && itemId != null
                  ? () => {
                      setDeleteId(itemId);
                      setDeleteOpen(true);
                    }
                  : undefined
              }
            />
          );
        },
      },
    ],
    [columns, idField, canDelete, canEdit, canOpenDetail, openEdit],
  );

  useEffect(() => {
    setPageIndex(0);
  }, [debouncedSearch, listParams]);

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title={title}
        description={description}
        action={canCreate ? <AdminAddButton label={createLabel} onClick={openCreate} /> : null}
      />

      {filters}

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns: columnsWithActions,
          search: {
            placeholder: "جستجو...",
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
            const rawId = row[idField];
            if (typeof rawId === "number") openEdit(rawId);
          },
          enableRowClick: canOpenDetail,
        }}
      />

      <AdminDetailSheet
        title={mode === "create" ? createLabel : detailTitle}
        description={detailDescription}
        isLoading={detailQuery.isLoading && mode === "edit"}
      >
        {mode === "create" && canCreate
          ? renderForm({ mode: "create", isPending, onSave: handleSave })
          : null}

        {mode === "edit" && detailRecord ? (
          <div className="space-y-6">
            {renderDetailInfo ? renderDetailInfo(detailRecord) : null}
            {canEdit ? renderForm({ mode: "edit", record: detailRecord, isPending, onSave: handleSave }) : null}
          </div>
        ) : null}

        {mode === "edit" && !detailQuery.isLoading && !detailRecord ? (
          <p className="py-12 text-center text-sm text-muted-foreground">رکوردی یافت نشد.</p>
        ) : null}
      </AdminDetailSheet>

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          setDeleteOpen(open);
          if (!open) setDeleteId(null);
        }}
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />
    </section>
  );
};
