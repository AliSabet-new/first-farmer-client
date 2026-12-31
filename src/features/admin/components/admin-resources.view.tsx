"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import {
  Download,
  FileSpreadsheet,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  History,
  Loader2,
  MapPin,
  Package,
  Plus,
  Search,
  TrendingDown,
  TrendingUp,
  Upload,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DropZone } from "@/components/drop-zone";
import { PersianDateTimePicker } from "@/components/persian-datetime-picker/persian-datetime-picker.view";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useDebounce } from "@/hooks/use-debounce";
import { API_URL } from "@/constants";
import { apiForm } from "@/lib/api-client";
import { persianIncludes } from "@/lib/persian-search";
import { toLatinDigits } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { adminApi } from "@/features/admin/api/admin.api";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { AdminDetailInfo, buildListingDetailItems } from "@/features/admin/components/admin-detail-info.view";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import {
  AdminSelectField,
  AdminTextField,
  APPROVAL_OPTIONS,
  VIDEO_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { AdminLandingPopups } from "@/features/admin/components/admin-landing-popups.view";
import { AdminLandingStories } from "@/features/admin/components/admin-landing-stories.view";
import { AdminMediaUpload } from "@/features/admin/components/admin-media-upload.view";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminRowActions } from "@/features/admin/components/admin-row-actions";
import { AdminResourceView } from "@/features/admin/components/admin-resource.view";
import { AdminApprovalBadge, AdminEntityBadge } from "@/features/admin/components/admin-status-badges";
import { AdminVideoUploadPanel } from "@/features/admin/components/forms/admin-video-upload-form.view";
import { AdminVideoMetadataForm } from "@/features/admin/components/forms/admin-video-metadata-form.view";
import {
  AdminVideoPreviewPanel,
  AdminVideoThumb,
  downloadAdminVideoFile,
  toAdminListingVideo,
} from "@/features/admin/components/admin-video-preview.view";
import { CategoryItemsList } from "@/features/admin/components/category-items-list.view";
import { CategoryForm } from "@/features/admin/components/forms/category-form.view";
import { EventForm } from "@/features/admin/components/forms/event-form.view";
import { AdminListingPage } from "@/features/admin/components/admin-listing-page.view";
import { ConfirmDeleteDialog } from "@/features/admin/components/confirm-delete-dialog";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  ADMIN_SEARCH_DEBOUNCE_MS,
  PAGE_SIZE,
  toPersianDate,
  toPersianPriceHint,
} from "@/features/admin/utils/admin-format.utils";
import {
  isAdminListingLive,
  isAdminListingScheduled,
} from "@/features/admin/utils/admin-listing-publish.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import type { ListingVideo } from "@/features/video/api/video.types";
import { LANDING_BANNER_UPLOAD } from "@/features/home/components/landing-banner/landing-banner.constants";

const formatAdminToman = (value?: string | number | null) =>
  toPersianPriceHint(value) ?? "—";

const idColumn = <T extends { id?: number | null }>(): ColumnDef<T> => ({
  accessorKey: "id",
  header: "شناسه",
  cell: ({ row }) => row.original.id ?? "—",
});

const createdAtColumn = <T extends { createdAt?: string | null }>(): ColumnDef<T> => ({
  accessorKey: "createdAt",
  header: "تاریخ ایجاد",
  cell: ({ row }) => toPersianDate(row.original.createdAt),
});

const ApprovalStatusFilter = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) => (
  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    <AdminSelectField
      label="فیلتر وضعیت تأیید"
      value={value || null}
      onChange={(next) => onChange(next ?? "")}
      options={[{ value: "", label: "همه" }, ...APPROVAL_OPTIONS]}
      placeholder="همه"
    />
  </div>
);

export const AdminClassifiedListingsPage = () => (
  <AdminListingPage
    resourcePath="classified-listings"
    title="مدیریت آگهی‌ها"
    description="ایجاد، بررسی، تأیید و مدیریت آگهی‌ها با تصاویر و ویدیو"
    createLabel="افزودن آگهی"
    detailTitle="جزئیات آگهی"
    kind="classified"
    pagesBasePath="/admin/classified-listings"
  />
);

export const AdminOwnerProductsPage = () => (
  <AdminListingPage
    resourcePath="owner-products"
    title="مدیریت محصولات"
    description="ایجاد، بررسی و تأیید محصولات کاربران"
    createLabel="افزودن محصول"
    detailTitle="جزئیات محصول"
    kind="owner-product"
    pagesBasePath="/admin/owner-products"
  />
);

export { AdminArticlesPage } from "@/features/admin/components/admin-articles-page.view";

export const AdminEventsPage = () => {
  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () => [
      idColumn(),
      { accessorKey: "title", header: "عنوان" },
      { accessorKey: "category", header: "دسته" },
      { accessorKey: "startsAt", header: "شروع", cell: ({ row }) => toPersianDate(row.original.startsAt as string) },
      {
        accessorKey: "publishedAt",
        header: "انتشار",
        cell: ({ row }) => toPersianDate(row.original.publishedAt as string),
      },
      createdAtColumn(),
    ],
    [],
  );

  return (
    <AdminResourceView
      title="مدیریت رویدادها"
      description="CRUD رویدادها"
      resourcePath="events"
      columns={columns}
      detailTitle="جزئیات رویداد"
      createLabel="افزودن رویداد"
      canCreate
      toFormData={(body) => {
        const formData = new FormData();
        const mediaFile = body.mediaFile;
        Object.entries(body).forEach(([key, value]) => {
          if (key === "mediaFile" || value == null || value === "") return;
          formData.append(key, String(value));
        });
        if (mediaFile instanceof File) {
          formData.append("media", mediaFile);
        }
        return formData;
      }}
      renderDetailInfo={(record) => (
        <AdminDetailInfo
          items={[
            { label: "شناسه", value: String(record.id ?? "—") },
            { label: "عنوان", value: String(record.title ?? "—") },
            { label: "دسته", value: String(record.category ?? "—") },
            { label: "شروع", value: toPersianDate(record.startsAt as string) },
            { label: "پایان", value: toPersianDate(record.endsAt as string) },
            { label: "زمان انتشار", value: toPersianDate(record.publishedAt as string) },
            { label: "مکان", value: String(record.location ?? "—") },
          ]}
        />
      )}
      renderForm={({ mode, record, isPending, onSave }) => (
        <EventForm mode={mode} record={record} isPending={isPending} onSave={onSave} />
      )}
    />
  );
};

export const AdminCategoriesPage = () => {
  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () => [
      idColumn(),
      { accessorKey: "name", header: "نام" },
      { accessorKey: "domain", header: "دامنه" },
      {
        accessorKey: "parentId",
        header: "والد",
        cell: ({ row }) =>
          row.original.parentId != null ? String(row.original.parentId) : "—",
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminEntityBadge status={String(row.original.status ?? "")} />,
      },
      { accessorKey: "sortOrder", header: "ترتیب" },
    ],
    [],
  );

  return (
    <AdminResourceView
      title="مدیریت دسته‌بندی‌ها"
      description="CRUD کامل دسته‌بندی‌ها"
      resourcePath="categories"
      columns={columns}
      detailTitle="جزئیات دسته‌بندی"
      createLabel="افزودن دسته"
      canCreate
      toFormData={(body) => {
        const formData = new FormData();
        const iconFile = body.iconFile;
        Object.entries(body).forEach(([key, value]) => {
          if (key === "iconFile") return;
          if (key === "parentId") {
            formData.append("parentId", value == null || value === "" ? "" : String(value));
            return;
          }
          if (value == null || value === "") return;
          if (key === "attributeFields" && Array.isArray(value)) {
            formData.append("attributeFields", JSON.stringify(value));
            return;
          }
          formData.append(key, String(value));
        });
        if (iconFile instanceof File) {
          formData.append("icon", iconFile);
        }
        return formData;
      }}
      renderDetailInfo={(record) => {
        const categoryId = Number(record.id);
        if (!Number.isFinite(categoryId) || categoryId <= 0) return null;
        return <CategoryItemsList categoryId={categoryId} domain={String(record.domain ?? "")} />;
      }}
      renderForm={({ mode, record, isPending, onSave }) => (
        <CategoryForm mode={mode} record={record} isPending={isPending} onSave={onSave} />
      )}
    />
  );
};

