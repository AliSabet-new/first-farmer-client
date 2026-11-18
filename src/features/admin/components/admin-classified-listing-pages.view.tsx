"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";
import { adminApi } from "@/features/admin/api/admin.api";
import type { ApiResponse } from "@/features/admin/api/admin.types";
import { AdminDetailInfo, buildListingDetailItems } from "@/features/admin/components/admin-detail-info.view";
import { AdminPromotionGrantPanel } from "@/features/admin/components/admin-promotion-grant-panel.view";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminListingForm } from "@/features/admin/components/forms/admin-listing-form.view";
import { ListingVideoUploader } from "@/features/video/components/listing-video-uploader.view";
import type { ListingVideo } from "@/features/video/api/video.types";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import {
  parseAdminListReturnQuery,
  resolveAdminListHref,
} from "@/features/admin/utils/admin-list-navigation.utils";

const RESOURCE = "classified-listings";
const LIST_HREF = "/admin/classified-listings";

const toCreateFormData = (body: Record<string, unknown>, mediaFiles: File[] = []) => {
  const form = new FormData();
  Object.entries(body).forEach(([key, value]) => {
    if (value == null) return;
    form.append(key, typeof value === "object" ? JSON.stringify(value) : String(value));
  });
  mediaFiles.forEach((file) => form.append("media", file));
  return form;
};

export const AdminClassifiedListingCreatePage = () => {
  const router = useRouter();

  const createMutation = useMutation({
    mutationFn: async ({
      body,
      mediaFiles,
    }: {
      body: Record<string, unknown>;
      mediaFiles?: File[];
    }) => {
      const response = await apiForm.post<ApiResponse<{ id: number }>>(`/admin/${RESOURCE}`, {
        body: toCreateFormData(body, mediaFiles),
      });
      return response.data;
    },
    onSuccess: (payload) => {
      const id = typeof payload?.id === "number" ? payload.id : null;
      toast.success("آگهی ایجاد شد.");
      if (id != null && id > 0) {
        router.push(`${LIST_HREF}/${id}/edit`);
        return;
      }
      router.push(LIST_HREF);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ایجاد آگهی"),
  });

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="افزودن آگهی"
        description="اطلاعات آگهی را وارد کنید. فیلدهای ستاره‌دار الزامی هستند."
        action={
          <Link href={LIST_HREF} className="text-sm text-muted-foreground hover:text-foreground">
            بازگشت به لیست
          </Link>
        }
      />
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-4 sm:p-6">
        <AdminListingForm
          mode="create"
          kind="classified"
          isPending={createMutation.isPending}
          onSave={(body, mediaFiles) => createMutation.mutate({ body, mediaFiles })}
        />
      </div>
    </section>
  );
};

export const AdminClassifiedListingEditPage = ({ listingId }: { listingId: number }) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const linkingVideoIdRef = useRef<string | null>(null);
  const listHref = resolveAdminListHref(
    LIST_HREF,
    parseAdminListReturnQuery(searchParams.get("return")),
  );

  const detailQuery = useQuery({
    queryKey: ["admin", RESOURCE, "detail", listingId],
    queryFn: async () => {
      const response = await adminApi.one<Record<string, unknown>>(RESOURCE, listingId);
      return response.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => adminApi.update(RESOURCE, listingId, body),
    onSuccess: async () => {
      toast.success("ذخیره شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE] });
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE, "detail", listingId] });
      await queryClient.invalidateQueries({ queryKey: ["classified-feed"] });
      await queryClient.invalidateQueries({ queryKey: ["landing", "ads"] });
      await queryClient.invalidateQueries({ queryKey: ["profile", "my-ads"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "خطا در ذخیره"),
  });

  const uploadMediaMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach((file) => formData.append("media", file));
      return apiForm.post(`/admin/${RESOURCE}/${listingId}/media`, { body: formData });
    },
    onSuccess: async () => {
      toast.success("تصاویر اضافه شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE, "detail", listingId] });
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE] });
    },
  });

  const removeMediaMutation = useMutation({
    mutationFn: async (mediaId: number) =>
      api.delete(`/admin/${RESOURCE}/${listingId}/media/${mediaId}`),
    onSuccess: async () => {
      toast.success("تصویر حذف شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE, "detail", listingId] });
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE] });
    },
  });

  const setCoverMutation = useMutation({
    mutationFn: async (mediaId: number) =>
      api.patch(`/admin/${RESOURCE}/${listingId}/media/${mediaId}/cover`),
    onSuccess: async () => {
      toast.success("کاور تنظیم شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE, "detail", listingId] });
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE] });
    },
  });

  const removeVideoMutation = useMutation({
    mutationFn: async (publicId: string) => adminApi.remove("videos", publicId),
    onSuccess: async () => {
      toast.success("ویدیو حذف شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE, "detail", listingId] });
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE] });
    },
  });

  const replaceVideoMutation = useMutation({
    mutationFn: async (videoPublicId: string) =>
      adminApi.update(RESOURCE, listingId, { videoPublicId }),
    onSuccess: async () => {
      toast.success("ویدیو به‌روزرسانی شد.");
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE, "detail", listingId] });
      await queryClient.invalidateQueries({ queryKey: ["admin", RESOURCE] });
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

  const detail = detailQuery.data;
  const isPending =
    updateMutation.isPending ||
    uploadMediaMutation.isPending ||
    removeMediaMutation.isPending ||
    setCoverMutation.isPending ||
    removeVideoMutation.isPending ||
    replaceVideoMutation.isPending;

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title={detail ? String(detail.title ?? "ویرایش آگهی") : "ویرایش آگهی"}
        description="اطلاعات، رسانه و وضعیت تأیید آگهی را مدیریت کنید."
        action={
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="text-sm text-muted-foreground hover:text-foreground"
              onClick={() => router.push(listHref)}
            >
              بازگشت به لیست
            </button>
          </div>
        }
      />

      {detailQuery.isLoading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">در حال بارگذاری...</p>
      ) : null}

      {!detailQuery.isLoading && !detail ? (
        <p className="py-12 text-center text-sm text-muted-foreground">آگهی یافت نشد.</p>
      ) : null}

      {detail ? (
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <AdminDetailInfo items={buildListingDetailItems(detail)} />
          </div>

          <AdminPromotionGrantPanel
            entity="CLASSIFIED"
            listingId={listingId}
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
            invalidateKeys={[["admin", RESOURCE], ["admin", RESOURCE, "detail", String(listingId)]]}
          />

          <div className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-6">
            <p className="text-sm font-semibold">مدیریت رسانه</p>
            {(() => {
              const images = (
                (detail.media as { id?: number; filePath?: string; mediaKind?: string }[] | undefined) ??
                []
              ).filter((item) => item.mediaKind === "IMAGE" || !item.mediaKind);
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
              channel="advertisement"
              disabled={isPending}
              initialVideo={(detail.video as ListingVideo | null | undefined) ?? null}
              onPublicIdChange={handleVideoPublicIdChange}
              onClearAttached={() => {
                const publicId = (detail.video as ListingVideo | null | undefined)?.publicId;
                if (publicId) removeVideoMutation.mutate(publicId);
              }}
            />
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <AdminListingForm
              record={detail}
              mode="edit"
              kind="classified"
              isPending={isPending}
              onSave={(body) => updateMutation.mutate(body)}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
};
