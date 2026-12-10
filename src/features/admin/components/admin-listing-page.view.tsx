"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { FileText, ImagePlus, Package, Star, Trash2 } from "lucide-react";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Badge } from "@/components/ui/badge";
import { api, apiForm } from "@/lib/api-client";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminAddButton } from "@/features/admin/components/admin-add-button";
import { AdminDetailInfo, buildListingDetailItems } from "@/features/admin/components/admin-detail-info.view";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminRowActions } from "@/features/admin/components/admin-row-actions";
import { AdminApprovalBadge, AdminEntityBadge, AdminPromotionBadge } from "@/features/admin/components/admin-status-badges";
import { AdminSelectField, APPROVAL_OPTIONS } from "@/features/admin/components/admin-form-fields.view";
import { AdminListingForm } from "@/features/admin/components/forms/admin-listing-form.view";
import { AdminPromotionGrantPanel } from "@/features/admin/components/admin-promotion-grant-panel.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  appendAdminListReturnToHref,
  buildAdminListReturnQuery,
} from "@/features/admin/utils/admin-list-navigation.utils";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";
import { isAdminListingUnpublished } from "@/features/admin/utils/admin-listing-publish.utils";
import { useDebounce } from "@/hooks/use-debounce";
import { ConfirmDeleteDialog } from "@/features/admin/components/confirm-delete-dialog";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import type { ListingVideo } from "@/features/video/api/video.types";
import type { ListingPromotionEntity } from "@/features/profile/listings/manage/listing-manage.types";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

type AdminListingPageProps = {
  resourcePath: "classified-listings" | "owner-products";
  title: string;
  description: string;
  createLabel: string;
  detailTitle: string;
  kind: "classified" | "owner-product";
  /** When set, create/edit open as dedicated pages instead of a sheet. */
  pagesBasePath?: string;
};

const toCreateFormData = (body: Record<string, unknown>, mediaFiles: File[] = []) => {
  const form = new FormData();
  Object.entries(body).forEach(([key, value]) => {
    if (value == null) return;
    form.append(key, typeof value === "object" ? JSON.stringify(value) : String(value));
  });
  mediaFiles.forEach((file) => form.append("media", file));
  return form;
};

