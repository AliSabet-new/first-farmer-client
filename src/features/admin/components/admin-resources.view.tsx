"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import {
  Download,
  FileSpreadsheet,
  History,
  Loader2,
  MapPin,
  Package,
  Plus,
  TrendingDown,
  TrendingUp,
  Upload,
  Video,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useDebounce } from "@/hooks/use-debounce";
import { API_URL } from "@/constants";
import { apiForm } from "@/lib/api-client";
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
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminRowActions } from "@/features/admin/components/admin-row-actions";
import { AdminResourceView } from "@/features/admin/components/admin-resource.view";
import { AdminApprovalBadge, AdminEntityBadge } from "@/features/admin/components/admin-status-badges";
import { ArticleForm } from "@/features/admin/components/forms/article-form.view";
import { AdminVideoUploadPanel } from "@/features/admin/components/forms/admin-video-upload-form.view";
import { AdminVideoMetadataForm } from "@/features/admin/components/forms/admin-video-metadata-form.view";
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
  />
);

export const AdminArticlesPage = () => {
  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () => [
      idColumn(),
      { accessorKey: "title", header: "عنوان" },
      {
        id: "tags",
        header: "برچسب‌ها",
        cell: ({ row }) => {
          const tags = Array.isArray(row.original.tags)
            ? (row.original.tags as Array<{ name?: string }>)
            : [];
          if (tags.length === 0) return <span className="text-xs text-muted-foreground">—</span>;
          return (
            <span className="text-xs text-gray-600">
              {tags.map((tag) => tag.name).filter(Boolean).join(" · ")}
            </span>
          );
        },
      },
      {
        accessorKey: "status",
        header: "وضعیت",
        cell: ({ row }) => <AdminEntityBadge status={String(row.original.status ?? "")} />,
      },
      createdAtColumn(),
    ],
    [],
  );

  const articleToFormData = (body: Record<string, unknown>) => {
    const formData = new FormData();
    const coverFile = body.coverFile;

    Object.entries(body).forEach(([key, value]) => {
      if (key === "coverFile" || value == null || value === "") return;
      if (key === "clearCover" && value !== true) return;
      if (key === "tagIds" && Array.isArray(value)) {
        formData.append("tagIds", JSON.stringify(value));
        return;
      }
      formData.append(key, String(value));
    });

    if (coverFile instanceof File) {
      formData.append("cover", coverFile);
    }

    return formData;
  };

  return (
    <AdminResourceView
      title="مدیریت مقالات"
      description="مقاله بنویسید، برچسب بزنید و منتشر کنید — فیلتر مجله با برچسب است، نه دسته‌بندی."
      resourcePath="articles"
      columns={columns}
      detailTitle="ویرایش مقاله"
      createLabel="افزودن مقاله"
      canCreate
      toFormData={articleToFormData}
      renderForm={({ mode, record, isPending, onSave }) => (
        <ArticleForm mode={mode} record={record} isPending={isPending} onSave={onSave} />
      )}
    />
  );
};

