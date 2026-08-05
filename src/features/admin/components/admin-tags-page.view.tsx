"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { adminApi } from "@/features/admin/api/admin.api";
import type { ApiResponse } from "@/features/admin/api/admin.types";
import { adminContentTagsQueryKey } from "@/features/admin/api/use-admin-content-tags.api";
import { AdminAddButton } from "@/features/admin/components/admin-add-button";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { ConfirmDeleteDialog } from "@/features/admin/components/confirm-delete-dialog";
import { TagForm } from "@/features/admin/components/forms/tag-form.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import { ADMIN_SEARCH_DEBOUNCE_MS } from "@/features/admin/utils/admin-format.utils";
import { apiForm } from "@/lib/api-client";
import { cn } from "@/lib/utils";

type DisplayStyle = "AUTO" | "BOLD" | "NORMAL" | "BANNER";

type AdminTag = {
  id: number;
  name: string;
  slug: string;
  displayStyle?: DisplayStyle;
  isBold?: boolean;
  sortOrder?: number;
  icon?: string | null;
  articleCount?: number;
  videoCount?: number;
  usageCount?: number;
  createdAt?: string;
};

const STYLE_OPTIONS: Array<{
  value: DisplayStyle;
  label: string;
}> = [
  { value: "BOLD", label: "بزرگ" },
  { value: "NORMAL", label: "مربع" },
  { value: "BANNER", label: "تمام‌عرض" },
  { value: "AUTO", label: "خودکار" },
];

const StyleIcon = ({ style, active }: { style: DisplayStyle; active?: boolean }) => {
  const fill = active ? "bg-white" : "bg-emerald-600/70";
  if (style === "BOLD") {
    return (
      <div className="grid h-7 w-10 grid-cols-[2fr_1fr] grid-rows-2 gap-0.5">
        <div className={cn(fill, "row-span-2 rounded-[2px]")} />
        <div className={cn(fill, "rounded-[2px] opacity-50")} />
        <div className={cn(fill, "rounded-[2px] opacity-50")} />
      </div>
    );
  }
  if (style === "BANNER") {
    return (
      <div className="flex h-7 w-10 items-center">
        <div className={cn(fill, "h-2.5 w-full rounded-[2px]")} />
      </div>
    );
  }
  if (style === "NORMAL") {
    return (
      <div className="grid h-7 w-10 grid-cols-3 grid-rows-2 gap-0.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={cn(fill, "rounded-[1px]")} />
        ))}
      </div>
    );
  }
  return (
    <div className="grid h-7 w-10 grid-cols-3 grid-rows-2 gap-0.5">
      <div className={cn(fill, "col-span-2 row-span-2 rounded-[2px]")} />
      <div className={cn(fill, "rounded-[1px] opacity-50")} />
      <div className={cn(fill, "rounded-[1px] opacity-50")} />
    </div>
  );
};

const resolveStyle = (tag: AdminTag): DisplayStyle => {
  const style = tag.displayStyle;
  if (style === "BOLD" || style === "NORMAL" || style === "BANNER" || style === "AUTO") return style;
  return tag.isBold ? "BOLD" : "AUTO";
};