export const AdminVideosPage = () => {
  const queryClient = useQueryClient();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  /** Default to drafts so user uploads awaiting review are visible first. */
  const [publishFilter, setPublishFilter] = useState("draft");
  const [selectedPublicIds, setSelectedPublicIds] = useState<string[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editPublicId, setEditPublicId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  const userVideoQuery = useQuery({
    queryKey: ["admin", "platform-settings", "user_video_upload"],
    queryFn: async () => {
      const response = await adminApi.one<{ value?: { enabled?: boolean } }>("platform-settings", "user_video_upload");
      return response.data;
    },
  });

  const userVideoEnabled = Boolean(
    userVideoQuery.data?.value &&
      typeof userVideoQuery.data.value === "object" &&
      userVideoQuery.data.value.enabled,
  );

  const userVideoToggleMutation = useMutation({
    mutationFn: async (enabled: boolean) => adminApi.patch("platform-settings/user_video_upload", { enabled }),
    onSuccess: async () => {
      toast.success("دسترسی آپلود کاربران به‌روز شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "platform-settings", "user_video_upload"] });
    },
  });

  const editVideoQuery = useQuery({
    queryKey: ["admin", "videos", "detail", editPublicId],
    enabled: Boolean(editPublicId),
    queryFn: async () => {
      const response = await adminApi.get<ListingVideo>(`videos/${editPublicId}/status`);
      return response.data;
    },
  });

  const listQuery = useQuery({
    queryKey: ["admin", "videos", pageIndex, debouncedSearch, statusFilter, publishFilter],
    queryFn: async () => {
      const response = await adminApi.list<Record<string, unknown>>("videos", {
        page: pageIndex,
        limit: PAGE_SIZE,
        status: statusFilter || undefined,
        publishState: publishFilter || undefined,
      });
      const rows = response.data.data;
      if (!debouncedSearch.trim()) return response.data;
      const needle = debouncedSearch.trim();
      const filtered = rows.filter((row) => {
        const title = String(row.title ?? "");
        const uploader = row.uploader as
          | { phone?: string; firstName?: string | null; lastName?: string | null }
          | null
          | undefined;
        const phone = String(uploader?.phone ?? "");
        const name = [uploader?.firstName, uploader?.lastName].filter(Boolean).join(" ");
        return title.includes(needle) || phone.includes(needle) || name.includes(needle);
      });
      return { ...response.data, data: filtered };
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (publicId: string) => adminApi.remove("videos", publicId),
    onSuccess: async () => {
      setDeleteId(null);
      toast.success("ویدیو حذف شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "videos"] });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async () => adminApi.post("videos/bulk-delete", { publicIds: selectedPublicIds }),
    onSuccess: async () => {
      setSelectedPublicIds([]);
      toast.success("حذف گروهی انجام شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "videos"] });
    },
  });

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination;

  const handleDownloadVideo = async (row: Record<string, unknown> | ListingVideo) => {
    const video = toAdminListingVideo(row);
    if (!video || video.status !== "ready") {
      toast.error("ویدیو هنوز آماده دانلود نیست.");
      return;
    }
    setDownloadingId(video.publicId);
    try {
      await downloadAdminVideoFile(video);
      toast.success("دانلود ویدیو شروع شد.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "دانلود ویدیو ناموفق بود.");
    } finally {
      setDownloadingId(null);
    }
  };

  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () => [
      {
        id: "select",
        header: "",
        cell: ({ row }) => {
          const publicId = String(row.original.publicId ?? "");
          return (
            <input
              type="checkbox"
              checked={selectedPublicIds.includes(publicId)}
              onChange={(event) => {
                event.stopPropagation();
                if (!publicId) return;
                setSelectedPublicIds((prev) =>
                  event.target.checked ? [...prev, publicId] : prev.filter((item) => item !== publicId),
                );
              }}
            />
          );
        },
      },
      {
        accessorKey: "publicId",
        header: "شناسه",
        cell: ({ row }) => (
          <span className="font-mono text-xs" dir="ltr">
            {String(row.original.publicId ?? "—")}
          </span>
        ),
      },
      {
        id: "preview",
        header: "پیش‌نمایش",
        cell: ({ row }) => {
          const video = toAdminListingVideo(row.original);
          const publicId = video?.publicId ?? "";
          return (
            <AdminVideoThumb
              video={video}
              onPreview={video?.status === "ready" && publicId ? () => setEditPublicId(publicId) : undefined}
            />
          );
        },
      },
      { accessorKey: "title", header: "عنوان" },
      {
        id: "uploader",
        header: "کاربر",
        cell: ({ row }) => {
          const uploader = row.original.uploader as
            | { phone?: string; firstName?: string | null; lastName?: string | null }
            | null
            | undefined;
          if (!uploader) {
            return <span className="text-xs text-muted-foreground">—</span>;
          }
          const name = [uploader.firstName, uploader.lastName].filter(Boolean).join(" ");
          return (
            <div className="space-y-0.5">
              <p className="text-xs font-medium" dir="ltr">
                {uploader.phone ?? "—"}
              </p>
              {name ? <p className="text-[11px] text-muted-foreground">{name}</p> : null}
            </div>
          );
        },
      },
      {
        accessorKey: "publishedAt",
        header: "نمایش",
        cell: ({ row }) => {
          const isReady = row.original.status === "ready";
          if (!isReady) {
            return (
              <Badge variant="outline" className="border-amber-200 text-amber-700">
                در حال پردازش
              </Badge>
            );
          }
          const publishedAt = row.original.publishedAt as string | null | undefined;
          if (isAdminListingScheduled(publishedAt)) {
            return (
              <Badge variant="outline" className="border-sky-200 text-sky-700">
                زمان‌بندی‌شده
              </Badge>
            );
          }
          if (isAdminListingLive(publishedAt)) {
            return (
              <Badge variant="outline" className="border-emerald-200 text-emerald-700">
                منتشر شده
              </Badge>
            );
          }
          return (
            <Badge variant="outline" className="border-slate-300 text-slate-700">
              در انتظار انتشار
            </Badge>
          );
        },
      },
      {
        id: "publishedAtDate",
        accessorKey: "publishedAt",
        header: "زمان انتشار",
        cell: ({ row }) => {
          const publishedAt = row.original.publishedAt as string | null | undefined;
          if (!publishedAt) {
            return <span className="text-xs text-muted-foreground">—</span>;
          }
          return toPersianDate(publishedAt);
        },
      },
      {
        id: "tags",
        header: "برچسب‌ها",
        cell: ({ row }) => {
          const tags = Array.isArray(row.original.tags)
            ? (row.original.tags as Array<{ name?: string }>)
            : [];
          if (tags.length === 0) return <span className="text-xs text-muted-foreground">—</span>;
          return (
            <div className="flex flex-wrap gap-1">
              {tags.map((tag) => (
                <Badge key={String(tag.name)} variant="secondary" className="text-[10px]">
                  {tag.name}
                </Badge>
              ))}
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <Badge variant="outline">{String(row.original.status ?? "—")}</Badge>,
      },
      { accessorKey: "createdAt", header: "تاریخ ایجاد", cell: ({ row }) => toPersianDate(row.original.createdAt as string) },
      {
        id: "actions",
        header: "عملیات",
        cell: ({ row }) => {
          const isReady = row.original.status === "ready";
          const publishedAt = row.original.publishedAt as string | null | undefined;
          const isDraft = !publishedAt;
          const publicId = String(row.original.publicId ?? "");

          return (
            <div className="flex items-center gap-1">
              {isReady && isDraft && publicId ? (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="h-8 text-xs"
                  onClick={() => setEditPublicId(publicId)}
                >
                  انتشار
                </Button>
              ) : null}
              {isReady && publicId ? (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-8"
                  disabled={downloadingId === publicId}
                  onClick={() => void handleDownloadVideo(row.original)}
                  aria-label="دانلود ویدیو"
                >
                  {downloadingId === publicId ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Download className="size-4" />
                  )}
                </Button>
              ) : null}
              <AdminRowActions
                onEdit={isReady ? () => setEditPublicId(publicId) : undefined}
                onDelete={() => {
                  if (!publicId) return;
                  setDeleteId(publicId);
                }}
              />
            </div>
          );
        },
      },
    ],
    [downloadingId, selectedPublicIds],
  );

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="مدیریت ویدیوها"
        description="ویدیوهای کاربران ابتدا در کتابخانه می‌مانند؛ پس از بررسی، منتشر یا حذف‌شان کنید. ترتیب فهرست: زمان‌بندی‌شده، سپس در انتظار انتشار، سپس منتشرشده."
        action={
          <Button
            variant="destructive"
            onClick={() => bulkDeleteMutation.mutate()}
            disabled={selectedPublicIds.length === 0 || bulkDeleteMutation.isPending}
          >
            حذف گروهی ({selectedPublicIds.length.toLocaleString("fa-IR")})
          </Button>
        }
      />

      <div className="flex items-center justify-between gap-3 rounded-lg border p-4">
        <div>
          <h3 className="font-medium">آپلود ویدیو توسط کاربر</h3>
          <p className="text-sm text-muted-foreground">
            وقتی فعال باشد کاربران از مسیر /videos/new می‌توانند ویدیو بفرستند؛ انتشار فقط از همین صفحه است.
          </p>
        </div>
        <Switch
          checked={userVideoEnabled}
          onCheckedChange={(next) => userVideoToggleMutation.mutate(next)}
          disabled={userVideoToggleMutation.isPending || userVideoQuery.isLoading}
        />
      </div>

      <AdminVideoUploadPanel
        onComplete={async () => {
          await queryClient.invalidateQueries({ queryKey: ["admin", "videos"] });
        }}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <AdminSelectField
          label="فیلتر وضعیت پردازش"
          value={statusFilter || null}
          onChange={(value) => setStatusFilter(value ?? "")}
          options={[{ value: "", label: "همه" }, ...VIDEO_STATUS_OPTIONS]}
        />
        <AdminSelectField
          label="فیلتر انتشار"
          value={publishFilter || null}
          onChange={(value) => setPublishFilter(value ?? "")}
          options={[
            { value: "", label: "همه" },
            { value: "scheduled", label: "زمان‌بندی‌شده" },
            { value: "draft", label: "در انتظار انتشار" },
            { value: "published", label: "منتشر شده" },
          ]}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={listQuery.isLoading}
        config={{
          columns,
          search: {
            placeholder: "جستجو عنوان یا موبایل کاربر...",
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
          emptyState: {
            icon: Video,
            title: "ویدیویی یافت نشد",
            description: publishFilter === "draft"
              ? "ویدیوی در انتظار انتشاری نیست. فیلتر را روی «همه» بگذارید."
              : "فیلترها را تغییر دهید.",
          },
        }}
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (!deleteId) return;
          deleteMutation.mutate(deleteId);
        }}
      />

      <Dialog open={Boolean(editPublicId)} onOpenChange={(open) => !open && setEditPublicId(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle>
              {isAdminListingLive(editVideoQuery.data?.publishedAt)
                ? "ویرایش ویدیو"
                : isAdminListingScheduled(editVideoQuery.data?.publishedAt)
                  ? "ویرایش زمان‌بندی ویدیو"
                  : "بررسی و انتشار ویدیو"}
            </DialogTitle>
            <DialogDescription>
              {isAdminListingLive(editVideoQuery.data?.publishedAt)
                ? "عنوان، توضیحات، برچسب‌ها و زمان انتشار را ویرایش کنید."
                : isAdminListingScheduled(editVideoQuery.data?.publishedAt)
                  ? "زمان انتشار را تغییر دهید یا همین حالا منتشر کنید."
                  : "اطلاعات را تکمیل کنید؛ می‌توانید همین حالا منتشر کنید یا زمان آینده بگذارید."}
            </DialogDescription>
          </DialogHeader>

          {editVideoQuery.isLoading ? (
            <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
              <Loader2 className="ml-2 size-4 animate-spin" />
              در حال بارگذاری…
            </div>
          ) : editPublicId && editVideoQuery.data ? (
            <div className="space-y-4">
              <AdminVideoPreviewPanel
                video={editVideoQuery.data}
                downloading={downloadingId === editPublicId}
                onDownload={() => void handleDownloadVideo(editVideoQuery.data!)}
              />
              <AdminVideoMetadataForm
                publicId={editPublicId}
                video={editVideoQuery.data}
                onSaved={async () => {
                  setEditPublicId(null);
                  await queryClient.invalidateQueries({ queryKey: ["admin", "videos"] });
                }}
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
};

type PlatformSetting = {
  key: string;
  label: string;
  value: unknown;
  updatedAt?: string;
};

export const AdminPlatformSettingsPage = () => {
  const queryClient = useQueryClient();
  const [listingExpiryDraft, setListingExpiryDraft] = useState({
    classifiedVisibilityDays: "30",
    classifiedExpireDays: "30",
    ownerProductVisibilityDays: "30",
    ownerProductExpireDays: "30",
  });
  const [newBannerTitle, setNewBannerTitle] = useState("");
  const [newBannerLink, setNewBannerLink] = useState("");
  const [newBannerSortOrder, setNewBannerSortOrder] = useState("0");
  const [newBannerActive, setNewBannerActive] = useState(true);
  const [newBannerFile, setNewBannerFile] = useState<File | null>(null);
  const [bannerLinkDrafts, setBannerLinkDrafts] = useState<Record<string, string>>({});
  const [bannerTitleDrafts, setBannerTitleDrafts] = useState<Record<string, string>>({});

  const userVideoQuery = useQuery({
    queryKey: ["admin", "platform-settings", "user_video_upload"],
    queryFn: async () => {
      const response = await adminApi.one<PlatformSetting>("platform-settings", "user_video_upload");
      return response.data;
    },
  });

  const listingExpiryQuery = useQuery({
    queryKey: ["admin", "platform-settings", "listing_expiry"],
    queryFn: async () => {
      const response = await adminApi.one<PlatformSetting>("platform-settings", "listing_expiry");
      return response.data;
    },
  });

  const landingBannersQuery = useQuery({
    queryKey: ["admin", "platform-settings", "landing-banners"],
    queryFn: async () => {
      const response = await adminApi.get<{
        updatedAt?: string;
        value?: { items?: Array<Record<string, unknown>> };
      }>("platform-settings/landing-banners");
      return response.data;
    },
  });

  const userVideoToggleMutation = useMutation({
    mutationFn: async (enabled: boolean) => adminApi.patch("platform-settings/user_video_upload", { enabled }),
    onSuccess: async () => {
      toast.success("تنظیم آپلود ویدیو ذخیره شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "platform-settings", "user_video_upload"] });
    },
  });

  const listingExpiryMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => adminApi.patch("platform-settings/listing_expiry", payload),
    onSuccess: async () => {
      toast.success("تنظیمات انقضا ذخیره شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "platform-settings", "listing_expiry"] });
    },
  });

  const createBannerMutation = useMutation({
    mutationFn: async () => {
      if (!newBannerFile) throw new Error("تصویر بنر الزامی است.");
      const formData = new FormData();
      formData.append("image", newBannerFile);
      if (newBannerTitle.trim()) formData.append("title", newBannerTitle.trim());
      if (newBannerLink.trim()) formData.append("linkUrl", newBannerLink.trim());
      formData.append("sortOrder", String(Number(newBannerSortOrder) || 0));
      formData.append("isActive", String(newBannerActive));
      return apiForm.post("/admin/platform-settings/landing-banners", { body: formData });
    },
    onSuccess: async () => {
      toast.success("بنر صفحه اصلی ایجاد شد.");
      setNewBannerFile(null);
      setNewBannerTitle("");
      setNewBannerLink("");
      setNewBannerSortOrder("0");
      setNewBannerActive(true);
      await queryClient.invalidateQueries({ queryKey: ["admin", "platform-settings", "landing-banners"] });
    },
  });

  const updateBannerMutation = useMutation({
    mutationFn: async ({
      itemId,
      isActive,
      linkUrl,
      title,
    }: {
      itemId: string;
      isActive?: boolean;
      linkUrl?: string | null;
      title?: string | null;
    }) => {
      const body: Record<string, unknown> = {};
      if (isActive !== undefined) body.isActive = isActive;
      if (linkUrl !== undefined) body.linkUrl = linkUrl?.trim() ? linkUrl.trim() : null;
      if (title !== undefined) body.title = title?.trim() ? title.trim() : null;
      return adminApi.patch(`platform-settings/landing-banners/${itemId}`, body);
    },
    onSuccess: async () => {
      toast.success("بنر به‌روزرسانی شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "platform-settings", "landing-banners"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی بنر انجام نشد");
    },
  });

  const deleteBannerMutation = useMutation({
    mutationFn: async (itemId: string) => adminApi.remove("platform-settings/landing-banners", itemId),
    onSuccess: async () => {
      toast.success("بنر و تصویر آن حذف شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "platform-settings", "landing-banners"] });
    },
  });

  const listingExpiryValue =
    listingExpiryQuery.data?.value && typeof listingExpiryQuery.data.value === "object"
      ? (listingExpiryQuery.data.value as Record<string, unknown>)
      : {};

  const banners = Array.isArray(landingBannersQuery.data?.value?.items)
    ? landingBannersQuery.data?.value?.items ?? []
    : [];

  const userVideoEnabled = Boolean(
    userVideoQuery.data?.value &&
      typeof userVideoQuery.data.value === "object" &&
      "enabled" in (userVideoQuery.data.value as Record<string, unknown>) &&
      (userVideoQuery.data.value as Record<string, unknown>).enabled,
  );

  const syncListingExpiryDraft = () => {
    setListingExpiryDraft({
      classifiedVisibilityDays: String(listingExpiryValue.classifiedVisibilityDays ?? 30),
      classifiedExpireDays: String(
        listingExpiryValue.classifiedExpireDays ??
          listingExpiryValue.classifiedPurgeDays ??
          listingExpiryValue.classifiedVisibilityDays ??
          30,
      ),
      ownerProductVisibilityDays: String(listingExpiryValue.ownerProductVisibilityDays ?? 30),
      ownerProductExpireDays: String(
        listingExpiryValue.ownerProductExpireDays ??
          listingExpiryValue.ownerProductPurgeDays ??
          listingExpiryValue.ownerProductVisibilityDays ??
          30,
      ),
    });
  };

  useEffect(() => {
    if (!listingExpiryQuery.isSuccess) return;
    syncListingExpiryDraft();
    // Reload the fields when the saved setting arrives, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingExpiryQuery.dataUpdatedAt, listingExpiryQuery.isSuccess]);

  return (
    <section className="space-y-4">
      <AdminPageHeader title="تنظیمات پلتفرم" description="مدیریت UI محور مثل meydan: بنر، مقادیر و وضعیت فعال/غیرفعال" />

      <div className="flex flex-wrap gap-2">
        {[
          { href: "/admin/platform-settings", label: "تنظیمات اصلی" },
          { href: "/admin/platform-settings/search-suggestions", label: "جستجوهای پرطرفدار" },
          { href: "/admin/platform-settings/promotion-fees", label: "تعرفه ارتقاء" },
          { href: "/admin/promotions", label: "مدیریت ارتقاء" },
          { href: "/admin/market-prices", label: "تنظیمات قیمت میدان" },
        ].map((item) => (
          <Button key={item.href} variant="outline" size="sm" asChild>
            <Link href={item.href}>{item.label}</Link>
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
              <h3 className="font-medium">آپلود ویدیو توسط کاربر</h3>
              <p className="text-sm text-muted-foreground">کنترل فعال/غیرفعال مستقیم بدون JSON</p>
          </div>
            <Switch
              checked={userVideoEnabled}
              onCheckedChange={(next) => userVideoToggleMutation.mutate(next)}
              disabled={userVideoToggleMutation.isPending}
            />
          </div>
        </div>

        <div className="rounded-lg border p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-medium">نمایش و انقضای آگهی و محصول</h3>
              <p className="text-sm text-muted-foreground">
                «نمایش» و «انقضا» جدا هستند. هر دو بر حسب روز بعد از انتشار. فروشنده این‌ها را تنظیم نمی‌کند.
              </p>
            </div>
            <Button type="button" variant="outline" onClick={syncListingExpiryDraft}>
              بارگذاری مقدار فعلی
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>نمایش آگهی (روز)</Label>
              <Input value={listingExpiryDraft.classifiedVisibilityDays} onChange={(e) => setListingExpiryDraft((p) => ({ ...p, classifiedVisibilityDays: e.target.value }))} />
              <p className="text-[11px] text-muted-foreground">مدت ماندن در لیست عمومی</p>
            </div>
            <div className="space-y-1">
              <Label>انقضای آگهی (روز)</Label>
              <Input value={listingExpiryDraft.classifiedExpireDays} onChange={(e) => setListingExpiryDraft((p) => ({ ...p, classifiedExpireDays: e.target.value }))} />
              <p className="text-[11px] text-muted-foreground">از این روز نشان قرمز «منقضی» می‌آید</p>
            </div>
            <div className="space-y-1">
              <Label>نمایش محصول (روز)</Label>
              <Input value={listingExpiryDraft.ownerProductVisibilityDays} onChange={(e) => setListingExpiryDraft((p) => ({ ...p, ownerProductVisibilityDays: e.target.value }))} />
              <p className="text-[11px] text-muted-foreground">مدت ماندن در لیست عمومی</p>
            </div>
            <div className="space-y-1">
              <Label>انقضای محصول (روز)</Label>
              <Input value={listingExpiryDraft.ownerProductExpireDays} onChange={(e) => setListingExpiryDraft((p) => ({ ...p, ownerProductExpireDays: e.target.value }))} />
              <p className="text-[11px] text-muted-foreground">از این روز نشان قرمز «منقضی» می‌آید</p>
            </div>
          </div>
          <Button
            type="button"
            disabled={listingExpiryMutation.isPending}
            onClick={() =>
              listingExpiryMutation.mutate({
                classifiedVisibilityDays: Number(listingExpiryDraft.classifiedVisibilityDays) || 30,
                classifiedExpireDays: Number(listingExpiryDraft.classifiedExpireDays) || 30,
                ownerProductVisibilityDays: Number(listingExpiryDraft.ownerProductVisibilityDays) || 30,
                ownerProductExpireDays: Number(listingExpiryDraft.ownerProductExpireDays) || 30,
              })
            }
          >
            ذخیره تنظیمات نمایش و انقضا
          </Button>
        </div>
      </div>

      <AdminLandingStories />

      <div className="rounded-lg border p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-medium">بنرهای صفحه اصلی</h3>
            <p className="text-sm text-muted-foreground">آپلود بنر جدید، ویرایش لینک، فعال/غیرفعال و حذف (همراه فایل تصویر)</p>
            <p className="mt-1 text-xs font-medium text-primary" dir="rtl">
              {LANDING_BANNER_UPLOAD.hintFa}
            </p>
            <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground" dir="rtl">
              {LANDING_BANNER_UPLOAD.detailFa} فرمت: {LANDING_BANNER_UPLOAD.mimeHint}
            </p>
          </div>
          <p className="shrink-0 text-sm text-muted-foreground">
            آخرین بروزرسانی: {toPersianDate(landingBannersQuery.data?.updatedAt)}
          </p>
        </div>

        <div className="grid gap-3 lg:grid-cols-[280px_1fr_1fr_140px]">
          <div className="space-y-1.5">
            <DropZone
              value={newBannerFile}
              onChange={setNewBannerFile}
              label={`تصویر بنر (${LANDING_BANNER_UPLOAD.width}×${LANDING_BANNER_UPLOAD.height})`}
              accept="image/*"
              previewHeight="h-28"
            />
            <p className="text-[11px] text-muted-foreground" dir="ltr">
              {LANDING_BANNER_UPLOAD.width} × {LANDING_BANNER_UPLOAD.height} px · {LANDING_BANNER_UPLOAD.aspectLabel}
            </p>
          </div>
          <div className="space-y-1">
            <Label>عنوان بنر</Label>
            <Input value={newBannerTitle} onChange={(e) => setNewBannerTitle(e.target.value)} placeholder="اختیاری" />
          </div>
          <div className="space-y-1">
            <Label>لینک بنر</Label>
            <Input value={newBannerLink} onChange={(e) => setNewBannerLink(e.target.value)} placeholder="/products" dir="ltr" />
          </div>
          <div className="space-y-1">
            <Label>ترتیب</Label>
            <Input value={newBannerSortOrder} onChange={(e) => setNewBannerSortOrder(e.target.value)} dir="ltr" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Switch checked={newBannerActive} onCheckedChange={setNewBannerActive} />
          <span className="text-sm">فعال باشد</span>
          <Button type="button" onClick={() => createBannerMutation.mutate()} disabled={createBannerMutation.isPending || !newBannerFile}>
            افزودن بنر
          </Button>
        </div>

        <div className="space-y-2">
          {banners.length === 0 ? (
            <p className="text-sm text-muted-foreground">بنری ثبت نشده است.</p>
          ) : (
            banners.map((item) => {
              const id = String(item.id ?? "");
              const image = resolveStorageUrl(String(item.imagePath ?? "")) ?? "";
              const isActive = Boolean(item.isActive);
              const savedLink = String(item.linkUrl ?? "");
              const savedTitle = String(item.title ?? "");
              const draftLink = bannerLinkDrafts[id] ?? savedLink;
              const draftTitle = bannerTitleDrafts[id] ?? savedTitle;
              const linkDirty = draftLink.trim() !== savedLink.trim();
              const titleDirty = draftTitle.trim() !== savedTitle.trim();
              const metaDirty = linkDirty || titleDirty;

              return (
                <div key={id} className="space-y-3 rounded-lg border p-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <div
                      className="relative h-14 w-28 overflow-hidden rounded border"
                      style={{ aspectRatio: LANDING_BANNER_UPLOAD.aspectRatio }}
                    >
                      <Image
                        src={image}
                        alt={savedTitle || "banner"}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-52 flex-1 space-y-2">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">عنوان</Label>
                        <Input
                          value={draftTitle}
                          onChange={(e) =>
                            setBannerTitleDrafts((prev) => ({ ...prev, [id]: e.target.value }))
                          }
                          placeholder="بدون عنوان"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">لینک</Label>
                        <Input
                          value={draftLink}
                          onChange={(e) =>
                            setBannerLinkDrafts((prev) => ({ ...prev, [id]: e.target.value }))
                          }
                          placeholder="/products یا https://..."
                          dir="ltr"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                type="button"
                        size="sm"
                        disabled={!metaDirty || updateBannerMutation.isPending}
                        onClick={() =>
                          updateBannerMutation.mutate(
                            {
                              itemId: id,
                              linkUrl: draftLink,
                              title: draftTitle,
                            },
                            {
                              onSuccess: () => {
                                setBannerLinkDrafts((prev) => {
                                  const next = { ...prev };
                                  delete next[id];
                                  return next;
                                });
                                setBannerTitleDrafts((prev) => {
                                  const next = { ...prev };
                                  delete next[id];
                                  return next;
                                });
                              },
                            },
                          )
                        }
                      >
                        ذخیره لینک
                      </Button>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={isActive}
                          onCheckedChange={(next) =>
                            updateBannerMutation.mutate({ itemId: id, isActive: next })
                          }
                          disabled={updateBannerMutation.isPending}
                        />
                        <span className="text-sm">{isActive ? "فعال" : "غیرفعال"}</span>
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                onClick={() => {
                          if (!window.confirm("بنر و فایل تصویر از سرور حذف شود؟")) return;
                          deleteBannerMutation.mutate(id);
                }}
                        disabled={deleteBannerMutation.isPending}
              >
                        حذف
                      </Button>
          </div>
        </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <AdminMediaUpload />

      <AdminLandingPopups />
    </section>
  );
};

type MarketHubOption = {
  id: number;
  name: string;
  slug?: string;
  isActive: boolean;
  provinceId?: number | null;
  cityId?: number | null;
  sortOrder?: number;
  publishDeadline?: string | null;
  createdAt?: string;
};

const toIsoStringOrEmpty = (value?: unknown) => {
  if (!value) return "";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
};

type MarketCommodityOption = {
  id: number;
  name: string;
  unit?: string;
  icon?: string | null;
  isActive?: boolean;
};

type HubTrackedItem = {
  id: number;
  hubId: number;
  commodityId: number;
  commodityName: string;
  commodityIcon?: string | null;
  displayOrder: number;
  landingOrder: number;
  isFeatured: boolean;
  isActive: boolean;
  variantId?: number | null;
  variantName?: string | null;
  latestMinPrice?: string | null;
  latestMaxPrice?: string | null;
  latestReferencePrice?: string | null;
  latestChangePercent?: string | null;
  latestIsSupplyDemand?: boolean | number | null;
  latestEffectiveDate?: string | null;
};

type LandingTrackedItem = {
  id: number;
  hubId: number;
  hubName: string;
  commodityId: number;
  commodityName: string;
  commodityIcon?: string | null;
  variantName?: string | null;
  landingOrder: number;
  displayOrder: number;
  isFeatured: boolean;
  isActive: boolean;
};

type PriceHistoryEntry = {
  id: number;
  minPrice: string;
  maxPrice: string;
  referencePrice: string | null;
  effectiveDate: string;
  isActive: boolean;
  comparablePrice: string | null;
  changePercent: number | null;
  changeDirection: "up" | "down" | "neutral";
  isSupplyDemand?: boolean | number | null;
  minChangePercent?: number | null;
  maxChangePercent?: number | null;
  changeType?: "weekly" | "latest-official" | "missing-baseline" | null;
  basisStatus?: "valid" | "missing-baseline";
  basisDate?: string | null;
  weeksDistance?: number | null;
};

type PriceImportResult = {
  created: number;
  updated: number;
  skipped: number;
  errors: Array<{ rowNumber: number; message: string }>;
};

const PRICE_UNIT_OPTIONS = [
  { value: "KG", label: "کیلوگرم" },
  { value: "TON", label: "تن" },
  { value: "LITER", label: "لیتر" },
  { value: "UNIT", label: "عدد" },
  { value: "METER", label: "متر" },
  { value: "BOX", label: "جعبه" },
  { value: "BUNCH", label: "دسته" },
] as const;

const PRICE_UNIT_LABEL_MAP = Object.fromEntries(
  PRICE_UNIT_OPTIONS.map((option) => [option.value, option.label]),
) as Record<string, string>;

const formatPriceUnit = (unit?: string | null) =>
  PRICE_UNIT_LABEL_MAP[unit ?? "KG"] ?? unit ?? "کیلوگرم";

const EMPTY_MARKET_HUBS: MarketHubOption[] = [];
const EMPTY_TRACKED_ITEMS: HubTrackedItem[] = [];
const EMPTY_COMMODITIES: MarketCommodityOption[] = [];

const todayDateInput = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const triggerBrowserDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};

const resolveAdminApiBase = () => {
  const configured = (API_URL ?? "").replace(/\/$/, "");
  if (configured.startsWith("http")) return configured;
  if (typeof window !== "undefined") {
    const path = configured.startsWith("/") ? configured : configured ? `/${configured}` : "";
    return `${window.location.origin}${path}`;
  }
  return configured;
};

const downloadHubPricesTemplate = async (hubId?: number) => {
  const apiBase = resolveAdminApiBase();
  if (!apiBase) throw new Error("آدرس API تنظیم نشده است");

  const url = new URL("admin/market-prices/import/template", `${apiBase}/`);
  if (hubId != null) url.searchParams.set("hubId", String(hubId));

  const res = await fetch(url.toString(), { credentials: "include" });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message || "دانلود قالب اکسل ناموفق بود");
  }

  const blob = await res.blob();
  const suffix = hubId != null ? `-hub-${hubId}` : "";
  triggerBrowserDownload(blob, `hub-prices-template${suffix}.xlsx`);
};

const AdminMarketPriceImportDialog = ({
  hubs,
  defaultHubId,
  onImported,
}: {
  hubs: MarketHubOption[];
  defaultHubId?: number | null;
  onImported: () => void;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [hubId, setHubId] = useState<string>(defaultHubId != null ? String(defaultHubId) : "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<PriceImportResult | null>(null);

  useEffect(() => {
    if (open && defaultHubId != null) setHubId(String(defaultHubId));
  }, [open, defaultHubId]);

  const downloadTemplate = useMutation({
    mutationFn: () => downloadHubPricesTemplate(hubId ? Number(hubId) : undefined),
    onSuccess: () => toast.success("قالب اکسل دانلود شد"),
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در دانلود قالب"),
  });

  const importPrices = useMutation({
    mutationFn: async () => {
      if (!selectedFile) throw new Error("فایل انتخاب نشده است.");
      const formData = new FormData();
      formData.append("file", selectedFile);
      return apiForm.post<{ status?: string; message?: string; data?: PriceImportResult }>(
        "/admin/market-prices/import",
        {
          body: formData,
          params: hubId ? { hubId: Number(hubId) } : undefined,
        },
      );
    },
    onSuccess: (res) => {
      if (res.status !== "success" || !res.data) {
        toast.error(res.message || "ورود اکسل ناموفق بود");
        return;
      }
      setImportResult(res.data);
      const changed = res.data.created + res.data.updated;
      if (changed > 0) {
        toast.success(res.message || "قیمت‌ها وارد شدند");
        onImported();
      } else {
        toast.error(res.message || "هیچ قیمتی وارد نشد");
      }
      if (res.data.errors.length > 0 && changed > 0) {
        toast.warning(`${res.data.errors.length} ردیف با خطا مواجه شد`);
      }
      if (changed > 0 && res.data.errors.length === 0) {
        setOpen(false);
        setSelectedFile(null);
        setImportResult(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ورود اکسل"),
  });

  const hubOptions = [
    { value: "", label: "همه هاب‌ها" },
    ...hubs.map((hub) => ({ value: String(hub.id), label: hub.name })),
  ];
  const isBusy = downloadTemplate.isPending || importPrices.isPending;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setSelectedFile(null);
          setImportResult(null);
          if (fileInputRef.current) fileInputRef.current.value = "";
        }
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="outline" className="gap-1.5 shrink-0">
          <FileSpreadsheet className="size-4" />
          ورود از اکسل
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>ورود قیمت از اکسل</DialogTitle>
          <DialogDescription>
            هاب را انتخاب کنید، قالب را دانلود کنید و فقط ستون‌های قیمت را برای محصولاتی که می‌خواهید
            به‌روزرسانی شوند پر کنید. برای عرضه و تقاضا ستون isSupplyDemand را ۱ بگذارید یا در یکی از ستون‌های قیمت بنویسید «عرضه و تقاضا». ردیف‌های بدون حداقل و حداکثر قیمت و بدون عرضه و تقاضا نادیده گرفته می‌شوند.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <AdminSelectField
            label="هاب"
            value={hubId || null}
            onChange={(value) => setHubId(value ?? "")}
            options={hubOptions}
            disabled={isBusy}
            placeholder="انتخاب هاب"
          />

          <div className="flex flex-wrap gap-2">
          <Button
              type="button"
              variant="secondary"
              size="sm"
              className="gap-1.5"
              disabled={isBusy}
              onClick={() => downloadTemplate.mutate()}
            >
              {downloadTemplate.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Download className="size-4" />
              )}
              دانلود قالب اکسل
            </Button>
          </div>

          <div className="rounded-lg border border-dashed p-4 space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
              className="hidden"
              onChange={(event) => {
                setSelectedFile(event.target.files?.[0] ?? null);
                setImportResult(null);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="size-4" />
              انتخاب فایل اکسل
          </Button>
            {selectedFile ? (
              <p className="text-sm text-muted-foreground">{selectedFile.name}</p>
            ) : (
              <p className="text-sm text-muted-foreground">فایلی انتخاب نشده است</p>
            )}
        </div>

          {importResult && importResult.errors.length > 0 ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 space-y-2 max-h-40 overflow-y-auto">
              <p className="text-sm font-medium text-destructive">
                {importResult.created} ایجاد، {importResult.updated} به‌روزرسانی — {importResult.errors.length} خطا
              </p>
              <ul className="text-xs text-muted-foreground space-y-1">
                {importResult.errors.slice(0, 10).map((error) => (
                  <li key={`${error.rowNumber}-${error.message}`}>
                    ردیف {error.rowNumber}: {error.message}
                  </li>
                ))}
              </ul>
      </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button type="button" variant="ghost" disabled={isBusy} onClick={() => setOpen(false)}>
            بستن
          </Button>
          <Button
            type="button"
            disabled={!selectedFile || isBusy}
            onClick={() => importPrices.mutate()}
          >
            {importPrices.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            بارگذاری و ثبت
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const AdminTrackedItemHistory = ({ trackedItemId }: { trackedItemId: number }) => {
  const historyQuery = useQuery({
    queryKey: ["admin", "market-prices", "tracked-item-history", trackedItemId],
    queryFn: async () => {
      const response = await adminApi.get<{ entries?: PriceHistoryEntry[] }>(
        `market-prices/tracked-items/${trackedItemId}/history`,
      );
      return response.data?.entries ?? [];
    },
  });

  const entries = historyQuery.data ?? [];

  if (historyQuery.isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-14 animate-pulse rounded-xl bg-muted/60" />
        ))}
      </div>
    );
  }

  if (entries.length <= 1) {
    return (
      <p className="rounded-xl border border-dashed px-4 py-6 text-center text-xs text-muted-foreground">
        هنوز تاریخچه تغییر قیمت ثبت نشده است.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">تاریخچه تغییرات قیمت</p>
      <ul className="space-y-2">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5",
              entry.isActive && "border-primary/25 bg-primary/[0.04]",
            )}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">
                  {entry.isSupplyDemand === true || entry.isSupplyDemand === 1
                    ? "عرضه و تقاضا"
                    : formatAdminToman(entry.comparablePrice ?? entry.referencePrice)}
                </p>
                {entry.isActive ? (
                  <Badge variant="default" className="text-[9px]">
                    فعلی
                  </Badge>
                ) : null}
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {toPersianDate(entry.effectiveDate)}
              </p>
              {entry.isSupplyDemand === true || entry.isSupplyDemand === 1 ? null : (
              <p className="text-[11px] text-muted-foreground" dir="ltr">
                {formatAdminToman(entry.minPrice)} — {formatAdminToman(entry.maxPrice)}
              </p>
              )}
              {(entry.weeksDistance != null
                ? entry.weeksDistance > 1
                : entry.changeType === "latest-official") ? (
                <p className="mt-0.5 text-[10px] font-medium text-amber-700">
                  نسبت به آخرین نرخ رسمی
                </p>
              ) : null}
            </div>
            <div className="shrink-0 text-end">
              {entry.changePercent != null && entry.changeDirection !== "neutral" ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 text-xs font-semibold",
                    entry.changeDirection === "down" ? "text-emerald-700" : "text-destructive",
                  )}
                >
                  {entry.changeDirection === "down" ? (
                    <TrendingDown className="size-3.5" aria-hidden />
                  ) : (
                    <TrendingUp className="size-3.5" aria-hidden />
                  )}
                  {entry.changePercent.toLocaleString("fa-IR")}٪
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

type GridPriceDraft = {
  min: string;
  max: string;
  reference: string;
  changePercent: string;
  supplyDemand: boolean;
};

const toDateInputValue = (value?: string | null) => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const parseDraftNumber = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(toLatinDigits(trimmed));
  return Number.isFinite(parsed) ? parsed : null;
};

const draftMatchesLatestSnapshot = (
  item: HubTrackedItem,
  draft: GridPriceDraft,
  gridDate: string,
) => {
  if (toDateInputValue(item.latestEffectiveDate) !== gridDate) return false;

  const latestSupply = item.latestIsSupplyDemand === true || item.latestIsSupplyDemand === 1;
  if (draft.supplyDemand !== latestSupply) return false;
  if (draft.supplyDemand) return true;

  const latestMin = item.latestMinPrice != null ? Number(item.latestMinPrice) : null;
  const latestMax = item.latestMaxPrice != null ? Number(item.latestMaxPrice) : null;
  const latestReference =
    item.latestReferencePrice != null ? Number(item.latestReferencePrice) : null;
  const latestChange =
    item.latestChangePercent != null ? Number(item.latestChangePercent) : null;

  return (
    parseDraftNumber(draft.min) === latestMin &&
    parseDraftNumber(draft.max) === latestMax &&
    parseDraftNumber(draft.reference) === latestReference &&
    parseDraftNumber(draft.changePercent) === latestChange
  );
};

const buildTrackedItemSnapshotBody = (
  item: HubTrackedItem,
  draft: GridPriceDraft,
  gridDate: string,
) => {
  if (draft.supplyDemand) {
    return {
      hubId: item.hubId,
      commodityId: item.commodityId,
      variantId: item.variantId ?? null,
      minPrice: 0,
      maxPrice: 0,
      referencePrice: null,
      changePercent: null,
      isSupplyDemand: true,
      effectiveDate: gridDate,
      source: "MANUAL" as const,
    };
  }

  const minRaw = draft.min.trim();
  const maxRaw = draft.max.trim();
  if (!minRaw && !maxRaw) return null;

  const min = Number(toLatinDigits(minRaw));
  const max = Number(toLatinDigits(maxRaw));
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    throw new Error(`قیمت «${item.commodityName}» نامعتبر است.`);
  }
  if (min > max) {
    throw new Error(`حداقل قیمت «${item.commodityName}» نباید بیشتر از حداکثر باشد.`);
  }

  const changeRaw = draft.changePercent.trim();
  let changePercent: number | null = null;
  if (changeRaw) {
    const parsed = Number(toLatinDigits(changeRaw));
    if (!Number.isFinite(parsed) || parsed < -1000 || parsed > 1000) {
      throw new Error(`درصد تغییر «${item.commodityName}» نامعتبر است.`);
    }
    changePercent = parsed;
  }

  return {
    hubId: item.hubId,
    commodityId: item.commodityId,
    variantId: item.variantId ?? null,
    minPrice: min,
    maxPrice: max,
    referencePrice: draft.reference.trim() ? Number(toLatinDigits(draft.reference)) : null,
    changePercent,
    isSupplyDemand: false,
    effectiveDate: gridDate,
    source: "MANUAL" as const,
  };
};

type AdminMarketPriceProductCardProps = {
  item: HubTrackedItem;
  draft: GridPriceDraft;
  expanded: boolean;
  onToggleExpand: () => void;
  onDraftChange: (patch: Partial<GridPriceDraft>) => void;
  onUpdateTracked: (patch: {
    isFeatured?: boolean;
    isActive?: boolean;
    displayOrder?: number;
    landingOrder?: number;
  }) => void;
  onMove: (direction: -1 | 1) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  isReordering: boolean;
  onDelete: () => void;
  onSave: () => void;
  isUpdating: boolean;
  isDeleting: boolean;
  isSaving: boolean;
};

const AdminMarketPriceProductCard = ({
  item,
  draft,
  expanded,
  onToggleExpand,
  onDraftChange,
  onUpdateTracked,
  onMove,
  canMoveUp,
  canMoveDown,
  isReordering,
  onDelete,
  onSave,
  isUpdating,
  isDeleting,
  isSaving,
}: AdminMarketPriceProductCardProps) => {
  const [orderDraft, setOrderDraft] = useState(String(item.displayOrder ?? 0));
  const [landingOrderDraft, setLandingOrderDraft] = useState(String(item.landingOrder ?? 0));
  const latestIsSupplyDemand =
    item.latestIsSupplyDemand === true || item.latestIsSupplyDemand === 1;
  const latestPrice =
    item.latestReferencePrice ??
    (item.latestMinPrice != null && item.latestMaxPrice != null
      ? (Number(item.latestMinPrice) + Number(item.latestMaxPrice)) / 2
      : null);
  const marketVisible = item.isActive !== false;

  useEffect(() => {
    setOrderDraft(String(item.displayOrder ?? 0));
  }, [item.displayOrder]);

  useEffect(() => {
    setLandingOrderDraft(String(item.landingOrder ?? 0));
  }, [item.landingOrder]);

  const commitDisplayOrder = () => {
    const next = Math.max(0, Number(toLatinDigits(orderDraft)) || 0);
    setOrderDraft(String(next));
    if (next === item.displayOrder) return;
    onUpdateTracked({ displayOrder: next });
  };

  const commitLandingOrder = () => {
    const next = Math.max(0, Number(toLatinDigits(landingOrderDraft)) || 0);
    setLandingOrderDraft(String(next));
    if (next === item.landingOrder) return;
    onUpdateTracked({ landingOrder: next });
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border bg-background shadow-sm transition-colors",
        !marketVisible && "border-dashed bg-muted/20",
        expanded && "ring-1 ring-primary/20",
      )}
    >
      <div className="flex flex-col gap-3 p-3 sm:p-4">
        <div className="flex items-start gap-2">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-start gap-3 text-right transition-colors hover:opacity-90"
          onClick={onToggleExpand}
        >
          {item.commodityIcon ? (
            <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border">
              <Image
                src={resolveStorageUrl(item.commodityIcon) ?? ""}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border bg-muted/40">
              <Package className="size-4 text-muted-foreground" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="text-sm font-semibold">{item.commodityName}</p>
              {item.variantName ? (
                <span className="text-[11px] text-muted-foreground">({item.variantName})</span>
              ) : null}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              {!item.latestEffectiveDate ? (
                <Badge variant="outline" className="text-[10px] text-amber-700">
                  بدون قیمت
                </Badge>
              ) : null}
            </div>
            {item.latestEffectiveDate ? (
              <p className="mt-1.5 text-xs text-muted-foreground">
                آخرین:{" "}
                <span className="font-medium text-foreground">
                  {latestIsSupplyDemand ? "عرضه و تقاضا" : formatAdminToman(latestPrice)}
                </span>
                <span className="mx-1">·</span>
                {toPersianDate(item.latestEffectiveDate)}
              </p>
            ) : null}
          </div>

          <ChevronDown
            className={cn(
              "size-5 shrink-0 text-muted-foreground transition-transform",
              expanded && "rotate-180",
            )}
          />
        </button>
          <div className="flex shrink-0 flex-col gap-1">
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="size-8"
              disabled={!canMoveUp || isReordering || isUpdating}
              aria-label="انتقال به بالا"
              onClick={() => onMove(-1)}
            >
              <ChevronUp className="size-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="size-8"
              disabled={!canMoveDown || isReordering || isUpdating}
              aria-label="انتقال به پایین"
              onClick={() => onMove(1)}
            >
              <ChevronDown className="size-4" />
            </Button>
          </div>
        </div>

        <div
          className="grid grid-cols-1 gap-2 border-t pt-3 sm:grid-cols-2"
          onClick={(event) => event.stopPropagation()}
        >
          <label
            className={cn(
              "flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5",
              marketVisible ? "border-emerald-200 bg-emerald-50/50" : "border-amber-200 bg-amber-50/40",
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              {marketVisible ? (
                <Eye className="size-4 shrink-0 text-emerald-700" />
              ) : (
                <EyeOff className="size-4 shrink-0 text-amber-700" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-medium">نمایش در بازار</p>
                <p className="text-[10px] text-muted-foreground">
                  {marketVisible ? "در اپ دیده می‌شود" : "موقتاً مخفی"}
                </p>
              </div>
            </div>
            <Switch
              checked={marketVisible}
              disabled={isUpdating}
              onCheckedChange={(next) => onUpdateTracked({ isActive: next })}
            />
          </label>

          <label className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-xs font-medium">نمایش در لندینگ</p>
              <p className="text-[10px] text-muted-foreground">کاروسل صفحه اصلی</p>
            </div>
            <Switch
              checked={item.isFeatured}
              disabled={isUpdating}
              onCheckedChange={(next) => onUpdateTracked({ isFeatured: next })}
            />
          </label>

          <div
            className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 sm:col-span-2"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-xs font-medium">ترتیب در صفحه قیمت</p>
              <p className="text-[10px] text-muted-foreground">عدد کمتر، بالاتر در لیست قیمت</p>
            </div>
            <Input
              value={orderDraft}
              onChange={(event) => setOrderDraft(event.target.value)}
              onBlur={commitDisplayOrder}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  (event.target as HTMLInputElement).blur();
                }
              }}
              disabled={isUpdating}
              dir="ltr"
              inputMode="numeric"
              className="h-8 w-20 text-center"
              aria-label="ترتیب در صفحه قیمت"
            />
          </div>

          {item.isFeatured ? (
            <div
              className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 sm:col-span-2"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="min-w-0">
                <p className="text-xs font-medium">ترتیب در صفحه اصلی</p>
              </div>
              <Input
                value={landingOrderDraft}
                onChange={(event) => setLandingOrderDraft(event.target.value)}
                onBlur={commitLandingOrder}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    (event.target as HTMLInputElement).blur();
                  }
                }}
                disabled={isUpdating}
                dir="ltr"
                inputMode="numeric"
                className="h-8 w-20 text-center"
                aria-label="ترتیب در صفحه اصلی"
              />
            </div>
          ) : null}
        </div>

        <div className="flex justify-end border-t pt-2">
          <Button
            type="button"
            size="sm"
            variant={expanded ? "secondary" : "outline"}
            className="h-8 gap-1.5 text-xs"
            onClick={onToggleExpand}
          >
            <History className="size-3.5" />
            {expanded ? "بستن قیمت و تاریخچه" : "ویرایش قیمت و تاریخچه"}
          </Button>
        </div>
      </div>

      {expanded ? (
        <div className="space-y-4 border-t bg-muted/10 px-3 py-4 sm:px-4">
          <div>
            <p className="mb-3 text-xs font-semibold text-muted-foreground">قیمت برای تاریخ انتخاب‌شده</p>
            <label
              className="mb-3 flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="min-w-0">
                <p className="text-xs font-medium">عرضه و تقاضا</p>
                <p className="text-[10px] text-muted-foreground">
                  به‌جای حداقل، حداکثر و میانگین، فقط «عرضه و تقاضا» نمایش داده می‌شود و درصد تغییر مخفی است.
                </p>
              </div>
              <Switch
                checked={draft.supplyDemand}
                onCheckedChange={(next) =>
                  onDraftChange({
                    supplyDemand: next,
                    ...(next ? { changePercent: "" } : {}),
                  })
                }
              />
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label className="text-xs">حداقل قیمت</Label>
                <Input
                  value={draft.min}
                  onChange={(event) => onDraftChange({ min: event.target.value })}
                  dir="ltr"
                  inputMode="decimal"
                  placeholder="۰"
                  disabled={draft.supplyDemand}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">حداکثر قیمت</Label>
                <Input
                  value={draft.max}
                  onChange={(event) => onDraftChange({ max: event.target.value })}
                  dir="ltr"
                  inputMode="decimal"
                  placeholder="۰"
                  disabled={draft.supplyDemand}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">قیمت مرجع (اختیاری)</Label>
                <Input
                  value={draft.reference}
                  onChange={(event) => onDraftChange({ reference: event.target.value })}
                  dir="ltr"
                  inputMode="decimal"
                  placeholder="—"
                  disabled={draft.supplyDemand}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">درصد تغییر</Label>
                <Input
                  value={draft.changePercent}
                  onChange={(event) => onDraftChange({ changePercent: event.target.value })}
                  dir="ltr"
                  inputMode="decimal"
                  placeholder="مثلاً ۵ یا ۳-"
                  disabled={draft.supplyDemand}
                />
              </div>
            </div>
          </div>

          <AdminTrackedItemHistory trackedItemId={item.id} />

          <div className="flex items-center justify-between gap-2 border-t pt-3">
            <Button
              type="button"
              size="sm"
              className="gap-1.5"
              disabled={isSaving}
              onClick={onSave}
            >
              {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
              ذخیره این محصول
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              disabled={isDeleting}
              onClick={onDelete}
            >
              {isDeleting ? <Loader2 className="size-4 animate-spin" /> : null}
              حذف از هاب
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const AdminMarketPricesPage = () => {
  const queryClient = useQueryClient();
  const [hubProvinceId, setHubProvinceId] = useState<string>("");
  const [hubCityId, setHubCityId] = useState<string>("");
  const [hubName, setHubName] = useState("");
  const [hubSortOrder, setHubSortOrder] = useState("0");
  const [hubIsActive, setHubIsActive] = useState(true);
  const [hubPublishDeadline, setHubPublishDeadline] = useState("");
  const [selectedHubId, setSelectedHubId] = useState<number | null>(null);
  const [editHubPublishDeadline, setEditHubPublishDeadline] = useState("");
  const [trackMode, setTrackMode] = useState<"existing" | "new">("existing");
  const [commoditySearch, setCommoditySearch] = useState("");
  const [selectedCommodityId, setSelectedCommodityId] = useState<number | null>(null);
  const [productName, setProductName] = useState("");
  const [productUnit, setProductUnit] = useState("KG");
  const [productSortOrder, setProductSortOrder] = useState("0");
  const [productIsFeatured, setProductIsFeatured] = useState(false);
  const [productIconFile, setProductIconFile] = useState<File | null>(null);
  const [expandedItemId, setExpandedItemId] = useState<number | null>(null);
  const [trackedItemSearch, setTrackedItemSearch] = useState("");
  const [hubSearch, setHubSearch] = useState("");
  const [gridDate, setGridDate] = useState(todayDateInput());
  const [gridDrafts, setGridDrafts] = useState<Record<number, GridPriceDraft>>({});
  const debouncedCommoditySearch = useDebounce(commoditySearch.trim(), ADMIN_SEARCH_DEBOUNCE_MS);
  const { data: provinces = [] } = useProvinces();
  const { data: cities = [] } = useCities(Number(hubProvinceId) || undefined);

  const hubsQuery = useQuery({
    queryKey: ["admin", "market-prices", "hubs"],
    queryFn: async () => {
      const response = await adminApi.get<MarketHubOption[]>("market-prices/hubs");
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const trackedItemsQuery = useQuery({
    queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
    enabled: selectedHubId != null,
    queryFn: async () => {
      const response = await adminApi.get<HubTrackedItem[]>(
        `market-prices/hubs/${selectedHubId}/tracked-items`,
      );
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const commoditiesQuery = useQuery({
    queryKey: ["admin", "market-prices", "commodities", debouncedCommoditySearch],
    enabled: trackMode === "existing",
    queryFn: async () => {
      const response = await adminApi.get<{
        data: MarketCommodityOption[];
      }>("market-prices/commodities", {
        page: 0,
        limit: 40,
        ...(debouncedCommoditySearch ? { q: debouncedCommoditySearch } : {}),
      });
      const payload = response.data;
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.data) ? payload.data : [];
    },
  });

  const createHubMutation = useMutation({
    mutationFn: async () => {
      const cityName = cityOptions.find((city) => city.value === hubCityId)?.label ?? "";
      const resolvedName = hubName.trim() || cityName.trim();
      if (!resolvedName) throw new Error("نام هاب یا شهر الزامی است.");

      return adminApi.create("market-prices/hubs", {
        name: resolvedName,
        provinceId: hubProvinceId ? Number(hubProvinceId) : null,
        cityId: hubCityId ? Number(hubCityId) : null,
        sortOrder: Number(hubSortOrder) || 0,
        isActive: hubIsActive,
        publishDeadline: hubPublishDeadline || null,
      });
    },
    onSuccess: async () => {
      toast.success("هاب با موفقیت ایجاد شد.");
      setHubName("");
      setHubSortOrder("0");
      setHubIsActive(true);
      setHubPublishDeadline("");
      await queryClient.invalidateQueries({ queryKey: ["admin", "market-prices", "hubs"] });
    },
  });

  const updateHubStatusMutation = useMutation({
    mutationFn: async ({ hubId, isActive }: { hubId: number; isActive: boolean }) =>
      adminApi.update("market-prices/hubs", hubId, { isActive }),
    onSuccess: async () => {
      toast.success("وضعیت هاب به‌روزرسانی شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "market-prices", "hubs"] });
    },
  });

  const updateHubDeadlineMutation = useMutation({
    mutationFn: async ({
      hubId,
      publishDeadline,
    }: {
      hubId: number;
      publishDeadline: string | null;
    }) =>
      adminApi.update<{ id: number; publishDeadline?: string | null }, { publishDeadline: string | null }>(
        "market-prices/hubs",
        hubId,
        { publishDeadline },
      ),
    onSuccess: async (response, variables) => {
      const saved =
        response?.data?.publishDeadline != null
          ? toIsoStringOrEmpty(response.data.publishDeadline)
          : variables.publishDeadline ?? "";
      setEditHubPublishDeadline(saved);
      toast.success("زمان انقضای قیمت‌های هاب ذخیره شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "market-prices", "hubs"] });
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "ذخیره زمان انقضا انجام نشد"),
  });

  const deleteHubMutation = useMutation({
    mutationFn: async (hubId: number) => adminApi.remove("market-prices/hubs", hubId),
    onSuccess: async (_data, hubId) => {
      toast.success("هاب حذف شد.");
      if (selectedHubId === hubId) setSelectedHubId(null);
      await queryClient.invalidateQueries({ queryKey: ["admin", "market-prices", "hubs"] });
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async () => {
      if (!selectedHubId) throw new Error("ابتدا یک هاب انتخاب کنید.");
      if (!productName.trim()) throw new Error("نام محصول الزامی است.");

      const formData = new FormData();
      formData.append("name", productName.trim());
      formData.append("unit", productUnit);
      formData.append("sortOrder", String(Number(productSortOrder) || 0));
      formData.append("isActive", "true");
      if (productIconFile) formData.append("icon", productIconFile);

      const created = await apiForm.post<{ data?: { id?: number } }>(
        "/admin/market-prices/commodities",
        { body: formData },
      );

      const commodityId = Number(created?.data?.id ?? 0);
      if (!commodityId) throw new Error("شناسه محصول ایجاد نشد.");

      await adminApi.post(`market-prices/hubs/${selectedHubId}/tracked-items`, {
        commodityId,
        displayOrder: Number(productSortOrder) || 0,
        isFeatured: productIsFeatured,
      });
    },
    onSuccess: async () => {
      toast.success("محصول جدید ساخته و به هاب اضافه شد.");
      setProductName("");
      setProductUnit("KG");
      setProductSortOrder("0");
      setProductIsFeatured(false);
      setProductIconFile(null);
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "commodities"],
      });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ایجاد محصول"),
  });

  const trackExistingMutation = useMutation({
    mutationFn: async () => {
      if (!selectedHubId) throw new Error("ابتدا یک هاب انتخاب کنید.");
      if (!selectedCommodityId) throw new Error("یک محصول از لیست انتخاب کنید.");

      await adminApi.post(`market-prices/hubs/${selectedHubId}/tracked-items`, {
        commodityId: selectedCommodityId,
        displayOrder: Number(productSortOrder) || 0,
        isFeatured: productIsFeatured,
      });
    },
    onSuccess: async () => {
      toast.success("محصول به هاب اضافه شد.");
      setSelectedCommodityId(null);
      setCommoditySearch("");
      setProductSortOrder("0");
      setProductIsFeatured(false);
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
      });
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "افزودن محصول به هاب انجام نشد"),
  });

  const updateTrackedMutation = useMutation({
    mutationFn: async ({
      trackedItemId,
      isFeatured,
      isActive,
      displayOrder,
      landingOrder,
    }: {
      trackedItemId: number;
      isFeatured?: boolean;
      isActive?: boolean;
      displayOrder?: number;
      landingOrder?: number;
    }) =>
      adminApi.patch(`market-prices/tracked-items/${trackedItemId}`, {
        ...(isFeatured !== undefined ? { isFeatured } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
        ...(displayOrder !== undefined ? { displayOrder } : {}),
        ...(landingOrder !== undefined ? { landingOrder } : {}),
      }),
    onSuccess: async () => {
      toast.success("وضعیت محصول به‌روزرسانی شد.");
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "landing-items"],
      });
    },
  });

  const reorderTrackedMutation = useMutation({
    mutationFn: async (orderedIds: number[]) => {
      if (!selectedHubId) throw new Error("ابتدا یک هاب انتخاب کنید.");
      return adminApi.post(`market-prices/hubs/${selectedHubId}/tracked-items/order`, { orderedIds });
    },
    onSuccess: async () => {
      toast.success("ترتیب صفحه قیمت ذخیره شد.");
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
      });
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "ذخیره ترتیب انجام نشد"),
  });

  const landingItemsQuery = useQuery({
    queryKey: ["admin", "market-prices", "landing-items"],
    queryFn: async () => {
      const response = await adminApi.get<LandingTrackedItem[]>("market-prices/landing-items");
      return Array.isArray(response.data) ? response.data : [];
    },
  });
  const landingItems = landingItemsQuery.data ?? [];

  const reorderLandingMutation = useMutation({
    mutationFn: async (orderedIds: number[]) =>
      adminApi.post("market-prices/landing-items/order", { orderedIds }),
    onSuccess: async () => {
      toast.success("ترتیب قیمت صفحه اصلی ذخیره شد.");
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "landing-items"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
      });
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "ذخیره ترتیب صفحه اصلی انجام نشد"),
  });

  const deleteTrackedMutation = useMutation({
    mutationFn: async (trackedItemId: number) =>
      adminApi.remove("market-prices/tracked-items", trackedItemId),
    onSuccess: async () => {
      toast.success("محصول از هاب حذف شد.");
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
      });
    },
  });

  const saveGridMutation = useMutation({
    mutationFn: async (items: HubTrackedItem[]) => {
      const payloads = items
        .map((item) => {
          const draft = gridDrafts[item.id];
          if (!draft) return null;
          if (draftMatchesLatestSnapshot(item, draft, gridDate)) return null;
          const body = buildTrackedItemSnapshotBody(item, draft, gridDate);
          if (!body) return null;
          return { item, body };
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry != null);

      if (payloads.length === 0) {
        throw new Error("تغییری برای ذخیره وجود ندارد.");
      }

      for (const entry of payloads) {
        await adminApi.post("market-prices/snapshots", entry.body);
      }
      return payloads.length;
    },
    onSuccess: async (count) => {
      toast.success(`${count.toLocaleString("fa-IR")} قیمت برای تاریخ انتخاب‌شده ذخیره شد.`);
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-item-history"],
      });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ذخیره قیمت‌ها"),
  });

  const saveItemMutation = useMutation({
    mutationFn: async (item: HubTrackedItem) => {
      const draft = gridDrafts[item.id];
      if (!draft) {
        throw new Error(`برای «${item.commodityName}» قیمت وارد نشده است.`);
      }
      const body = buildTrackedItemSnapshotBody(item, draft, gridDate);
      if (!body) {
        throw new Error(`برای «${item.commodityName}» قیمت وارد نشده است.`);
      }
      await adminApi.post("market-prices/snapshots", body);
      return item.commodityName;
    },
    onSuccess: async (commodityName) => {
      toast.success(`قیمت «${commodityName}» ذخیره شد.`);
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-item-history"],
      });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ذخیره قیمت"),
  });

  const hubs = hubsQuery.data ?? EMPTY_MARKET_HUBS;
  const trackedItems = trackedItemsQuery.data ?? EMPTY_TRACKED_ITEMS;
  const commodities = commoditiesQuery.data ?? EMPTY_COMMODITIES;
  const selectedHub = hubs.find((hub) => hub.id === selectedHubId) ?? null;
  const provinceOptions = provinces.map((p) => ({ value: String(p.id), label: p.name }));
  const cityOptions = cities.map((c) => ({ value: String(c.id), label: c.name }));
  const hubOptions = hubs.map((hub) => ({ value: String(hub.id), label: hub.name }));
  const trackedCommodityIds = useMemo(
    () => new Set(trackedItems.map((item) => item.commodityId)),
    [trackedItems],
  );
  const availableCommodities = useMemo(
    () => commodities.filter((item) => !trackedCommodityIds.has(item.id)),
    [commodities, trackedCommodityIds],
  );
  const normalizedTrackedSearch = trackedItemSearch.trim();
  const visibleTrackedItems = useMemo(() => {
    if (!normalizedTrackedSearch) return trackedItems;
    return trackedItems.filter(
      (item) =>
        persianIncludes(item.commodityName, normalizedTrackedSearch) ||
        persianIncludes(item.variantName ?? "", normalizedTrackedSearch),
    );
  }, [trackedItems, normalizedTrackedSearch]);

  const moveTrackedItem = (itemId: number, direction: -1 | 1) => {
    const visibleIndex = visibleTrackedItems.findIndex((item) => item.id === itemId);
    const neighbor = visibleTrackedItems[visibleIndex + direction];
    if (visibleIndex < 0 || !neighbor) return;

    const orderedIds = trackedItems.map((item) => item.id);
    const from = orderedIds.indexOf(itemId);
    const to = orderedIds.indexOf(neighbor.id);
    if (from < 0 || to < 0) return;

    orderedIds.splice(from, 1);
    orderedIds.splice(to, 0, itemId);
    reorderTrackedMutation.mutate(orderedIds);
  };

  const moveLandingItem = (itemId: number, direction: -1 | 1) => {
    const index = landingItems.findIndex((item) => item.id === itemId);
    const neighbor = landingItems[index + direction];
    if (index < 0 || !neighbor) return;

    const orderedIds = landingItems.map((item) => item.id);
    orderedIds.splice(index, 1);
    orderedIds.splice(index + direction, 0, itemId);
    reorderLandingMutation.mutate(orderedIds);
  };

  const normalizedHubSearch = hubSearch.trim();
  const visibleHubs = useMemo(() => {
    if (!normalizedHubSearch) return hubs;
    return hubs.filter((hub) => persianIncludes(hub.name, normalizedHubSearch));
  }, [hubs, normalizedHubSearch]);

  useEffect(() => {
    if (selectedHubId != null) return;
    if (hubs.length === 0) return;
    setSelectedHubId(hubs[0]!.id);
  }, [hubs, selectedHubId]);

  useEffect(() => {
    // Only hydrate from server when switching hub — avoid clobbering in-progress edits on refetch.
    setEditHubPublishDeadline(toIsoStringOrEmpty(selectedHub?.publishDeadline));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally depend on hub id only
  }, [selectedHub?.id]);

  const [prevSelectedHubId, setPrevSelectedHubId] = useState(selectedHubId);
  if (selectedHubId !== prevSelectedHubId) {
    setPrevSelectedHubId(selectedHubId);
    setExpandedItemId(null);
    setGridDrafts({});
    setTrackedItemSearch("");
  }

  useEffect(() => {
    setGridDrafts((prev) => {
      const next: Record<number, GridPriceDraft> = {};
      let changed = Object.keys(prev).length !== trackedItems.length;

      for (const item of trackedItems) {
        const existing = prev[item.id];
        if (existing) {
          next[item.id] = existing;
          continue;
        }
        changed = true;
        const supplyDemand = item.latestIsSupplyDemand === true || item.latestIsSupplyDemand === 1;
        next[item.id] = {
          min: !supplyDemand && item.latestMinPrice != null ? String(Number(item.latestMinPrice)) : "",
          max: !supplyDemand && item.latestMaxPrice != null ? String(Number(item.latestMaxPrice)) : "",
          reference:
            !supplyDemand && item.latestReferencePrice != null
              ? String(Number(item.latestReferencePrice))
              : "",
          changePercent:
            !supplyDemand && item.latestChangePercent != null
              ? String(Number(item.latestChangePercent))
              : "",
          supplyDemand,
        };
      }

      if (!changed) {
        for (const key of Object.keys(prev)) {
          if (next[Number(key)] == null) {
            changed = true;
            break;
          }
        }
      }

      return changed ? next : prev;
    });
  }, [trackedItems]);

  const updateGridDraft = (itemId: number, patch: Partial<GridPriceDraft>) => {
    setGridDrafts((prev) => ({
      ...prev,
      [itemId]: {
        min: prev[itemId]?.min ?? "",
        max: prev[itemId]?.max ?? "",
        reference: prev[itemId]?.reference ?? "",
        changePercent: prev[itemId]?.changePercent ?? "",
        supplyDemand: prev[itemId]?.supplyDemand ?? false,
        ...patch,
      },
    }));
  };

  const renderHubCreateForm = () => (
    <div className="rounded-xl border bg-card p-4 space-y-4">
      <div className="flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Plus className="size-4" />
        </div>
        <div>
          <h3 className="text-sm font-semibold">هاب جدید</h3>
          <p className="text-xs text-muted-foreground">انتخاب شهر و ساخت میدان قیمت</p>
        </div>
      </div>

      <div className="grid gap-3">
        <AdminSelectField
          label="استان"
          value={hubProvinceId || null}
          onChange={(value) => {
            setHubProvinceId(value ?? "");
            setHubCityId("");
          }}
          options={provinceOptions}
        />
        <AdminSelectField
          label="شهر"
          value={hubCityId || null}
          onChange={(value) => setHubCityId(value ?? "")}
          options={cityOptions}
        />
        <AdminTextField label="عنوان (اختیاری)" value={hubName} onChange={setHubName} />
        <AdminTextField
          label="ترتیب نمایش"
          value={hubSortOrder}
          onChange={setHubSortOrder}
          dir="ltr"
        />
        <div className="space-y-1">
          <PersianDateTimePicker
            label="انقضای قیمت‌ها"
            value={hubPublishDeadline || null}
            onChange={setHubPublishDeadline}
            onClear={() => setHubPublishDeadline("")}
          />
          <p className="text-[11px] text-muted-foreground">
            خالی = بدون انقضا. پس از این زمان، لیست قیمت هاب منقضی نمایش داده می‌شود.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={hubIsActive} onCheckedChange={setHubIsActive} />
          فعال
        </label>
        <Button
          size="sm"
          className="gap-1.5"
          onClick={() => createHubMutation.mutate()}
          disabled={createHubMutation.isPending || !hubCityId}
        >
          {createHubMutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Plus className="size-4" />
          )}
          ایجاد هاب
          </Button>
      </div>
    </div>
  );

  const renderHubList = () => (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <MapPin className="size-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">هاب‌ها</h3>
            <p className="text-xs text-muted-foreground">{hubs.length.toLocaleString("fa-IR")} مورد</p>
          </div>
        </div>
      </div>

      {hubs.length > 0 ? (
        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={hubSearch}
            onChange={(event) => setHubSearch(event.target.value)}
            placeholder="جستجوی هاب..."
            className="pr-9 pl-9"
          />
          {hubSearch ? (
            <button
              type="button"
              onClick={() => setHubSearch("")}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="پاک کردن جستجو"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
      ) : null}

      {hubsQuery.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-14 animate-pulse rounded-xl bg-muted/60" />
        ))}
      </div>
      ) : hubs.length === 0 ? (
        <div className="rounded-xl border border-dashed px-4 py-8 text-center">
          <p className="text-sm text-muted-foreground">هنوز هابی ثبت نشده است.</p>
        </div>
      ) : visibleHubs.length === 0 ? (
        <div className="rounded-xl border border-dashed px-4 py-8 text-center">
          <p className="text-sm text-muted-foreground">هابی با این جستجو پیدا نشد.</p>
        </div>
      ) : (
        <div className="max-h-[28rem] space-y-2 overflow-y-auto pe-1">
          {visibleHubs.map((hub) => {
            const selected = selectedHubId === hub.id;
            return (
              <div
                key={hub.id}
                className={cn(
                  "rounded-xl border p-3 transition-colors",
                  selected ? "border-primary/40 bg-primary/[0.06]" : "hover:bg-muted/40",
                )}
              >
                <button
                  type="button"
                  className="w-full text-right"
                  onClick={() => setSelectedHubId(hub.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{hub.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        ترتیب {Number(hub.sortOrder ?? 0).toLocaleString("fa-IR")}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        انقضا:{" "}
                        {hub.publishDeadline ? toPersianDate(hub.publishDeadline) : "نامحدود"}
                      </p>
                    </div>
                    <Badge variant={hub.isActive ? "default" : "secondary"} className="shrink-0 text-[10px]">
                      {hub.isActive ? "فعال" : "غیرفعال"}
                    </Badge>
                  </div>
                </button>

                <div className="mt-3 flex items-center justify-between gap-2 border-t pt-2">
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Switch
                      checked={hub.isActive}
                      onCheckedChange={(next) =>
                        updateHubStatusMutation.mutate({ hubId: hub.id, isActive: next })
                      }
                      disabled={updateHubStatusMutation.isPending}
                    />
                    وضعیت
                  </label>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-destructive hover:text-destructive"
                    onClick={() => deleteHubMutation.mutate(hub.id)}
                    disabled={deleteHubMutation.isPending}
                  >
                    حذف
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <section className="space-y-5">
      <AdminPageHeader
        title="قیمت هاب‌ها"
        description="هاب بسازید، قیمت روزانه ثبت کنید و نمایش هر محصول در بازار را مدیریت کنید."
        action={
          <AdminMarketPriceImportDialog
            hubs={hubs}
            defaultHubId={selectedHubId}
            onImported={() => {
              void queryClient.invalidateQueries({
                queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
              });
              void queryClient.invalidateQueries({
                queryKey: ["admin", "market-prices", "tracked-item-history"],
              });
            }}
          />
        }
      />

      <div className="rounded-xl border bg-card p-3 sm:p-4 space-y-3">
        <div>
          <h3 className="text-sm font-semibold">ترتیب قیمت در صفحه اصلی</h3>
        </div>
        {landingItemsQuery.isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="h-12 animate-pulse rounded-xl bg-muted/60" />
            ))}
          </div>
        ) : landingItems.length === 0 ? (
          <div className="rounded-xl border border-dashed px-4 py-8 text-center">
            <p className="text-sm text-muted-foreground">
              محصولی برای نمایش در صفحه اصلی انتخاب نشده است.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {landingItems.map((item, index) => (
              <div
                key={item.id}
                className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2"
              >
                <span className="w-6 shrink-0 text-center text-xs font-semibold text-muted-foreground">
                  {(index + 1).toLocaleString("fa-IR")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.commodityName}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {item.hubName}
                    {item.variantName ? ` · ${item.variantName}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="size-8"
                    disabled={index === 0 || reorderLandingMutation.isPending}
                    aria-label="انتقال به بالا در صفحه اصلی"
                    onClick={() => moveLandingItem(item.id, -1)}
                  >
                    <ChevronUp className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="size-8"
                    disabled={index === landingItems.length - 1 || reorderLandingMutation.isPending}
                    aria-label="انتقال به پایین در صفحه اصلی"
                    onClick={() => moveLandingItem(item.id, 1)}
                  >
                    <ChevronDown className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
        <div className="space-y-4 xl:sticky xl:top-4 xl:self-start">
          <Accordion type="single" collapsible className="rounded-xl border bg-card xl:hidden">
            <AccordionItem value="hubs" className="border-none px-4">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">
                مدیریت هاب‌ها
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pb-4">
                {renderHubCreateForm()}
                {renderHubList()}
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="hidden space-y-4 xl:block">
            {renderHubCreateForm()}
            {renderHubList()}
          </div>
        </div>

        <div className="min-w-0 space-y-4 rounded-xl border bg-card p-3 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-2">
              <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Package className="size-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold">محصولات و قیمت‌ها</h3>
                <p className="text-xs text-muted-foreground">
                  {selectedHub ? `هاب: ${selectedHub.name}` : "یک هاب را انتخاب کنید."}
                </p>
              </div>
            </div>
            <div className="w-full sm:max-w-xs">
              <AdminSelectField
                label="انتخاب هاب"
                value={selectedHubId ? String(selectedHubId) : null}
                onChange={(value) => setSelectedHubId(value ? Number(value) : null)}
                options={hubOptions}
                placeholder="انتخاب هاب"
              />
            </div>
          </div>

          {selectedHub ? (
            <Accordion type="single" collapsible className="rounded-xl border bg-muted/20">
              <AccordionItem value="hub-expiry" className="border-none px-4">
                <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">
                  انقضای قیمت‌های این هاب
                </AccordionTrigger>
                <AccordionContent className="space-y-3 pb-4">
                  <p className="text-xs text-muted-foreground">
                    پس از این زمان در صفحه قیمت‌ها وضعیت منقضی نمایش داده می‌شود. خالی = نامحدود.
                  </p>
                  <PersianDateTimePicker
                    label="زمان انقضا"
                    value={editHubPublishDeadline || null}
                    onChange={setEditHubPublishDeadline}
                    onClear={() => setEditHubPublishDeadline("")}
                  />
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      disabled={updateHubDeadlineMutation.isPending}
                      onClick={() =>
                        updateHubDeadlineMutation.mutate({
                          hubId: selectedHub.id,
                          publishDeadline: editHubPublishDeadline || null,
                        })
                      }
                    >
                      {updateHubDeadlineMutation.isPending ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : null}
                      ذخیره زمان انقضا
          </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          ) : null}

          {!selectedHubId ? (
            <div className="rounded-xl border border-dashed px-4 py-16 text-center">
              <Package className="mx-auto size-8 text-muted-foreground/50" />
              <p className="mt-3 text-sm font-medium">هاب انتخاب نشده</p>
              <p className="mt-1 text-xs text-muted-foreground">
                برای مدیریت محصولات و قیمت، ابتدا یک هاب را انتخاب کنید.
              </p>
            </div>
          ) : (
            <>
              <Accordion type="single" collapsible className="rounded-xl border border-dashed bg-muted/20">
                <AccordionItem value="add-product" className="border-none px-4">
                  <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">
                    افزودن محصول به این هاب
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 pb-4">
                    <div className="flex flex-wrap gap-2">
                      <div className="flex w-full rounded-lg border bg-background p-0.5 text-xs sm:w-auto">
                        <button
                          type="button"
                          className={cn(
                            "flex-1 rounded-md px-2.5 py-1.5 transition-colors sm:flex-none",
                            trackMode === "existing"
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground",
                          )}
                          onClick={() => setTrackMode("existing")}
                        >
                          انتخاب از لیست
                        </button>
                        <button
                          type="button"
                          className={cn(
                            "flex-1 rounded-md px-2.5 py-1.5 transition-colors sm:flex-none",
                            trackMode === "new"
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground",
                          )}
                          onClick={() => setTrackMode("new")}
                        >
                          ساخت محصول جدید
                        </button>
                      </div>
                    </div>

                    {trackMode === "existing" ? (
                  <div className="space-y-3">
                    <AdminTextField
                      label="جستجوی محصول موجود"
                      value={commoditySearch}
                      onChange={setCommoditySearch}
                      placeholder="مثلاً: گندم، سیب، گوجه"
                    />
                    <div className="max-h-44 space-y-1 overflow-y-auto rounded-lg border bg-background p-2">
                      {commoditiesQuery.isLoading ? (
                        <p className="px-2 py-3 text-xs text-muted-foreground">در حال بارگذاری…</p>
                      ) : availableCommodities.length === 0 ? (
                        <p className="px-2 py-3 text-xs text-muted-foreground">
                          محصولی پیدا نشد یا همه در این هاب هستند. می‌توانید محصول جدید بسازید.
                        </p>
                      ) : (
                        availableCommodities.map((commodity) => {
                          const selected = selectedCommodityId === commodity.id;
                          return (
                            <button
                              key={commodity.id}
                              type="button"
                              className={cn(
                                "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-right text-sm transition-colors",
                                selected ? "bg-primary/10 text-foreground" : "hover:bg-muted/60",
                              )}
                              onClick={() => setSelectedCommodityId(commodity.id)}
                            >
                              {commodity.icon ? (
                                <div className="relative size-8 overflow-hidden rounded-md border">
                                  <Image
                                    src={resolveStorageUrl(commodity.icon) ?? ""}
                                    alt=""
                                    fill
                                    unoptimized
                                    className="object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="flex size-8 items-center justify-center rounded-md border bg-muted/40">
                                  <Package className="size-3.5 text-muted-foreground" />
                                </div>
                              )}
                              <span className="min-w-0 flex-1 truncate font-medium">{commodity.name}</span>
                              <span className="text-[11px] text-muted-foreground">
                                {formatPriceUnit(commodity.unit)}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-sm">
                        <Switch checked={productIsFeatured} onCheckedChange={setProductIsFeatured} />
                        نمایش در لندینگ
                      </label>
                      <Button
                        size="sm"
                        className="gap-1.5"
                        onClick={() => trackExistingMutation.mutate()}
                        disabled={trackExistingMutation.isPending || selectedCommodityId == null}
                      >
                        {trackExistingMutation.isPending ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Plus className="size-4" />
                        )}
                        افزودن به هاب
          </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid gap-3 lg:grid-cols-[140px_minmax(0,1fr)_140px]">
                      <DropZone
                        label="تصویر"
                        value={productIconFile}
                        onChange={setProductIconFile}
                        accept="image/*"
                        previewHeight="h-24"
                      />
                      <AdminTextField label="نام محصول" value={productName} onChange={setProductName} />
                      <AdminSelectField
                        label="واحد"
                        value={productUnit}
                        onChange={(value) => setProductUnit(value ?? "KG")}
                        options={[...PRICE_UNIT_OPTIONS]}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-sm">
                        <Switch checked={productIsFeatured} onCheckedChange={setProductIsFeatured} />
                        نمایش در لندینگ
                      </label>
                      <Button
                        size="sm"
                        className="gap-1.5"
                        onClick={() => createProductMutation.mutate()}
                        disabled={createProductMutation.isPending || !productName.trim()}
                      >
                        {createProductMutation.isPending ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Plus className="size-4" />
                        )}
                        ساخت و افزودن
                      </Button>
                    </div>
                  </div>
                )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              <div className="rounded-xl border bg-muted/10 p-3 sm:p-4 space-y-3">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-semibold">قیمت‌های روزانه</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      سوئیچ «نمایش در بازار» روی هر کارت همیشه در دسترس است. برای قیمت و تاریخچه،
                      دکمه «ویرایش قیمت و تاریخچه» را بزنید.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <div className="space-y-1.5 sm:flex-1">
                      <Label>تاریخ اعمال</Label>
                      <Input
                        type="date"
                        value={gridDate}
                        onChange={(event) => setGridDate(event.target.value)}
                        dir="ltr"
                        className="w-full sm:max-w-[11rem]"
                      />
                    </div>
                    <Button
                      size="sm"
                      className="h-10 w-full gap-1.5 sm:w-auto"
                      onClick={() => saveGridMutation.mutate(trackedItems)}
                      disabled={saveGridMutation.isPending || trackedItems.length === 0}
                    >
                      {saveGridMutation.isPending ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : null}
                      ذخیره قیمت‌های روز
                    </Button>
                  </div>
                </div>

                {trackedItemsQuery.isLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }, (_, index) => (
                      <div key={index} className="h-16 animate-pulse rounded-xl bg-muted/60" />
                    ))}
                  </div>
                ) : trackedItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed px-4 py-10 text-center">
                    <p className="text-sm text-muted-foreground">برای این هاب هنوز محصولی ثبت نشده است.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={trackedItemSearch}
                        onChange={(event) => setTrackedItemSearch(event.target.value)}
                        placeholder="جستجوی محصول..."
                        className="pr-9 pl-9"
                      />
                      {trackedItemSearch ? (
                        <button
                          type="button"
                          onClick={() => setTrackedItemSearch("")}
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                          aria-label="پاک کردن جستجو"
                        >
                          <X className="size-3.5" />
                        </button>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {visibleTrackedItems.length.toLocaleString("fa-IR")}
                      {trackedItemSearch.trim()
                        ? ` از ${trackedItems.length.toLocaleString("fa-IR")} محصول`
                        : " محصول"}{" "}
                      — با دکمه‌های بالا و پایین، ترتیب نمایش در صفحه قیمت را عوض کنید.
                    </p>
                    {visibleTrackedItems.length === 0 ? (
                      <div className="rounded-xl border border-dashed px-4 py-10 text-center">
                        <p className="text-sm text-muted-foreground">محصولی با این جستجو پیدا نشد.</p>
                      </div>
                    ) : (
                      visibleTrackedItems.map((item, index) => {
                      const draft = gridDrafts[item.id] ?? {
                        min: "",
                        max: "",
                        reference: "",
                        changePercent: "",
                        supplyDemand: false,
                      };
                      return (
                        <AdminMarketPriceProductCard
                          key={item.id}
                          item={item}
                          draft={draft}
                          expanded={expandedItemId === item.id}
                          onToggleExpand={() =>
                            setExpandedItemId((current) =>
                              current === item.id ? null : item.id,
                            )
                          }
                          onDraftChange={(patch) => updateGridDraft(item.id, patch)}
                          onSave={() => saveItemMutation.mutate(item)}
                          onUpdateTracked={(patch) =>
                            updateTrackedMutation.mutate({
                              trackedItemId: item.id,
                              ...patch,
                            })
                          }
                          onMove={(direction) => moveTrackedItem(item.id, direction)}
                          canMoveUp={index > 0}
                          canMoveDown={index < visibleTrackedItems.length - 1}
                          isReordering={reorderTrackedMutation.isPending}
                          onDelete={() => deleteTrackedMutation.mutate(item.id)}
                          isUpdating={
                            updateTrackedMutation.isPending &&
                            updateTrackedMutation.variables?.trackedItemId === item.id
                          }
                          isDeleting={
                            deleteTrackedMutation.isPending &&
                            deleteTrackedMutation.variables === item.id
                          }
                          isSaving={
                            saveItemMutation.isPending &&
                            saveItemMutation.variables?.id === item.id
                          }
                        />
                      );
                    })
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

