"use client";

import { useMemo, useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { useDebounce } from "@/hooks/use-debounce";
import { api, apiForm } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { adminApi } from "@/features/admin/api/admin.api";
import type { ApiResponse } from "@/features/admin/api/admin.types";
import { AdminAddButton } from "@/features/admin/components/admin-add-button";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminRowActions } from "@/features/admin/components/admin-row-actions";
import {
  AdminSelectField,
  CONTENT_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { AdminEntityBadge } from "@/features/admin/components/admin-status-badges";
import { ConfirmDeleteDialog } from "@/features/admin/components/confirm-delete-dialog";
import {
  ArticleCreateForm,
  articlePayloadToFormData,
  buildArticleApiPayload,
  needsArticleMultipartUpload,
  parseArticleRecordId,
} from "@/features/admin/components/forms/article-create-form.view";
import { ArticleEditorForm } from "@/features/admin/components/forms/article-editor-form.view";
import {
  ADMIN_SEARCH_DEBOUNCE_MS,
  PAGE_SIZE,
  toPersianDate,
} from "@/features/admin/utils/admin-format.utils";
import {
  ARTICLE_BLOG_PRIORITY,
  articleBlogPriorityLabel,
} from "@/features/articles/article-priority.constants";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useAdminContentTags } from "@/features/admin/api/use-admin-content-tags.api";

const isFuturePublish = (value?: string | null) => {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
};