export const AdminTagsPage = () => {
  const queryClient = useQueryClient();
  const { mode, recordId, openCreate, openEdit, close } = useAdminUrlSheet();
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  const listQuery = useQuery({
    queryKey: ["admin", "tags", "board", debouncedSearch],
    queryFn: async () => {
      const response = await adminApi.list<AdminTag>("tags", {
        page: 0,
        limit: 100,
        search: debouncedSearch || undefined,
        sort: "sortOrder",
        order: "desc",
      });
      return (response.data?.data ?? []).map((tag) => ({
        ...tag,
        id: Number(tag.id),
      }));
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "tags", "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<AdminTag>("tags", recordId!);
      return response.data;
    },
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin", "tags"] });
    await queryClient.invalidateQueries({ queryKey: adminContentTagsQueryKey });
    await queryClient.invalidateQueries({ queryKey: ["blog", "tags"] });
  };

  const patchMutation = useMutation({
    mutationFn: async (input: {
      id: number;
      displayStyle?: DisplayStyle;
      sortOrder?: number;
    }) => {
      const body: Record<string, unknown> = {};
      if (input.displayStyle) {
        body.displayStyle = input.displayStyle;
        body.isBold = input.displayStyle === "BOLD";
      }
      if (input.sortOrder != null) body.sortOrder = input.sortOrder;
      return adminApi.update<AdminTag, Record<string, unknown>>("tags", input.id, body);
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: ["admin", "tags", "board"] });
      const key = ["admin", "tags", "board", debouncedSearch] as const;
      const previous = queryClient.getQueryData<AdminTag[]>(key);
      queryClient.setQueryData<AdminTag[]>(key, (old) =>
        (old ?? []).map((tag) =>
          tag.id === input.id
            ? {
                ...tag,
                displayStyle: input.displayStyle ?? tag.displayStyle,
                isBold:
                  input.displayStyle != null
                    ? input.displayStyle === "BOLD"
                    : tag.isBold,
                sortOrder: input.sortOrder ?? tag.sortOrder,
              }
            : tag,
        ),
      );
      return { previous, key };
    },
    onError: (error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(context.key, context.previous);
      toast.error(error instanceof Error ? error.message : "خطا در ذخیره");
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["blog", "tags"] });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const iconFile = body.iconFile instanceof File ? body.iconFile : null;
      const clearIcon = body.clearIcon === true;
      const { iconFile: _iconFile, clearIcon: _clearIcon, ...fields } = body;

      if (iconFile || clearIcon) {
        const formData = new FormData();
        Object.entries(fields).forEach(([key, value]) => {
          if (value == null || value === "") return;
          formData.append(key, String(value));
        });
        if (clearIcon) formData.append("clearIcon", "true");
        if (iconFile) formData.append("icon", iconFile);
        if (mode === "create") {
          return apiForm.post<ApiResponse<AdminTag>>("/admin/tags", { body: formData });
        }
        if (recordId == null) throw new Error("شناسه مشخص نیست");
        return apiForm.patch<ApiResponse<AdminTag>>(`/admin/tags/${recordId}`, { body: formData });
      }

      if (mode === "create") {
        return adminApi.create<AdminTag, Record<string, unknown>>("tags", fields);
      }
      if (recordId == null) throw new Error("شناسه مشخص نیست");
      return adminApi.update<AdminTag, Record<string, unknown>>("tags", recordId, fields);
    },
    onSuccess: async () => {
      toast.success(mode === "create" ? "برچسب ایجاد شد" : "برچسب ذخیره شد");
      close();
      await refresh();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "خطا در ذخیره");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => adminApi.remove("tags", id),
    onSuccess: async () => {
      toast.success("برچسب حذف شد");
      setDeleteId(null);
      close();
      await refresh();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "خطا در حذف");
    },
  });

  const tags = listQuery.data ?? [];
  const counts = useMemo(() => {
    const result = { BOLD: 0, NORMAL: 0, BANNER: 0, AUTO: 0 };
    for (const tag of tags) result[resolveStyle(tag)] += 1;
    return result;
  }, [tags]);

  return (
    <section className="space-y-5" dir="rtl">
      <AdminPageHeader
        title="برچسب‌های بلاگ"
        description="با یک کلیک مشخص کنید هر موضوع در موزاییک بلاگ بزرگ، مربع یا تمام‌عرض باشد"
        action={<AdminAddButton label="برچسب جدید" onClick={openCreate} />}
      />

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["BOLD", "بزرگ"],
            ["NORMAL", "مربع"],
            ["BANNER", "تمام‌عرض"],
            ["AUTO", "خودکار"],
          ] as const
        ).map(([key, label]) => (
          <span
            key={key}
            className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
          >
            {label}
            <span className="tabular-nums text-foreground">
              {counts[key].toLocaleString("fa-IR")}
            </span>
          </span>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجوی برچسب..."
          className="pr-9"
        />
      </div>

      {listQuery.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : tags.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center">
          <p className="text-sm text-muted-foreground">
            {debouncedSearch ? "برچسبی پیدا نشد" : "هنوز برچسبی ثبت نشده"}
          </p>
          {!debouncedSearch ? (
            <Button className="mt-4" onClick={openCreate}>
              ایجاد اولین برچسب
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {tags.map((tag) => {
            const style = resolveStyle(tag);
            const usage =
              (Number(tag.articleCount) || 0) + (Number(tag.videoCount) || 0);
            const busy =
              patchMutation.isPending && patchMutation.variables?.id === tag.id;

            return (
              <article
                key={tag.id}
                className="rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-[15px] font-bold">{tag.name}</h3>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground" dir="ltr">
                      {tag.slug}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    {busy ? <Loader2 className="size-3.5 animate-spin text-muted-foreground" /> : null}
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                      onClick={() => openEdit(tag.id)}
                      aria-label="ویرایش"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => setDeleteId(tag.id)}
                      aria-label="حذف"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-2 text-[11px] text-muted-foreground">
                  {usage.toLocaleString("fa-IR")} استفاده · اولویت{" "}
                  {Number(tag.sortOrder ?? 0).toLocaleString("fa-IR")}
                </p>

                <div className="mt-3 grid grid-cols-4 gap-1 rounded-xl bg-muted/50 p-1">
                  {STYLE_OPTIONS.map((option) => {
                    const active = style === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          patchMutation.mutate({
                            id: tag.id,
                            displayStyle: option.value,
                          })
                        }
                        className={cn(
                          "flex flex-col items-center gap-1 rounded-lg px-1 py-2 transition",
                          active
                            ? "bg-emerald-700 text-white shadow-sm"
                            : "text-muted-foreground hover:bg-background hover:text-foreground",
                        )}
                      >
                        <StyleIcon style={option.value} active={active} />
                        <span className="text-[10px] font-bold">{option.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[11px] text-muted-foreground">اولویت</span>
                  <div className="flex items-center overflow-hidden rounded-lg border border-border">
                    <button
                      type="button"
                      className="px-2.5 py-1 text-sm font-bold hover:bg-muted"
                      disabled={busy}
                      onClick={() =>
                        patchMutation.mutate({
                          id: tag.id,
                          sortOrder: Math.max(0, Number(tag.sortOrder ?? 0) - 1),
                        })
                      }
                    >
                      −
                    </button>
                    <span className="min-w-8 border-x border-border px-2 py-1 text-center text-[12px] font-bold tabular-nums">
                      {Number(tag.sortOrder ?? 0).toLocaleString("fa-IR")}
                    </span>
                    <button
                      type="button"
                      className="px-2.5 py-1 text-sm font-bold hover:bg-muted"
                      disabled={busy}
                      onClick={() =>
                        patchMutation.mutate({
                          id: tag.id,
                          sortOrder: Number(tag.sortOrder ?? 0) + 1,
                        })
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <AdminDetailSheet
        title={mode === "create" ? "برچسب جدید" : "ویرایش برچسب"}
        description="نام و اسلاگ را تنظیم کنید. سبک نمایش را از کارت‌ها تغییر دهید."
        isLoading={detailQuery.isLoading && mode === "edit"}
      >
        {mode === "create" ? (
          <TagForm
            mode="create"
            isPending={saveMutation.isPending}
            onSave={(body) => saveMutation.mutate(body)}
          />
        ) : null}
        {mode === "edit" && detailQuery.data ? (
          <TagForm
            key={detailQuery.data.id}
            mode="edit"
            record={detailQuery.data as unknown as Record<string, unknown>}
            isPending={saveMutation.isPending}
            onSave={(body) => saveMutation.mutate(body)}
          />
        ) : null}
      </AdminDetailSheet>

      <ConfirmDeleteDialog
        open={deleteId != null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteId != null) deleteMutation.mutate(deleteId);
        }}
      />
    </section>
  );
};