export const AdminEventsPage = () => {
  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () => [
      idColumn(),
      { accessorKey: "title", header: "عنوان" },
      { accessorKey: "category", header: "دسته" },
      { accessorKey: "startsAt", header: "شروع", cell: ({ row }) => toPersianDate(row.original.startsAt as string) },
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
          if (key === "iconFile" || value == null || value === "") return;
          formData.append(key, String(value));
        });
        if (iconFile instanceof File) {
          formData.append("icon", iconFile);
        }
        return formData;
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
  const [publishFilter, setPublishFilter] = useState("");
  const [selectedPublicIds, setSelectedPublicIds] = useState<string[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editPublicId, setEditPublicId] = useState<string | null>(null);
  const debouncedSearch = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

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
      const filtered = rows.filter((row) => String(row.title ?? "").includes(debouncedSearch));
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
      { accessorKey: "title", header: "عنوان" },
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
          return row.original.publishedAt ? (
            <Badge variant="outline" className="border-emerald-200 text-emerald-700">
              منتشر در /videos
            </Badge>
          ) : (
            <Badge variant="outline" className="border-slate-300 text-slate-700">
              در کتابخانه
            </Badge>
          );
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
          const isDraft = !row.original.publishedAt;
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
    [selectedPublicIds],
  );

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="مدیریت ویدیوها"
        description="ویدیوها را به کتابخانه آپلود کنید؛ هر زمان که خواستید از فهرست یکی را در /videos منتشر کنید."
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
            { value: "draft", label: "در کتابخانه (هنوز در /videos نیست)" },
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
            placeholder: "جستجو عنوان...",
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
            description: "فیلترها را تغییر دهید.",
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editVideoQuery.data?.publishedAt ? "ویرایش ویدیو" : "انتشار ویدیو"}</DialogTitle>
            <DialogDescription>
              {editVideoQuery.data?.publishedAt
                ? "عنوان، توضیحات و برچسب‌ها را ویرایش کنید."
                : "اطلاعات را تکمیل کنید و برای نمایش در /videos منتشر کنید."}
            </DialogDescription>
          </DialogHeader>

          {editVideoQuery.isLoading ? (
            <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
              <Loader2 className="ml-2 size-4 animate-spin" />
              در حال بارگذاری…
            </div>
          ) : editPublicId && editVideoQuery.data ? (
            <AdminVideoMetadataForm
              publicId={editPublicId}
              video={editVideoQuery.data}
              onSaved={async () => {
                setEditPublicId(null);
                await queryClient.invalidateQueries({ queryKey: ["admin", "videos"] });
              }}
            />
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
    classifiedPurgeDays: "30",
    ownerProductVisibilityDays: "30",
    ownerProductPurgeDays: "30",
  });
  const [newBannerTitle, setNewBannerTitle] = useState("");
  const [newBannerLink, setNewBannerLink] = useState("");
  const [newBannerSortOrder, setNewBannerSortOrder] = useState("0");
  const [newBannerActive, setNewBannerActive] = useState(true);
  const [newBannerFile, setNewBannerFile] = useState<File | null>(null);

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
    mutationFn: async ({ itemId, isActive }: { itemId: string; isActive: boolean }) =>
      adminApi.patch(`platform-settings/landing-banners/${itemId}`, { isActive }),
    onSuccess: async () => {
      toast.success("وضعیت بنر به‌روزرسانی شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "platform-settings", "landing-banners"] });
    },
  });

  const deleteBannerMutation = useMutation({
    mutationFn: async (itemId: string) => adminApi.remove("platform-settings/landing-banners", itemId),
    onSuccess: async () => {
      toast.success("بنر حذف شد.");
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
      classifiedPurgeDays: String(listingExpiryValue.classifiedPurgeDays ?? 30),
      ownerProductVisibilityDays: String(listingExpiryValue.ownerProductVisibilityDays ?? 30),
      ownerProductPurgeDays: String(listingExpiryValue.ownerProductPurgeDays ?? 30),
    });
  };

  return (
    <section className="space-y-4">
      <AdminPageHeader title="تنظیمات پلتفرم" description="مدیریت UI محور مثل meydan: بنر، مقادیر و وضعیت فعال/غیرفعال" />

      <div className="flex flex-wrap gap-2">
        {[
          { href: "/admin/platform-settings", label: "تنظیمات اصلی" },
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
              <h3 className="font-medium">انقضای آگهی و محصول</h3>
              <p className="text-sm text-muted-foreground">تعیین تعداد روز نمایش و پاک‌سازی</p>
            </div>
            <Button type="button" variant="outline" onClick={syncListingExpiryDraft}>
              بارگذاری مقدار فعلی
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>نمایش آگهی (روز)</Label>
              <Input value={listingExpiryDraft.classifiedVisibilityDays} onChange={(e) => setListingExpiryDraft((p) => ({ ...p, classifiedVisibilityDays: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>پاکسازی آگهی (روز)</Label>
              <Input value={listingExpiryDraft.classifiedPurgeDays} onChange={(e) => setListingExpiryDraft((p) => ({ ...p, classifiedPurgeDays: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>نمایش محصول (روز)</Label>
              <Input value={listingExpiryDraft.ownerProductVisibilityDays} onChange={(e) => setListingExpiryDraft((p) => ({ ...p, ownerProductVisibilityDays: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>پاکسازی محصول (روز)</Label>
              <Input value={listingExpiryDraft.ownerProductPurgeDays} onChange={(e) => setListingExpiryDraft((p) => ({ ...p, ownerProductPurgeDays: e.target.value }))} />
            </div>
          </div>
          <Button
            type="button"
            disabled={listingExpiryMutation.isPending}
            onClick={() =>
              listingExpiryMutation.mutate({
                classifiedVisibilityDays: Number(listingExpiryDraft.classifiedVisibilityDays) || 30,
                classifiedPurgeDays: Number(listingExpiryDraft.classifiedPurgeDays) || 30,
                ownerProductVisibilityDays: Number(listingExpiryDraft.ownerProductVisibilityDays) || 30,
                ownerProductPurgeDays: Number(listingExpiryDraft.ownerProductPurgeDays) || 30,
              })
            }
          >
            ذخیره تنظیمات انقضا
          </Button>
        </div>
      </div>

      <div className="rounded-lg border p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-medium">بنرهای صفحه اصلی</h3>
            <p className="text-sm text-muted-foreground">آپلود بنر جدید، فعال/غیرفعال و حذف</p>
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
              return (
                <div key={id} className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
                  <img
                    src={image}
                    alt={String(item.title ?? "banner")}
                    className="h-14 w-28 rounded border object-cover"
                    style={{ aspectRatio: LANDING_BANNER_UPLOAD.aspectRatio }}
                  />
                  <div className="min-w-52 flex-1">
                    <p className="font-medium">{String(item.title ?? "بدون عنوان")}</p>
                    <p className="text-xs text-muted-foreground" dir="ltr">
                      {String(item.linkUrl ?? "—")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={isActive}
                      onCheckedChange={(next) => updateBannerMutation.mutate({ itemId: id, isActive: next })}
                      disabled={updateBannerMutation.isPending}
                    />
                    <span className="text-sm">{isActive ? "فعال" : "غیرفعال"}</span>
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => deleteBannerMutation.mutate(id)}
                    disabled={deleteBannerMutation.isPending}
                  >
                    حذف
                  </Button>
                </div>
              );
            })
          )}
        </div>
      </div>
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
  createdAt?: string;
};

type HubTrackedItem = {
  id: number;
  hubId: number;
  commodityId: number;
  commodityName: string;
  commodityIcon?: string | null;
  displayOrder: number;
  isFeatured: boolean;
  variantId?: number | null;
  variantName?: string | null;
  latestMinPrice?: string | null;
  latestMaxPrice?: string | null;
  latestReferencePrice?: string | null;
  latestEffectiveDate?: string | null;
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
  { value: "UNIT", label: "عدد" },
  { value: "BOX", label: "جعبه" },
  { value: "BUNCH", label: "دسته" },
] as const;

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
            به‌روزرسانی شوند پر کنید. ردیف‌های بدون حداقل و حداکثر قیمت نادیده گرفته می‌شوند.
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
                  {formatAdminToman(entry.comparablePrice ?? entry.referencePrice)}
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
              <p className="text-[11px] text-muted-foreground" dir="ltr">
                {formatAdminToman(entry.minPrice)} — {formatAdminToman(entry.maxPrice)}
              </p>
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

export const AdminMarketPricesPage = () => {
  const queryClient = useQueryClient();
  const [hubProvinceId, setHubProvinceId] = useState<string>("");
  const [hubCityId, setHubCityId] = useState<string>("");
  const [hubName, setHubName] = useState("");
  const [hubSortOrder, setHubSortOrder] = useState("0");
  const [hubIsActive, setHubIsActive] = useState(true);
  const [selectedHubId, setSelectedHubId] = useState<number | null>(null);
  const [productName, setProductName] = useState("");
  const [productUnit, setProductUnit] = useState("KG");
  const [productSortOrder, setProductSortOrder] = useState("0");
  const [productIsActive, setProductIsActive] = useState(true);
  const [productIsFeatured, setProductIsFeatured] = useState(true);
  const [productIconFile, setProductIconFile] = useState<File | null>(null);
  const [expandedHistoryId, setExpandedHistoryId] = useState<number | null>(null);
  const [priceFormItemId, setPriceFormItemId] = useState<number | null>(null);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [referencePrice, setReferencePrice] = useState("");
  const [effectiveDate, setEffectiveDate] = useState(todayDateInput());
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
      });
    },
    onSuccess: async () => {
      toast.success("هاب با موفقیت ایجاد شد.");
      setHubName("");
      setHubSortOrder("0");
      setHubIsActive(true);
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
      formData.append("isActive", String(productIsActive));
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
      toast.success("محصول برای هاب ثبت شد.");
      setProductName("");
      setProductUnit("KG");
      setProductSortOrder("0");
      setProductIsActive(true);
      setProductIsFeatured(true);
      setProductIconFile(null);
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
      });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ایجاد محصول"),
  });

  const updateTrackedMutation = useMutation({
    mutationFn: async ({
      trackedItemId,
      isFeatured,
    }: {
      trackedItemId: number;
      isFeatured: boolean;
    }) => adminApi.patch(`market-prices/tracked-items/${trackedItemId}`, { isFeatured }),
    onSuccess: async () => {
      toast.success("وضعیت محصول به‌روزرسانی شد.");
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
      });
    },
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

  const upsertPriceMutation = useMutation({
    mutationFn: async (item: HubTrackedItem) => {
      const min = Number(minPrice);
      const max = Number(maxPrice);
      if (!Number.isFinite(min) || !Number.isFinite(max)) {
        throw new Error("حداقل و حداکثر قیمت الزامی است.");
      }
      if (min > max) throw new Error("حداقل قیمت نباید بیشتر از حداکثر باشد.");

      return adminApi.post("market-prices/snapshots", {
        hubId: item.hubId,
        commodityId: item.commodityId,
        variantId: item.variantId ?? null,
        minPrice: min,
        maxPrice: max,
        referencePrice: referencePrice.trim() ? Number(referencePrice) : null,
        effectiveDate,
        source: "MANUAL",
      });
    },
    onSuccess: async (_data, item) => {
      toast.success("قیمت ثبت شد.");
      setPriceFormItemId(null);
      setMinPrice("");
      setMaxPrice("");
      setReferencePrice("");
      setEffectiveDate(todayDateInput());
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-items", selectedHubId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["admin", "market-prices", "tracked-item-history", item.id],
      });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ثبت قیمت"),
  });

  const hubs = hubsQuery.data ?? [];
  const trackedItems = trackedItemsQuery.data ?? [];
  const selectedHub = hubs.find((hub) => hub.id === selectedHubId) ?? null;
  const provinceOptions = provinces.map((p) => ({ value: String(p.id), label: p.name }));
  const cityOptions = cities.map((c) => ({ value: String(c.id), label: c.name }));
  const hubOptions = hubs.map((hub) => ({ value: String(hub.id), label: hub.name }));

  useEffect(() => {
    if (selectedHubId != null) return;
    if (hubs.length === 0) return;
    setSelectedHubId(hubs[0]!.id);
  }, [hubs, selectedHubId]);

  const openPriceForm = (item: HubTrackedItem) => {
    setPriceFormItemId(item.id);
    setExpandedHistoryId(null);
    setMinPrice(item.latestMinPrice != null ? String(Number(item.latestMinPrice)) : "");
    setMaxPrice(item.latestMaxPrice != null ? String(Number(item.latestMaxPrice)) : "");
    setReferencePrice(
      item.latestReferencePrice != null ? String(Number(item.latestReferencePrice)) : "",
    );
    setEffectiveDate(todayDateInput());
  };

  return (
    <section className="space-y-5">
      <AdminPageHeader
        title="قیمت هاب‌ها"
        description="هاب و محصول بسازید، قیمت ثبت کنید، تاریخچه را ببینید و از اکسل وارد کنید."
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

      <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-4">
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
            ) : (
              <div className="max-h-[28rem] space-y-2 overflow-y-auto pe-1">
                {hubs.map((hub) => {
                  const selected = selectedHubId === hub.id;
                  return (
                    <div
                      key={hub.id}
                      className={cn(
                        "rounded-xl border p-3 transition-colors",
                        selected
                          ? "border-primary/40 bg-primary/[0.06]"
                          : "hover:bg-muted/40",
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
        </div>

        <div className="rounded-xl border bg-card p-4 space-y-4 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <div className="mt-0.5 flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Package className="size-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">محصولات و قیمت‌ها</h3>
                <p className="text-xs text-muted-foreground">
                  {selectedHub
                    ? `هاب انتخاب‌شده: ${selectedHub.name}`
                    : "یک هاب را از لیست انتخاب کنید."}
                </p>
              </div>
            </div>
            <div className="w-full max-w-xs">
              <AdminSelectField
                label="هاب فعال"
                value={selectedHubId ? String(selectedHubId) : null}
                onChange={(value) => setSelectedHubId(value ? Number(value) : null)}
                options={hubOptions}
                placeholder="انتخاب هاب"
              />
            </div>
          </div>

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
              <div className="rounded-xl border border-dashed bg-muted/20 p-4 space-y-3">
                <p className="text-xs font-medium text-muted-foreground">افزودن محصول به این هاب</p>
                <div className="grid gap-3 lg:grid-cols-[160px_minmax(0,1fr)_160px_100px]">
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
                  <AdminTextField
                    label="ترتیب"
                    value={productSortOrder}
                    onChange={setProductSortOrder}
                    dir="ltr"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-2 text-sm">
                      <Switch checked={productIsActive} onCheckedChange={setProductIsActive} />
                      فعال
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <Switch checked={productIsFeatured} onCheckedChange={setProductIsFeatured} />
                      نمایش در لندینگ
                    </label>
                  </div>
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
                    افزودن محصول
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                {trackedItemsQuery.isLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }, (_, index) => (
                      <div key={index} className="h-20 animate-pulse rounded-xl bg-muted/60" />
                    ))}
                  </div>
                ) : trackedItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed px-4 py-10 text-center">
                    <p className="text-sm text-muted-foreground">برای این هاب هنوز محصولی ثبت نشده است.</p>
                  </div>
                ) : (
                  trackedItems.map((item) => {
                    const latestPrice =
                      item.latestReferencePrice ??
                      (item.latestMinPrice != null && item.latestMaxPrice != null
                        ? (Number(item.latestMinPrice) + Number(item.latestMaxPrice)) / 2
                        : null);
                    const historyOpen = expandedHistoryId === item.id;
                    const priceOpen = priceFormItemId === item.id;

                    return (
                      <div
                        key={item.id}
                        className={cn(
                          "rounded-xl border p-3.5 space-y-3 transition-colors",
                          historyOpen || priceOpen ? "border-primary/25 bg-primary/[0.02]" : "bg-background",
                        )}
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          {item.commodityIcon ? (
                            <img
                              src={resolveStorageUrl(item.commodityIcon) ?? ""}
                              alt={item.commodityName}
                              className="h-14 w-14 rounded-xl border object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-14 items-center justify-center rounded-xl border bg-muted/40 text-muted-foreground">
                              <Package className="size-5" />
                            </div>
                          )}

                          <div className="min-w-40 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium">{item.commodityName}</p>
                              {item.isFeatured ? (
                                <Badge variant="secondary" className="text-[10px]">
                                  لندینگ
                                </Badge>
                              ) : null}
                            </div>
                            {item.latestEffectiveDate ? (
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                                <span className="font-medium text-foreground">
                                  {formatAdminToman(latestPrice)}
                                </span>
                                <span>•</span>
                                <span>{toPersianDate(item.latestEffectiveDate)}</span>
                                {item.latestMinPrice != null && item.latestMaxPrice != null ? (
                                  <>
                                    <span>•</span>
                                    <span dir="ltr">
                                      {formatAdminToman(item.latestMinPrice)} –{" "}
                                      {formatAdminToman(item.latestMaxPrice)}
                                    </span>
                                  </>
                                ) : null}
                              </div>
                            ) : (
                              <p className="text-xs text-amber-700">هنوز قیمتی ثبت نشده</p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <label className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs">
                              <Switch
                                checked={item.isFeatured}
                                onCheckedChange={(next) =>
                                  updateTrackedMutation.mutate({
                                    trackedItemId: item.id,
                                    isFeatured: next,
                                  })
                                }
                                disabled={updateTrackedMutation.isPending}
                              />
                              لندینگ
                            </label>
                            <Button size="sm" variant="outline" onClick={() => openPriceForm(item)}>
                              ثبت قیمت
                            </Button>
                            <Button
                              size="sm"
                              variant={historyOpen ? "secondary" : "ghost"}
                              className="gap-1.5"
                              onClick={() =>
                                setExpandedHistoryId((current) =>
                                  current === item.id ? null : item.id,
                                )
                              }
                            >
                              <History className="size-4" />
                              تاریخچه
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:text-destructive"
                              onClick={() => deleteTrackedMutation.mutate(item.id)}
                              disabled={deleteTrackedMutation.isPending}
                            >
                              حذف
                            </Button>
                          </div>
                        </div>

                        {priceOpen ? (
                          <div className="grid gap-3 rounded-xl border bg-muted/30 p-3 sm:grid-cols-4">
                            <AdminTextField
                              label="حداقل قیمت"
                              value={minPrice}
                              onChange={setMinPrice}
                              dir="ltr"
                            />
                            <AdminTextField
                              label="حداکثر قیمت"
                              value={maxPrice}
                              onChange={setMaxPrice}
                              dir="ltr"
                            />
                            <AdminTextField
                              label="قیمت مرجع (اختیاری)"
                              value={referencePrice}
                              onChange={setReferencePrice}
                              dir="ltr"
                            />
                            <div className="space-y-1.5">
                              <Label>تاریخ اعمال</Label>
                              <Input
                                type="date"
                                value={effectiveDate}
                                onChange={(event) => setEffectiveDate(event.target.value)}
                                dir="ltr"
                              />
                            </div>
                            <div className="sm:col-span-4 flex flex-wrap gap-2">
                              <Button
                                size="sm"
                                onClick={() => upsertPriceMutation.mutate(item)}
                                disabled={upsertPriceMutation.isPending}
                              >
                                {upsertPriceMutation.isPending ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : null}
                                ذخیره قیمت
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setPriceFormItemId(null)}
                                disabled={upsertPriceMutation.isPending}
                              >
                                انصراف
                              </Button>
                            </div>
                          </div>
                        ) : null}

                        {historyOpen ? <AdminTrackedItemHistory trackedItemId={item.id} /> : null}
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