export const AdminListingPage = ({
  resourcePath,
  title,
  description,
  createLabel,
  detailTitle,
  kind,
  pagesBasePath,
}: AdminListingPageProps) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const linkingVideoIdRef = useRef<string | null>(null);
  const usePages = Boolean(pagesBasePath);
  const { mode, recordId, openCreate, openEdit, close } = useAdminUrlSheet();
  const [pageParam, setPageParam] = useQueryState(
    "page",
    parseAsInteger.withDefault(1).withOptions({ clearOnDefault: true, history: "push" }),
  );
  const [search, setSearch] = useQueryState(
    "q",
    parseAsString.withDefault("").withOptions({ clearOnDefault: true }),
  );
  const [approvalFilter, setApprovalFilter] = useQueryState(
    "approval",
    parseAsString.withDefault("").withOptions({ clearOnDefault: true }),
  );
  const [expiryFilter, setExpiryFilter] = useQueryState(
    "expiry",
    parseAsString.withDefault("all").withOptions({ clearOnDefault: true }),
  );
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const pageIndex = Math.max(0, (pageParam || 1) - 1);
  const skipNextPageReset = useRef(true);

  useEffect(() => {
    if (skipNextPageReset.current) {
      skipNextPageReset.current = false;
      return;
    }
    void setPageParam(1);
  }, [debouncedSearch, approvalFilter, expiryFilter, setPageParam]);

  const setPageIndex = (nextIndex: number) => {
    void setPageParam(Math.max(1, nextIndex + 1));
  };

  const listQuery = useQuery({
    queryKey: ["admin", resourcePath, pageIndex, debouncedSearch, approvalFilter, expiryFilter],
    queryFn: async () => {
      const response = await adminApi.list<Record<string, unknown>>(resourcePath, {
        page: pageIndex,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        approvalStatus: approvalFilter || undefined,
        expiry:
          expiryFilter === "active" || expiryFilter === "expired"
            ? expiryFilter
            : undefined,
      });
      return response.data;
    },
  });

  useEffect(() => {
    const totalPages = listQuery.data?.pagination?.totalPages ?? 0;
    if (totalPages > 0 && pageIndex >= totalPages) {
      void setPageParam(totalPages);
    }
  }, [listQuery.data?.pagination?.totalPages, pageIndex, setPageParam]);

  const detailQuery = useQuery({
    queryKey: ["admin", resourcePath, "detail", recordId],
    enabled: !usePages && mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<Record<string, unknown>>(resourcePath, recordId!);
      return response.data;
    },
  });

  const openCreatePage = () => {
    if (pagesBasePath) {
      router.push(`${pagesBasePath}/new`);
      return;
    }
    openCreate();
  };

  const listReturnQuery = buildAdminListReturnQuery(pageParam || 1, search, approvalFilter);

  const openEditPage = useCallback(
    (id: number) => {
      if (pagesBasePath) {
        router.push(appendAdminListReturnToHref(`${pagesBasePath}/${id}/edit`, listReturnQuery));
        return;
      }
      openEdit(id);
    },
    [listReturnQuery, openEdit, pagesBasePath, router],
  );

  const createMutation = useMutation({
    mutationFn: async ({ body, mediaFiles }: { body: Record<string, unknown>; mediaFiles?: File[] }) =>
      apiForm.post(`/admin/${resourcePath}`, { body: toCreateFormData(body, mediaFiles) }),
    onSuccess: async () => {
      toast.success("رکورد ایجاد شد.");
      close();
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ایجاد"),
  });

  const updateMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      if (recordId == null) throw new Error("شناسه مشخص نیست.");
      return adminApi.update(resourcePath, recordId, body);
    },
    onSuccess: async () => {
      toast.success("ذخیره شد.");
      close();
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const targetId = deleteId ?? recordId;
      if (targetId == null) throw new Error("شناسه مشخص نیست.");
      return adminApi.remove(resourcePath, targetId);
    },
    onSuccess: async () => {
      toast.success("حذف شد.");
      setDeleteId(null);
      setDeleteOpen(false);
      close();
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath] });
    },
  });

  const uploadMediaMutation = useMutation({
    mutationFn: async (files: File[]) => {
      if (recordId == null) throw new Error("شناسه مشخص نیست.");
      const formData = new FormData();
      files.forEach((file) => formData.append("media", file));
      return apiForm.post(`/admin/${resourcePath}/${recordId}/media`, { body: formData });
    },
    onSuccess: async () => {
      toast.success("تصاویر اضافه شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath, "detail", recordId] });
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath] });
    },
  });

  const removeMediaMutation = useMutation({
    mutationFn: async (mediaId: number) => {
      if (recordId == null) throw new Error("شناسه مشخص نیست.");
      return api.delete(`/admin/${resourcePath}/${recordId}/media/${mediaId}`);
    },
    onSuccess: async () => {
      toast.success("تصویر حذف شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath, "detail", recordId] });
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath] });
    },
  });
  const setCoverMutation = useMutation({
    mutationFn: async (mediaId: number) => {
      if (recordId == null) throw new Error("شناسه مشخص نیست.");
      return api.patch(`/admin/${resourcePath}/${recordId}/media/${mediaId}/cover`);
    },
    onSuccess: async () => {
      toast.success("کاور تنظیم شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath, "detail", recordId] });
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath] });
    },
  });

  const removeVideoMutation = useMutation({
    mutationFn: async (publicId: string) => adminApi.remove("videos", publicId),
    onSuccess: async () => {
      toast.success("ویدیو حذف شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath, "detail", recordId] });
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath] });
    },
  });

  const replaceVideoMutation = useMutation({
    mutationFn: async (videoPublicId: string) => {
      if (recordId == null) throw new Error("شناسه مشخص نیست.");
      return adminApi.update(resourcePath, recordId, { videoPublicId });
    },
    onSuccess: async () => {
      toast.success("ویدیو به‌روزرسانی شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath, "detail", recordId] });
      await queryClient.invalidateQueries({ queryKey: ["admin", resourcePath] });
    },
    onSettled: () => {
      linkingVideoIdRef.current = null;
    },
  });

  const handleVideoPublicIdChange = useCallback(
    (publicId: string | null) => {
      const currentPublicId = (detailQuery.data?.video as ListingVideo | null | undefined)?.publicId;
      if (!publicId || publicId === currentPublicId) return;
      if (linkingVideoIdRef.current === publicId) return;
      linkingVideoIdRef.current = publicId;
      replaceVideoMutation.mutate(publicId);
    },
    [detailQuery.data?.video, replaceVideoMutation.mutate],
  );

  const promotionEntity: ListingPromotionEntity =
    kind === "classified" ? "CLASSIFIED" : "OWNER_PRODUCT";

  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () => [
      { accessorKey: "id", header: "شناسه", cell: ({ row }) => row.original.id ?? "—" },
      { accessorKey: "title", header: "عنوان" },
      { accessorKey: "cityName", header: "شهر" },
      {
        accessorKey: "promotionTier",
        header: "ارتقاء",
        cell: ({ row }) => (
          <AdminPromotionBadge
            tier={typeof row.original.promotionTier === "number" ? row.original.promotionTier : null}
            label={
              typeof row.original.promotionBadgeLabel === "string"
                ? row.original.promotionBadgeLabel
                : null
            }
          />
        ),
      },
      {
        accessorKey: "approvalStatus",
        header: "تأیید",
        cell: ({ row }) => <AdminApprovalBadge status={String(row.original.approvalStatus ?? "")} />,
      },
      {
        accessorKey: "status",
        header: "نمایش کاربر",
        cell: ({ row }) => <AdminEntityBadge status={String(row.original.status ?? "")} />,
      },
      {
        id: "publishStatus",
        accessorKey: "publishedAt",
        header: "انتشار",
        cell: ({ row }) => {
          const unpublished = isAdminListingUnpublished(row.original.publishedAt as string | null | undefined);
          if (unpublished) {
            return (
              <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700">
                منتشر نشده
              </Badge>
            );
          }
          return (
            <Badge variant="outline" className="border-emerald-200 text-emerald-700">
              منتشر شده
            </Badge>
          );
        },
      },
      {
        id: "publishedAtDate",
        accessorKey: "publishedAt",
        header: "زمان نمایش",
        cell: ({ row }) => {
          const publishedAt = row.original.publishedAt as string | null | undefined;
          if (!publishedAt) {
            return <span className="text-muted-foreground">—</span>;
          }
          return toPersianDate(publishedAt);
        },
      },
      {
        id: "visibilityExpiresAt",
        accessorKey: "visibilityExpiresAt",
        header: "پایان نمایش",
        cell: ({ row }) => {
          const end =
            (row.original.visibilityExpiresAt as string | null | undefined) ??
            (row.original.expiresAt as string | null | undefined);
          if (!end) {
            return <span className="text-muted-foreground">—</span>;
          }
          return toPersianDate(end);
        },
      },
      {
        id: "expiryStatus",
        header: "وضعیت مهلت",
        cell: ({ row }) => {
          const unpublished = isAdminListingUnpublished(
            row.original.publishedAt as string | null | undefined,
          );
          if (unpublished) {
            return (
              <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-600">
                بدون انتشار
              </Badge>
            );
          }
          if (row.original.isExpired) {
            return (
              <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700">
                منقضی
              </Badge>
            );
          }
          return (
            <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
              فعال
            </Badge>
          );
        },
      },
      {
        id: "actions",
        header: "عملیات",
        cell: ({ row }) => {
          const id = typeof row.original.id === "number" ? row.original.id : null;
          return (
            <AdminRowActions
              onEdit={id != null ? () => openEditPage(id) : undefined}
              onDelete={
                id != null
                  ? () => {
                      setDeleteId(id);
                      setDeleteOpen(true);
                    }
                  : undefined
              }
            />
          );
        },
      },
    ],
    [openEditPage],
  );

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;
  const detail = detailQuery.data;
  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    uploadMediaMutation.isPending ||
    removeMediaMutation.isPending ||
    setCoverMutation.isPending ||
    removeVideoMutation.isPending ||
    replaceVideoMutation.isPending;
  const EmptyIcon = kind === "classified" ? FileText : Package;

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title={title}
        description={description}
        action={
          <AdminAddButton
            label={createLabel}
            href={pagesBasePath ? `${pagesBasePath}/new` : undefined}
            onClick={pagesBasePath ? undefined : openCreatePage}
          />
        }
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <AdminSelectField
          label="فیلتر وضعیت تأیید"
          value={approvalFilter || null}
          onChange={(v) => {
            void setApprovalFilter(v ?? "");
          }}
          options={[{ value: "", label: "همه" }, ...APPROVAL_OPTIONS]}
        />
        <AdminSelectField
          label="فیلتر مهلت نمایش"
          value={expiryFilter || "all"}
          onChange={(v) => {
            void setExpiryFilter(v || "all");
          }}
          options={[
            { value: "all", label: "همه" },
            { value: "active", label: "فعال" },
            { value: "expired", label: "منقضی" },
          ]}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder:
              kind === "classified"
                ? "جستجو عنوان، کد آگهی یا شماره موبایل..."
                : "جستجو عنوان، کد محصول یا شماره موبایل...",
            mode: "server",
            value: search,
            onChange: (value) => {
              void setSearch(value);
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
            showPageJump: true,
          },
          onRowClick: (row) => {
            if (typeof row.id === "number") openEditPage(row.id);
          },
          getRowClassName: (row) => {
            if (isAdminListingUnpublished(row.publishedAt as string | null | undefined)) {
              return "bg-red-50/90 hover:bg-red-100/90";
            }
            if (row.isExpired) {
              return "bg-amber-50/80 hover:bg-amber-100/80";
            }
            return undefined;
          },
          emptyState: { icon: EmptyIcon, title: "موردی یافت نشد", description: "فیلترها را تغییر دهید." },
        }}
      />

      {!usePages ? (
        <AdminDetailSheet
          title={mode === "create" ? createLabel : detailTitle}
          isLoading={detailQuery.isLoading && mode === "edit"}
        >
          {mode === "create" ? (
            <AdminListingForm
              mode="create"
              kind={kind}
              isPending={isPending}
              onSave={(body, mediaFiles) => createMutation.mutate({ body, mediaFiles })}
            />
          ) : null}

          {mode === "edit" && detail ? (
            <div className="space-y-6">
              <AdminDetailInfo items={buildListingDetailItems(detail)} />
              {recordId != null ? (
                <AdminPromotionGrantPanel
                  entity={promotionEntity}
                  listingId={recordId}
                  currentTier={typeof detail.promotionTier === "number" ? detail.promotionTier : null}
                  currentUntil={
                    typeof detail.promotionUntil === "string" || detail.promotionUntil instanceof Date
                      ? detail.promotionUntil
                      : null
                  }
                  currentBadge={
                    typeof detail.promotionBadgeLabel === "string" ? detail.promotionBadgeLabel : null
                  }
                  currentStyleBadge={
                    typeof detail.promotionStyleBadge === "string" ? detail.promotionStyleBadge : null
                  }
                  invalidateKeys={[["admin", resourcePath], ["admin", resourcePath, "detail", String(recordId)]]}
                />
              ) : null}
              <div className="space-y-3 rounded-xl border border-border bg-muted/10 p-3">
                <p className="text-sm font-semibold">مدیریت رسانه</p>
                {(() => {
                  const images = ((detail.media as { id?: number; filePath?: string; mediaKind?: string }[] | undefined) ?? [])
                    .filter((item) => item.mediaKind === "IMAGE" || !item.mediaKind);
                  return (
                    <div className="space-y-2">
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 px-4 py-4 text-sm font-medium text-primary transition hover:border-primary/50 hover:bg-primary/10">
                        <ImagePlus className="size-5" />
                        افزودن یا کشیدن تصویر
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          multiple
                          onChange={(event) => {
                            const files = Array.from(event.target.files ?? []);
                            if (files.length > 0) uploadMediaMutation.mutate(files);
                            event.currentTarget.value = "";
                          }}
                        />
                      </label>
                      {images.length > 0 ? (
                        <div className="grid grid-cols-3 gap-2">
                          {images.map((item, index) => {
                            const src = resolveStorageUrl(item.filePath);
                            if (!src) return null;
                            return (
                              <div
                                key={item.id ?? `${item.filePath}-${index}`}
                                className={`group relative overflow-hidden rounded-xl border bg-muted/20 ${
                                  index === 0 ? "border-primary ring-2 ring-primary/20" : "border-border"
                                }`}
                              >
                                <div className="relative h-24 w-full">
                                  <Image src={src} alt="" fill unoptimized className="object-cover" />
                                </div>
                                <button
                                  type="button"
                                  className="absolute left-1.5 top-1.5 inline-flex size-7 items-center justify-center rounded-md bg-black/55 text-white"
                                  onClick={() => item.id && removeMediaMutation.mutate(item.id)}
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                                {index === 0 ? (
                                  <span className="absolute right-1.5 top-1.5 rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                                    کاور
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    className="absolute right-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-foreground shadow"
                                    onClick={() => item.id && setCoverMutation.mutate(item.id)}
                                  >
                                    <Star className="size-2.5" />
                                    کاور
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">هنوز تصویری ثبت نشده است.</p>
                      )}
                    </div>
                  );
                })()}
                <ListingVideoUploader
                  size="compact"
                  channel={kind === "classified" ? "advertisement" : "products"}
                  disabled={isPending}
                  initialVideo={(detail.video as ListingVideo | null | undefined) ?? null}
                  onPublicIdChange={handleVideoPublicIdChange}
                  onClearAttached={() => {
                    const publicId = (detail.video as ListingVideo | null | undefined)?.publicId;
                    if (publicId) removeVideoMutation.mutate(publicId);
                  }}
                />
              </div>
              <AdminListingForm
                record={detail}
                mode="edit"
                kind={kind}
                isPending={isPending}
                onSave={(body) => updateMutation.mutate(body)}
              />
            </div>
          ) : null}
        </AdminDetailSheet>
      ) : null}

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
