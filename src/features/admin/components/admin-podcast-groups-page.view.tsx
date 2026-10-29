"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Headphones, Loader2, Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import type { ApiResponse } from "@/features/admin/api/admin.types";
import { AdminAddButton } from "@/features/admin/components/admin-add-button";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { ConfirmDeleteDialog } from "@/features/admin/components/confirm-delete-dialog";
import { PodcastGroupForm } from "@/features/admin/components/forms/podcast-group-form.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import { ADMIN_SEARCH_DEBOUNCE_MS } from "@/features/admin/utils/admin-format.utils";
import { apiForm } from "@/lib/api-client";

type AdminPodcastGroup = {
  id: number;
  title: string;
  slug: string;
  description?: string | null;
  coverImagePath?: string | null;
  sortOrder?: number;
  isActive?: boolean;
  episodeCount?: number;
};

const toFormData = (body: Record<string, unknown>) => {
  const formData = new FormData();
  for (const [key, value] of Object.entries(body)) {
    if (key === "coverFile") {
      if (value instanceof File) formData.append("cover", value);
      continue;
    }
    if (value === undefined) continue;
    if (typeof value === "boolean") {
      formData.append(key, value ? "true" : "false");
      continue;
    }
    if (value == null) {
      formData.append(key, "");
      continue;
    }
    formData.append(key, String(value));
  }
  return formData;
};

export const AdminPodcastGroupsPage = () => {
  const queryClient = useQueryClient();
  const { mode, recordId, openCreate, openEdit, close } = useAdminUrlSheet();
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  const listQuery = useQuery({
    queryKey: ["admin", "podcast-groups", debouncedSearch],
    queryFn: async () => {
      const response = await adminApi.list<AdminPodcastGroup>("podcast-groups", {
        page: 0,
        limit: 100,
        search: debouncedSearch || undefined,
        sort: "sortOrder",
        order: "asc",
      });
      return response.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "podcast-groups", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<AdminPodcastGroup>("podcast-groups", recordId!);
      return response.data ?? null;
    },
  });

  const rows = useMemo(() => listQuery.data?.data ?? [], [listQuery.data]);

  const createMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const response = await apiForm.post<ApiResponse<AdminPodcastGroup>>("/admin/podcast-groups", {
        body: toFormData(body),
      });
      return response.data;
    },
    onSuccess: async () => {
      toast.success("گروه پادکست ایجاد شد");
      close();
      await queryClient.invalidateQueries({ queryKey: ["admin", "podcast-groups"] });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "ایجاد گروه ناموفق بود");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const response = await apiForm.patch<ApiResponse<AdminPodcastGroup>>(
        `/admin/podcast-groups/${recordId}`,
        { body: toFormData(body) },
      );
      return response.data;
    },
    onSuccess: async () => {
      toast.success("گروه پادکست ذخیره شد");
      close();
      await queryClient.invalidateQueries({ queryKey: ["admin", "podcast-groups"] });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "ذخیره گروه ناموفق بود");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => adminApi.remove("podcast-groups", id),
    onSuccess: async () => {
      toast.success("گروه حذف شد");
      setDeleteId(null);
      await queryClient.invalidateQueries({ queryKey: ["admin", "podcast-groups"] });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "حذف گروه ناموفق بود");
    },
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="گروه‌های پادکست"
        description="سری‌های پادکست را بسازید و قسمت‌ها را داخل هر گروه قرار دهید."
        action={<AdminAddButton label="گروه جدید" onClick={openCreate} />}
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute inset-e-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="جستجو در عنوان یا اسلاگ…"
          className="pe-9"
        />
      </div>

      {listQuery.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          هنوز گروهی ساخته نشده است.
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((row) => (
            <div
              key={row.id}
              className="flex items-center gap-3 rounded-xl border border-border/70 bg-card p-3"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                <Headphones className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{row.title}</p>
                <p className="text-[11px] text-muted-foreground">
                  {row.slug} · {(row.episodeCount ?? 0).toLocaleString("fa-IR")} قسمت
                  {row.isActive === false ? " · غیرفعال" : ""}
                </p>
              </div>
              <Button type="button" variant="ghost" size="icon" onClick={() => openEdit(row.id)}>
                <Pencil className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-destructive"
                onClick={() => setDeleteId(row.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <AdminDetailSheet
        title={mode === "create" ? "گروه جدید" : "ویرایش گروه"}
        description="سری پادکست را بسازید و بعداً قسمت‌ها را داخل آن قرار دهید."
        isLoading={detailQuery.isLoading && mode === "edit"}
      >
        {mode === "create" ? (
          <PodcastGroupForm
            mode="create"
            isPending={createMutation.isPending}
            onSave={(body) => createMutation.mutate(body)}
          />
        ) : null}
        {mode === "edit" && detailQuery.data ? (
          <PodcastGroupForm
            key={detailQuery.data.id}
            mode="edit"
            record={detailQuery.data as unknown as Record<string, unknown>}
            isPending={updateMutation.isPending}
            onSave={(body) => updateMutation.mutate(body)}
          />
        ) : null}
      </AdminDetailSheet>

      <ConfirmDeleteDialog
        open={deleteId != null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        onConfirm={() => {
          if (deleteId != null) deleteMutation.mutate(deleteId);
        }}
        isPending={deleteMutation.isPending}
        title="حذف گروه پادکست"
        description="قسمت‌های این گروه جدا می‌شوند ولی خود مقالات حذف نمی‌شوند."
      />
    </div>
  );
};