export const AdminArticlesPage = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const tagsQuery = useAdminContentTags();

  const tagOptions = useMemo(
    () => [
      { value: "", label: "همه" },
      ...(tagsQuery.data ?? []).map((tag) => ({
        value: tag.slug,
        label: tag.name,
      })),
    ],
    [tagsQuery.data],
  );

  const listParams = useMemo(
    () => ({
      status: statusFilter || undefined,
      tag: tagFilter || undefined,
    }),
    [statusFilter, tagFilter],
  );

  const queryKey = useMemo(
    () => ["admin", "articles", pageIndex, debouncedSearch, listParams] as const,
    [pageIndex, debouncedSearch, listParams],
  );

  const listQuery = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await adminApi.list<Record<string, unknown>>("articles", {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        ...listParams,
      });
      return response.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await adminApi.remove("articles", id);
    },
    onSuccess: async () => {
      toast.success("مقاله حذف شد.");
      setDeleteId(null);
      setDeleteOpen(false);
      await queryClient.invalidateQueries({ queryKey: ["admin", "articles"] });
      await queryClient.invalidateQueries({ queryKey: ["articles", "breaking-news"] });
      await queryClient.invalidateQueries({ queryKey: ["articles", "headlines"] });
      await queryClient.invalidateQueries({ queryKey: ["landing", "news"] });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "خطا در حذف مقاله");
    },
  });

  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () => [
      {
        id: "cover",
        header: "کاور",
        cell: ({ row }) => {
          const coverPath = row.original.coverImagePath;
          const coverUrl =
            typeof coverPath === "string" ? resolveStorageUrl(coverPath) : null;

          if (!coverUrl) {
            return <span className="text-xs text-muted-foreground">بدون تصویر</span>;
          }

          return (
            <div className="relative h-12 w-20 overflow-hidden rounded-md border">
              <Image src={coverUrl} alt={String(row.original.title ?? "کاور")} fill className="object-cover" unoptimized />
            </div>
          );
        },
      },
      {
        accessorKey: "title",
        header: "عنوان",
        cell: ({ row }) => (
          <span className="block max-w-xs truncate font-medium">{String(row.original.title ?? "—")}</span>
        ),
      },
      {
        id: "tags",
        header: "برچسب‌ها",
        cell: ({ row }) => {
          const tags = Array.isArray(row.original.tags)
            ? (row.original.tags as Array<{ name?: string; slug?: string }>)
            : [];
          if (tags.length === 0) return <span className="text-xs text-muted-foreground">—</span>;
          return (
            <div className="flex max-w-xs flex-wrap gap-1">
              {tags.map((tag) => {
                const slug = tag.slug?.trim();
                const name = tag.name?.trim();
                if (!slug || !name) return null;
                const active = tagFilter === slug;
                return (
                  <button
                    key={slug}
                    type="button"
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors",
                      active
                        ? "bg-emerald-600 text-white"
                        : "bg-muted text-muted-foreground hover:bg-emerald-50 hover:text-emerald-800",
                    )}
                    onClick={(event) => {
                      event.stopPropagation();
                      setTagFilter((current) => (current === slug ? "" : slug));
                      setPageIndex(0);
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          );
        },
      },
      {
        id: "priority",
        header: "نوع",
        cell: ({ row }) => {
          const label = articleBlogPriorityLabel(row.original.blogPriority);
          if (!label) return <span className="text-xs text-muted-foreground">عادی</span>;

          const isBreaking = row.original.blogPriority === ARTICLE_BLOG_PRIORITY.BREAKING;
          const isWarning = row.original.blogPriority === ARTICLE_BLOG_PRIORITY.WARNING;
          const isImportant = row.original.blogPriority === ARTICLE_BLOG_PRIORITY.IMPORTANT;
          const isNotice = row.original.blogPriority === ARTICLE_BLOG_PRIORITY.NOTICE;
          return (
            <span
              className={cn(
                "inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium",
                isBreaking
                  ? "bg-rose-100 text-rose-800"
                  : isWarning
                    ? "bg-amber-100 text-amber-900"
                    : isImportant
                      ? "bg-blue-100 text-blue-800"
                      : isNotice
                        ? "bg-slate-100 text-slate-800"
                        : "bg-emerald-50 text-emerald-800",
              )}
            >
              {label}
            </span>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "تاریخ ایجاد",
        cell: ({ row }) => toPersianDate(row.original.createdAt as string),
      },
      {
        accessorKey: "publishedAt",
        header: "تاریخ انتشار",
        cell: ({ row }) => {
          const publishedAt = row.original.publishedAt as string | null | undefined;
          if (!publishedAt) return <span className="text-muted-foreground">—</span>;

          const future = isFuturePublish(publishedAt);
          return (
            <span className={cn("text-sm", future && "font-medium text-amber-700")}>
              {toPersianDate(publishedAt)}
              {future ? " (زمان‌بندی‌شده)" : ""}
            </span>
          );
        },
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminEntityBadge status={String(row.original.status ?? "")} />,
      },
      {
        id: "actions",
        header: "عملیات",
        cell: ({ row }) => {
          const itemId = typeof row.original.id === "number" ? row.original.id : null;

          return (
            <AdminRowActions
              onEdit={itemId != null ? () => router.push(`/admin/articles/${itemId}/editor`) : undefined}
              onDelete={
                itemId != null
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
    [router, tagFilter],
  );

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="مدیریت مقالات"
        description="مقاله بنویسید، برچسب بزنید و منتشر کنید — فیلتر مجله با برچسب است، نه دسته‌بندی."
        action={<AdminAddButton label="افزودن مقاله" href="/admin/articles/new" />}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <AdminSelectField
          label="فیلتر وضعیت"
          value={statusFilter || null}
          onChange={(value) => {
            setStatusFilter(value ?? "");
            setPageIndex(0);
          }}
          options={[{ value: "", label: "همه" }, ...CONTENT_STATUS_OPTIONS]}
          placeholder="همه"
        />
        <AdminSelectField
          label="فیلتر برچسب"
          value={tagFilter || null}
          onChange={(value) => {
            setTagFilter(value ?? "");
            setPageIndex(0);
          }}
          options={tagOptions}
          placeholder="همه"
          isLoading={tagsQuery.isLoading}
          filterLocally
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو...",
            mode: "server",
            value: search,
            onChange: (value) => {
              setSearch(value);
              setPageIndex(0);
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
            if (typeof row.id === "number") {
              router.push(`/admin/articles/${row.id}/editor`);
            }
          },
          enableRowClick: true,
        }}
      />

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          setDeleteOpen(open);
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

export const AdminArticleCreatePage = () => {
  const router = useRouter();

  const createMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      if (needsArticleMultipartUpload(body)) {
        const response = await apiForm.post<ApiResponse<Record<string, unknown>>>("/admin/articles", {
          body: articlePayloadToFormData(body),
        });
        return response.data;
      }

      const response = await api.post<ApiResponse<Record<string, unknown>>, Record<string, unknown>>(
        "/admin/articles",
        { body: buildArticleApiPayload(body) },
      );
      return response.data;
    },
    onSuccess: (data) => {
      const id = parseArticleRecordId(data?.id);
      if (id != null) {
        toast.success("مقاله ایجاد شد. اکنون متن را ویرایش کنید.");
        router.push(`/admin/articles/${id}/editor`);
        return;
      }
      toast.error("شناسه مقاله دریافت نشد.");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "خطا در ایجاد مقاله");
    },
  });

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="پست جدید"
        description="اطلاعات اولیه را وارد کنید؛ پس از ایجاد، به صفحه ویرایش متن هدایت می‌شوید."
        action={
          <Link href="/admin/articles" className="text-sm text-muted-foreground hover:text-foreground">
            بازگشت به لیست
          </Link>
        }
      />
      <ArticleCreateForm
        isPending={createMutation.isPending}
        onSubmit={(body) => createMutation.mutate(body)}
      />
    </section>
  );
};

export const AdminArticleEditorPage = ({ articleId }: { articleId: number }) => {
  const queryClient = useQueryClient();

  const detailQuery = useQuery({
    queryKey: ["admin", "articles", "detail", articleId],
    queryFn: async () => {
      const response = await adminApi.one<Record<string, unknown>>("articles", articleId);
      return response.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      if (needsArticleMultipartUpload(body)) {
        return apiForm.patch(`/admin/articles/${articleId}`, {
          body: articlePayloadToFormData(body),
        });
      }

      return api.patch(`/admin/articles/${articleId}`, { body: buildArticleApiPayload(body) });
    },
    onSuccess: async () => {
      toast.success("مقاله با موفقیت ذخیره شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "articles"] });
      await queryClient.invalidateQueries({ queryKey: ["articles", "breaking-news"] });
      await queryClient.invalidateQueries({ queryKey: ["articles", "headlines"] });
      await queryClient.invalidateQueries({ queryKey: ["landing", "news"] });
      await queryClient.invalidateQueries({ queryKey: ["admin", "articles", "detail", articleId] });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "خطا در ذخیره مقاله");
    },
  });

  const record = detailQuery.data;

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title={record ? String(record.title ?? "ویرایش مقاله") : "ویرایش مقاله"}
        description="متن مقاله و وضعیت انتشار را در این صفحه ویرایش کنید."
        action={
          <Link href="/admin/articles" className="text-sm text-muted-foreground hover:text-foreground">
            بازگشت به لیست
          </Link>
        }
      />

      {detailQuery.isLoading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">در حال بارگذاری...</p>
      ) : null}

      {!detailQuery.isLoading && !record ? (
        <p className="py-12 text-center text-sm text-muted-foreground">مقاله یافت نشد.</p>
      ) : null}

      {record ? (
        <ArticleEditorForm
          record={record}
          isPending={updateMutation.isPending}
          onSave={(body) => updateMutation.mutate(body)}
          onAudioUploaded={() => {
            void queryClient.invalidateQueries({
              queryKey: ["admin", "articles", "detail", articleId],
            });
          }}
        />
      ) : null}
    </section>
  );
};
